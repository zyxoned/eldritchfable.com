import { transaction } from './database.mjs';
import { GameError } from './character-control.mjs';

const MAX_MEMBERS = 32;
const MAX_BYTES = 256 * 1024;
const COLLECTION_MS = 4;
const elapsed = () => Number(process.hrtime.bigint()) / 1e6;

// Each admitted outdoor instance has its own four-millisecond collection window.
// All windows share one database-wide memory budget. apply rechecks authority inside SQLite.
export function createMotionGroup(db, { apply, install }) {
  const pending = new Map();
  let pendingMembers = 0, pendingBytes = 0, commitId = 0, closed = false;
  const restarting = () => new GameError('The realm is restarting.', 503, 'REALM_RESTARTING');

  function single(req, input) {
    const result = transaction(db, () => apply(req, input, null, null));
    install([result], { id: ++commitId, size: 1, grouped: false, bytes: 0, waits: [] });
    return result.ack;
  }

  function commit(group) {
    const { members, bytes:groupBytes, instance:groupInstance } = group;
    clearTimeout(group.timer);
    pending.delete(groupInstance);
    pendingMembers -= members.length;
    pendingBytes -= groupBytes;
    const begun = elapsed(), staged = new Map(), outcomes = [];
    try {
      transaction(db, () => {
        for (const member of members) {
          db.exec('SAVEPOINT motion_member');
          let result;
          try {
            result = apply(member.req, member.input, staged, groupInstance);
          } catch (error) {
            // An expected packet or entitlement rejection belongs to this
            // member. Unexpected and storage errors roll back the outer group.
            if (!(error instanceof GameError)) throw error;
            db.exec('ROLLBACK TO motion_member');
            db.exec('RELEASE motion_member');
            outcomes.push({ error });
            continue;
          }
          db.exec('RELEASE motion_member');
          if (result) staged.set(result.actorId, result.state);
          outcomes.push({ result });
        }
      });
      const accepted = outcomes.map(outcome => outcome.result).filter(Boolean);
      install(accepted, { id: ++commitId, size: members.length, grouped: true,
        bytes: groupBytes, waits: members.map(member => begun - member.queuedAt) });
    } catch (error) {
      for (const member of members) member.reject(error);
      return;
    }
    for (const [index, member] of members.entries()) {
      const { error, result } = outcomes[index];
      if (error) { member.reject(error); continue; }
      try {
        // If authority changed to another supported kind, re-enter through
        // the original individual transaction with fresh authorization.
        member.resolve(result ? result.ack : single(member.req, member.input));
      } catch (failure) { member.reject(failure); }
    }
  }

  function flush() {
    for (const group of pending.values()) commit(group);
  }

  function commitOldest() {
    commit(pending.values().next().value);
  }

  function submit(req, input, instanceId) {
    if (closed) return Promise.reject(restarting());
    if (!instanceId) { flush(); return single(req, input); }
    const size = Buffer.byteLength(JSON.stringify(input));
    if (size > MAX_BYTES) { flush(); return single(req, input); }
    while (pendingBytes + size > MAX_BYTES) commitOldest();

    return new Promise((resolve, reject) => {
      let group = pending.get(instanceId);
      if (!group) {
        group = {instance:instanceId, members:[], bytes:0, timer:null};
        pending.set(instanceId,group);
        group.timer = setTimeout(() => commit(group), COLLECTION_MS);
      }
      group.members.push({req,input,resolve,reject,queuedAt:elapsed()});
      group.bytes += size;
      pendingBytes += size;
      if (++pendingMembers === MAX_MEMBERS) commitOldest();
    });
  }

  function close() {
    closed = true;
    for (const group of pending.values()) {
      clearTimeout(group.timer);
      for (const member of group.members) member.reject(restarting());
    }
    pending.clear();
    pendingBytes = pendingMembers = 0;
  }
  return { submit, flush, close };
}
