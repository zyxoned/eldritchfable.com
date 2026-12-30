-- One stewardship per settlement and realm. Personal petitions can precede its first holder.
CREATE TABLE game_settlement_stewardships (
  realm_id TEXT NOT NULL REFERENCES game_realms(id),
  settlement_id TEXT NOT NULL CHECK(settlement_id='waystone'),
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

CREATE TABLE game_settlement_backers (
  realm_id TEXT NOT NULL REFERENCES game_realms(id),
  settlement_id TEXT NOT NULL CHECK(settlement_id='waystone'),
  character_id TEXT NOT NULL REFERENCES game_characters(id) ON DELETE CASCADE,
  resident_id TEXT NOT NULL CHECK(resident_id IN ('reach-campkeeper','reach-stonekeeper','reach-water-carrier')),
  term INTEGER NOT NULL CHECK(term>=0),
  PRIMARY KEY(realm_id,settlement_id,character_id,resident_id)
) STRICT, WITHOUT ROWID;

CREATE INDEX idx_stewardship_victories ON encounter_settled_heroes(character_id,encounter_id);
CREATE INDEX idx_stewardship_challenges ON game_settlement_stewardships(protected_until) WHERE protected_until>0;
