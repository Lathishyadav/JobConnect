INSERT INTO users (full_name, email, password_hash, role)
VALUES (
  'JobConnect Admin',
  'admin@jobconnect.local',
  '$2b$12$replace.with.a.real.bcrypt.password.hash',
  'admin'
)
ON CONFLICT (email) DO NOTHING;
