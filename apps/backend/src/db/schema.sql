CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  nickname TEXT,
  bio TEXT,
  avatar TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS projects (
  id TEXT PRIMARY KEY,
  owner_id TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  status TEXT NOT NULL,
  cover_id TEXT,
  due_date TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS project_tags (
  project_id TEXT NOT NULL,
  tag TEXT NOT NULL,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS game_records (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  game_type TEXT NOT NULL,
  score INTEGER DEFAULT 0,
  duration INTEGER DEFAULT 0,
  extra_data TEXT,
  played_at TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS snake_details (
  id TEXT PRIMARY KEY,
  record_id TEXT UNIQUE NOT NULL,
  final_length INTEGER,
  food_eaten INTEGER,
  max_combo INTEGER,
  difficulty TEXT,
  grid_size INTEGER,
  head_x INTEGER,
  head_y INTEGER,
  end_reason TEXT,
  total_moves INTEGER,
  FOREIGN KEY (record_id) REFERENCES game_records(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
CREATE INDEX IF NOT EXISTS idx_projects_owner ON projects(owner_id);
CREATE INDEX IF NOT EXISTS idx_projects_status ON projects(status);
CREATE INDEX IF NOT EXISTS idx_project_tags_pid ON project_tags(project_id);
CREATE INDEX IF NOT EXISTS idx_game_records_user_played ON game_records(user_id, played_at);
CREATE INDEX IF NOT EXISTS idx_game_records_user_type_played ON game_records(user_id, game_type, played_at);
CREATE INDEX IF NOT EXISTS idx_game_records_type_score ON game_records(game_type, score);
CREATE INDEX IF NOT EXISTS idx_snake_record_id ON snake_details(record_id);
CREATE INDEX IF NOT EXISTS idx_snake_difficulty ON snake_details(difficulty);
CREATE INDEX IF NOT EXISTS idx_snake_end_reason ON snake_details(end_reason);
