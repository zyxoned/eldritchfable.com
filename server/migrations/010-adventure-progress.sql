CREATE TABLE game_adventure_progress (
  character_id TEXT PRIMARY KEY REFERENCES game_characters(id) ON DELETE RESTRICT,
  xp INTEGER NOT NULL DEFAULT 0 CHECK(xp BETWEEN 0 AND 9007199254740991)
) STRICT;

CREATE TABLE game_adventure_receipts (
  character_id TEXT NOT NULL REFERENCES game_characters(id) ON DELETE RESTRICT,
  event_key TEXT NOT NULL,
  amount INTEGER NOT NULL CHECK(amount BETWEEN 0 AND 9007199254740991),
  reason TEXT NOT NULL,
  created_at TEXT NOT NULL,
  PRIMARY KEY(character_id, event_key)
) STRICT, WITHOUT ROWID;

-- Only heroes present at the upgrade inherit historical earnings.
INSERT INTO game_adventure_progress(character_id,xp)
SELECT c.id,COALESCE(w.lifetime_xp,0)
FROM game_characters c LEFT JOIN game_wallets w ON w.user_id=c.user_id;

-- These rewards are included in the seed. Keep proof without awarding them again.
INSERT INTO game_adventure_receipts(character_id,event_key,amount,reason,created_at)
SELECT c.id,l.event_key,0,l.reason,l.created_at
FROM game_characters c JOIN game_ledger l ON l.user_id=c.user_id
WHERE l.currency='XP' AND l.delta>0;

CREATE TRIGGER game_adventure_new_character AFTER INSERT ON game_characters BEGIN
  INSERT INTO game_adventure_progress(character_id) VALUES(NEW.id);
END;

CREATE TRIGGER game_adventure_receipt_no_update BEFORE UPDATE ON game_adventure_receipts BEGIN
  SELECT RAISE(ABORT,'Immutable adventure receipt');
END;
CREATE TRIGGER game_adventure_receipt_no_delete BEFORE DELETE ON game_adventure_receipts BEGIN
  SELECT RAISE(ABORT,'Immutable adventure receipt');
END;
CREATE TRIGGER game_adventure_receipt_no_replace BEFORE INSERT ON game_adventure_receipts
WHEN EXISTS (SELECT 1 FROM game_adventure_receipts WHERE character_id=NEW.character_id AND event_key=NEW.event_key) BEGIN
  SELECT RAISE(ABORT,'Immutable adventure receipt');
END;
