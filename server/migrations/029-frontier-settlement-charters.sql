-- Widen the bounded settlement and resident keys. Preserve all existing terms and signatures.
CREATE TABLE next_settlement_stewardships (
  realm_id TEXT NOT NULL REFERENCES game_realms(id),
  settlement_id TEXT NOT NULL CHECK(settlement_id IN ('waystone','rimeback-watch','packet-station')),
  holder_id TEXT NOT NULL REFERENCES game_characters(id),
  path TEXT NOT NULL CHECK(path IN ('political','economic','military')),
  term INTEGER NOT NULL CHECK(term>=1),
  revision INTEGER NOT NULL CHECK(revision>=term),
  claimed_at INTEGER NOT NULL CHECK(claimed_at>=0),
  protected_until INTEGER NOT NULL CHECK(protected_until>=0),
  grown INTEGER NOT NULL DEFAULT 0 CHECK(grown IN (0,1)),
  course TEXT CHECK(course IN ('open','local')),
  course_term INTEGER NOT NULL DEFAULT 0 CHECK(course_term BETWEEN 0 AND term),
  CHECK((course IS NULL AND course_term=0) OR (course IS NOT NULL AND course_term>=1 AND grown=1)),
  PRIMARY KEY(realm_id,settlement_id)
) STRICT, WITHOUT ROWID;

CREATE TABLE next_settlement_backers (
  realm_id TEXT NOT NULL REFERENCES game_realms(id),
  settlement_id TEXT NOT NULL CHECK(settlement_id IN ('waystone','rimeback-watch','packet-station')),
  character_id TEXT NOT NULL REFERENCES game_characters(id) ON DELETE CASCADE,
  resident_id TEXT NOT NULL,
  term INTEGER NOT NULL CHECK(term>=0),
  CHECK((settlement_id='waystone' AND resident_id IN ('reach-campkeeper','reach-stonekeeper','reach-water-carrier'))
    OR (settlement_id='rimeback-watch' AND resident_id IN ('rimeback-guide','siltglass-cistern-keeper'))
    OR (settlement_id='packet-station' AND resident_id IN ('sound-packet-pilot','harbor-net-mender'))),
  PRIMARY KEY(realm_id,settlement_id,character_id,resident_id)
) STRICT, WITHOUT ROWID;

INSERT INTO next_settlement_stewardships
  (realm_id,settlement_id,holder_id,path,term,revision,claimed_at,protected_until,grown,course,course_term)
  SELECT realm_id,settlement_id,holder_id,path,term,revision,claimed_at,protected_until,grown,course,course_term
  FROM game_settlement_stewardships;
INSERT INTO next_settlement_backers (realm_id,settlement_id,character_id,resident_id,term)
  SELECT realm_id,settlement_id,character_id,resident_id,term FROM game_settlement_backers;

DROP TABLE game_settlement_backers;
DROP TABLE game_settlement_stewardships;
ALTER TABLE next_settlement_stewardships RENAME TO game_settlement_stewardships;
ALTER TABLE next_settlement_backers RENAME TO game_settlement_backers;
CREATE INDEX idx_stewardship_challenges ON game_settlement_stewardships(protected_until) WHERE protected_until>0;
