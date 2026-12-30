export const ordinarySeatCustody = `ctl.requires_join=0 AND NOT EXISTS(
  SELECT 1 FROM game_party_memberships membership WHERE membership.user_id=c.user_id
  AND membership.left_at IS NULL AND membership.party_id!=c.party_id)`;

const ordinaryEligibility = `FROM game_selected_characters c
  JOIN game_character_control ctl ON ctl.user_id=c.user_id
  JOIN game_character_locations l ON l.character_id=c.id
  JOIN game_public_actors a ON a.character_id=c.id
  JOIN account_users u ON u.id=c.user_id
  LEFT JOIN game_adventure_progress xp ON xp.character_id=c.id
  WHERE c.active_until>$now AND l.scene_id IS NOT NULL AND ${ordinarySeatCustody}
  AND u.disabled_at IS NULL AND u.email_verified_at IS NOT NULL
  AND (ctl.session_hash IS NULL OR (ctl.expires_at>$now AND EXISTS
    (SELECT 1 FROM account_sessions sess WHERE sess.token_hash=ctl.session_hash AND sess.user_id=c.user_id
     AND sess.revoked_at IS NULL AND sess.expires_at>$stamp)))
  AND NOT EXISTS(SELECT 1 FROM game_admin_characters v JOIN account_sessions vs ON vs.token_hash=v.session_hash
    WHERE v.user_id=c.user_id AND v.active_until>$now AND vs.user_id=c.user_id AND vs.revoked_at IS NULL
    AND vs.expires_at>$stamp AND u.role='admin')`;
const visitorEligibility = hostFrom => `FROM game_admin_characters v
  JOIN game_visitor_locations l ON l.visitor_id=v.id JOIN game_scenes s ON s.id=l.scene_id
  JOIN game_public_actors a ON a.visitor_id=v.id JOIN account_users u ON u.id=v.user_id
  JOIN account_sessions sess ON sess.token_hash=v.session_hash AND sess.user_id=v.user_id
  LEFT JOIN game_character_control ctl ON ctl.user_id=v.user_id
  WHERE v.active_until>$now AND u.role='admin' AND u.disabled_at IS NULL AND u.email_verified_at IS NOT NULL
  AND sess.revoked_at IS NULL AND sess.expires_at>$stamp AND s.kind IN ('legacy','outdoor')
  AND (ctl.session_hash IS NULL OR (ctl.session_hash=v.session_hash AND ctl.expires_at>$now))
  AND EXISTS(SELECT 1 ${hostFrom} AND c.party_id=v.party_id AND l.scene_id=s.id AND c.user_id!=v.user_id
    AND l.instance_id=(SELECT instance_id FROM game_visitor_locations WHERE visitor_id=v.id)
    AND NOT EXISTS(SELECT 1 FROM game_authored_members m WHERE m.character_id=c.id AND m.state!='recovered')
    AND NOT EXISTS(SELECT 1 FROM game_route_members m WHERE m.character_id=c.id AND m.state!='returned'))`;
export const ordinaryFrom = ordinaryEligibility + ` AND EXISTS(SELECT 1 FROM game_world_seats seat
  WHERE seat.character_id=c.id AND seat.user_id=c.user_id AND seat.instance_id=l.instance_id AND seat.expires_at>$now)`;
export const visitorFrom = visitorEligibility(ordinaryFrom) + ` AND EXISTS(SELECT 1 FROM game_world_seats seat
  WHERE seat.visitor_id=v.id AND seat.user_id=v.user_id AND seat.instance_id=l.instance_id AND seat.expires_at>$now)`;
export const bindings = time => ({ now: time, stamp: new Date(time).toISOString() });

// The outer seat row supplies the account, physical role and home instance. A
// private ordinary hero retains their seat. A visitor needs a seated road host.
export const eligibleSeat = `seat.expires_at>$now AND (
  (seat.character_id IS NOT NULL AND EXISTS(SELECT 1 ${ordinaryEligibility}
      AND c.id=seat.character_id AND c.user_id=seat.user_id AND l.instance_id=seat.instance_id))
  OR (seat.visitor_id IS NOT NULL AND EXISTS(SELECT 1 ${visitorEligibility(ordinaryFrom)}
      AND v.id=seat.visitor_id AND v.user_id=seat.user_id AND l.instance_id=seat.instance_id)))`;

// During schema 17 cutover, no physical seats exist until ordinary hosts are placed.
export function eligiblePlacementRows(db, time) {
  return db.prepare('SELECT c.id,c.user_id,c.active_until,l.instance_id,0 AS is_admin ' + ordinaryEligibility +
    ' UNION ALL SELECT v.id,v.user_id,v.active_until,l.instance_id,1 AS is_admin ' + visitorEligibility(ordinaryEligibility) +
    ' ORDER BY 5,2').all(bindings(time));
}
