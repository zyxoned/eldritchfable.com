-- A guild belongs to its signed charter. Party and instance admissions are independent.
CREATE TABLE game_guilds (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL COLLATE NOCASE UNIQUE,
  commissioned_at INTEGER,
  created_at INTEGER NOT NULL
) STRICT;

CREATE TABLE game_guild_members (
  character_id TEXT PRIMARY KEY REFERENCES game_characters(id),
  guild_id TEXT NOT NULL REFERENCES game_guilds(id) ON DELETE CASCADE,
  rank TEXT NOT NULL CHECK(rank IN ('leader','officer','member')),
  joined_at INTEGER NOT NULL,
  UNIQUE(character_id,guild_id)
) STRICT;
CREATE INDEX idx_game_guild_roster ON game_guild_members(guild_id,joined_at);
CREATE UNIQUE INDEX idx_game_guild_leader ON game_guild_members(guild_id) WHERE rank='leader';

CREATE TABLE game_guild_invitations (
  id TEXT PRIMARY KEY,
  guild_id TEXT NOT NULL REFERENCES game_guilds(id) ON DELETE CASCADE,
  recipient_id TEXT NOT NULL REFERENCES game_characters(id),
  inviter_id TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  FOREIGN KEY(inviter_id,guild_id) REFERENCES game_guild_members(character_id,guild_id) ON DELETE CASCADE,
  UNIQUE(recipient_id,guild_id)
) STRICT;

-- Strikes belong to a current membership. Leaving before a clear removes that
-- participation, including when the same character later signs again.
CREATE TABLE game_guild_quarry_strikes (
  run_id TEXT NOT NULL REFERENCES game_quarry_parties(run_id) ON DELETE CASCADE,
  character_id TEXT NOT NULL,
  guild_id TEXT NOT NULL,
  FOREIGN KEY(character_id,guild_id) REFERENCES game_guild_members(character_id,guild_id) ON DELETE CASCADE,
  PRIMARY KEY(run_id,character_id)
) STRICT, WITHOUT ROWID;

CREATE TABLE game_guild_quarry_clears (
  guild_id TEXT NOT NULL REFERENCES game_guilds(id) ON DELETE CASCADE,
  run_id TEXT NOT NULL REFERENCES game_quarry_parties(run_id),
  cleared_at INTEGER NOT NULL,
  PRIMARY KEY(guild_id,run_id)
) STRICT, WITHOUT ROWID;

CREATE TABLE game_guild_quarry_contributors (
  guild_id TEXT NOT NULL,
  run_id TEXT NOT NULL,
  character_id TEXT NOT NULL REFERENCES game_characters(id),
  FOREIGN KEY(guild_id,run_id) REFERENCES game_guild_quarry_clears(guild_id,run_id) ON DELETE CASCADE,
  PRIMARY KEY(guild_id,run_id,character_id)
) STRICT, WITHOUT ROWID;
CREATE INDEX idx_game_guild_personal_clears ON game_guild_quarry_contributors(character_id,guild_id);
