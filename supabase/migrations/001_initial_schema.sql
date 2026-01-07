-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- projects table with flexible JSONB design
CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,

  -- Core fields that will never change
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),

  -- Everything else in flexible JSONB
  data JSONB NOT NULL DEFAULT '{}'::jsonb

  -- Expected data structure (not enforced, just documented):
  -- {
  --   "title": "Project Title",
  --   "slug": "project-title",
  --   "readme_content": "# Full README text...",
  --   "content_hash": "sha256hash...",
  --   "status": "active|archived|draft",
  --   "visibility": "public|private",
  --   "featured": true|false,
  --   "media": [...],  // Future: media gallery
  --   "tags": [...],   // Future: tagging system
  --   "metadata": {...} // Future: SEO, analytics, etc.
  -- }
);

-- extraction_history table (also flexible)
CREATE TABLE extraction_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  version_number INTEGER NOT NULL,

  created_at TIMESTAMPTZ DEFAULT NOW(),

  -- Extraction results and metadata in JSONB
  data JSONB NOT NULL DEFAULT '{}'::jsonb

  -- Expected data structure:
  -- {
  --   "extraction": {
  --     "basics": {...},
  --     "insights": {...}
  --   },
  --   "metadata": {
  --     "processing_time_ms": 17100,
  --     "api_cost_usd": 0.0102,
  --     "model_versions": {
  --       "step1": "gpt-4o-mini",
  --       "step2": "gpt-4o"
  --     }
  --   }
  -- }
  ,
  UNIQUE(project_id, version_number)
);

-- Indexes on commonly queried JSONB fields (fast lookups)
CREATE INDEX idx_projects_content_hash ON projects ((data->>'content_hash'));
CREATE INDEX idx_projects_slug ON projects ((data->>'slug'));
CREATE INDEX idx_projects_title ON projects USING GIN ((data->'title'));
CREATE INDEX idx_projects_status ON projects ((data->>'status'));
CREATE INDEX idx_projects_user_id ON projects (user_id);

-- GIN index for full JSONB search (useful for tags, full-text, etc.)
CREATE INDEX idx_projects_data_gin ON projects USING GIN (data);
CREATE INDEX idx_extraction_history_data_gin ON extraction_history USING GIN (data);

-- Index for extraction history lookups
CREATE INDEX idx_extraction_history_project_id ON extraction_history (project_id, version_number DESC);

-- Trigger for automatic version cleanup (keep last 5)
CREATE OR REPLACE FUNCTION cleanup_old_versions()
RETURNS TRIGGER AS $$
BEGIN
  DELETE FROM extraction_history
  WHERE project_id = NEW.project_id
  AND version_number NOT IN (
    SELECT version_number
    FROM extraction_history
    WHERE project_id = NEW.project_id
    ORDER BY version_number DESC
    LIMIT 5
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_cleanup_versions
AFTER INSERT ON extraction_history
FOR EACH ROW
EXECUTE FUNCTION cleanup_old_versions();

-- Updated_at trigger for projects
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_projects_updated_at
BEFORE UPDATE ON projects
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- Helper function to generate unique slugs
CREATE OR REPLACE FUNCTION generate_unique_slug(base_slug TEXT)
RETURNS TEXT AS $$
DECLARE
  final_slug TEXT;
  counter INTEGER := 0;
BEGIN
  final_slug := base_slug;

  WHILE EXISTS (SELECT 1 FROM projects WHERE data->>'slug' = final_slug) LOOP
    counter := counter + 1;
    final_slug := base_slug || '-' || counter;
  END LOOP;

  RETURN final_slug;
END;
$$ LANGUAGE plpgsql;

-- View for easy querying (optional, but helpful)
CREATE VIEW projects_summary AS
SELECT
  id,
  user_id,
  data->>'title' as title,
  data->>'slug' as slug,
  data->>'status' as status,
  data->>'content_hash' as content_hash,
  created_at,
  updated_at
FROM projects;
