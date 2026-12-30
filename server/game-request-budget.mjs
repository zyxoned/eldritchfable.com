import { clientAddress } from './request-security.mjs';

// Short token buckets leave room for held movement and multiple tabs without
// letting a single account or shared address monopolize synchronous SQLite work.
// Full buckets expire naturally. At capacity, refuse new keys rather than
// evicting live budgets and allowing key rotation to reset a caller's allowance.
export class RequestBudget {
  constructor({ maximumEntries = 10000 } = {}) {
    this.maximumEntries = maximumEntries;
    this.entries = new Map();
  }

  consume(key, capacity, perSecond, time) {
    let entry = this.entries.get(key);
    if (!entry && this.entries.size >= this.maximumEntries) {
      for (const [id, value] of this.entries) {
        if (value.fullAt <= time) this.entries.delete(id);
      }
      if (this.entries.size >= this.maximumEntries) return 1000;
    }
    const elapsed = entry ? Math.max(0, time - entry.at) : 0;
    const tokens = entry ? Math.min(capacity, entry.tokens + elapsed * perSecond / 1000) : capacity;
    const remaining = tokens >= 1 ? tokens - 1 : tokens;
    const at = entry ? Math.max(time, entry.at) : time;
    entry = { tokens: remaining, at, fullAt: at + (capacity - remaining) * 1000 / perSecond };
    this.entries.set(key, entry);
    return tokens >= 1 ? 0 : Math.ceil((1 - tokens) * 1000 / perSecond);
  }
}

export function createGameRequestBudget({ trustProxy } = {}) {
  const budget = new RequestBudget();
  return (req, userId, path, time) => {
    const address = clientAddress(req, trustProxy);
    const retry = Math.max(
      budget.consume('account:' + userId, 40, 20, time),
      budget.consume('address:' + address, 400, 200, time),
    );
    if (retry) return retry;
    // Three live tabs each send a heartbeat every twenty seconds. Permit short
    // reconnect bursts, but not hundreds of durable liveness receipts a second.
    if (path === '/api/game/heartbeat') return budget.consume('heartbeat:' + userId, 6, 0.3, time);
    return 0;
  };
}
