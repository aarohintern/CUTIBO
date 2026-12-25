-- Google sign-in: remember which Google account a user signed in with
ALTER TABLE users ADD COLUMN IF NOT EXISTS google_id VARCHAR(40) UNIQUE;