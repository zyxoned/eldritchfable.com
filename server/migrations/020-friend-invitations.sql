CREATE TABLE game_friend_invitations (
  id TEXT PRIMARY KEY,
  host_id TEXT NOT NULL REFERENCES game_characters(id) ON DELETE CASCADE,
  friend_id TEXT NOT NULL,
  friend_user_id TEXT NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('pending','accepted','declined','joined')),
  expires_at INTEGER NOT NULL,
  FOREIGN KEY(friend_id,friend_user_id) REFERENCES game_characters(id,user_id) ON DELETE CASCADE,
  UNIQUE(host_id,friend_user_id)
) STRICT;
CREATE INDEX game_friend_invites_inbox ON game_friend_invitations(friend_id,status,expires_at);
CREATE INDEX game_friend_invites_expiry ON game_friend_invitations(expires_at);
