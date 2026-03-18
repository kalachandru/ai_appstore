-- AI Decision Platform — Full Database Schema
-- Based on Blueprint Section 2

-- Extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Enums
DO $$ BEGIN
  CREATE TYPE pricing_model_enum AS ENUM ('free','freemium','paid','enterprise','open_source');
EXCEPTION WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE complexity_enum AS ENUM ('beginner','intermediate','advanced');
EXCEPTION WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE user_role_enum AS ENUM ('user','editor','admin');
EXCEPTION WHEN duplicate_object THEN null;
END $$;

-- 1. Categories
CREATE TABLE IF NOT EXISTS categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL UNIQUE,
  slug VARCHAR(120) NOT NULL UNIQUE,
  description TEXT,
  icon_url VARCHAR(500),
  parent_id UUID REFERENCES categories(id),
  display_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. AI Tools
CREATE TABLE IF NOT EXISTS ai_tools (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(200) NOT NULL,
  slug VARCHAR(220) NOT NULL UNIQUE,
  tagline VARCHAR(300),
  description TEXT NOT NULL,
  category_id UUID NOT NULL REFERENCES categories(id),
  website_url VARCHAR(500) NOT NULL,
  logo_url VARCHAR(500),
  screenshot_urls TEXT[],
  pricing_model pricing_model_enum NOT NULL,
  pricing_details JSONB,
  features TEXT[],
  platforms VARCHAR(50)[],
  integrations TEXT[],
  api_available BOOLEAN NOT NULL DEFAULT false,
  avg_rating DECIMAL(3,2) DEFAULT 0.00,
  total_reviews INTEGER DEFAULT 0,
  popularity_score DECIMAL(5,2) DEFAULT 0.00,
  quality_rating DECIMAL(5,2) DEFAULT 0.00,
  feature_score DECIMAL(5,2) DEFAULT 0.00,
  freshness_score DECIMAL(5,2) DEFAULT 0.00,
  integration_score DECIMAL(5,2) DEFAULT 0.00,
  ranking_score DECIMAL(5,2) DEFAULT 0.00,
  update_frequency VARCHAR(30),
  last_updated_date DATE,
  founded_year INTEGER,
  company_name VARCHAR(200),
  is_verified BOOLEAN NOT NULL DEFAULT false,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Tool Tags
CREATE TABLE IF NOT EXISTS tool_tags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(80) NOT NULL UNIQUE,
  slug VARCHAR(100) NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Tool Tag Map
CREATE TABLE IF NOT EXISTS tool_tag_map (
  tool_id UUID REFERENCES ai_tools(id) ON DELETE CASCADE,
  tag_id UUID REFERENCES tool_tags(id) ON DELETE CASCADE,
  PRIMARY KEY (tool_id, tag_id)
);

-- 5. Task Keywords
CREATE TABLE IF NOT EXISTS task_keywords (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  keyword VARCHAR(100) NOT NULL UNIQUE,
  synonyms TEXT[],
  category_id UUID REFERENCES categories(id),
  weight DECIMAL(3,2) NOT NULL DEFAULT 1.00,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Workflow Templates
CREATE TABLE IF NOT EXISTS workflow_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(200) NOT NULL,
  slug VARCHAR(220) NOT NULL UNIQUE,
  description TEXT,
  task_pattern TEXT NOT NULL,
  category_id UUID REFERENCES categories(id),
  complexity complexity_enum NOT NULL DEFAULT 'intermediate',
  estimated_time VARCHAR(50),
  use_count INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Workflow Steps
CREATE TABLE IF NOT EXISTS workflow_steps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workflow_id UUID NOT NULL REFERENCES workflow_templates(id) ON DELETE CASCADE,
  step_number INTEGER NOT NULL,
  title VARCHAR(200) NOT NULL,
  description TEXT,
  category_id UUID REFERENCES categories(id),
  is_optional BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Step Tool Recommendations
CREATE TABLE IF NOT EXISTS step_tool_recommendations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  step_id UUID NOT NULL REFERENCES workflow_steps(id) ON DELETE CASCADE,
  tool_id UUID NOT NULL REFERENCES ai_tools(id),
  relevance_score DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  display_order INTEGER NOT NULL DEFAULT 0,
  reason VARCHAR(300),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. Users
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255),
  display_name VARCHAR(100),
  avatar_url VARCHAR(500),
  auth_provider VARCHAR(30) NOT NULL DEFAULT 'local',
  auth_provider_id VARCHAR(255),
  role user_role_enum NOT NULL DEFAULT 'user',
  trust_score INTEGER DEFAULT 50,
  is_active BOOLEAN NOT NULL DEFAULT true,
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. Bookmarks
CREATE TABLE IF NOT EXISTS bookmarks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  tool_id UUID NOT NULL REFERENCES ai_tools(id),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, tool_id)
);

-- 11. Reviews
CREATE TABLE IF NOT EXISTS reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id),
  tool_id UUID NOT NULL REFERENCES ai_tools(id),
  rating SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  title VARCHAR(200),
  body TEXT,
  is_verified BOOLEAN NOT NULL DEFAULT false,
  helpful_count INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, tool_id)
);

-- 12. Comparisons
CREATE TABLE IF NOT EXISTS comparisons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  tool_ids UUID[] NOT NULL,
  slug VARCHAR(300) NOT NULL UNIQUE,
  view_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 13. User Activity Log
CREATE TABLE IF NOT EXISTS user_activity_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  session_id VARCHAR(100) NOT NULL,
  event_type VARCHAR(50) NOT NULL,
  event_data JSONB,
  tool_id UUID REFERENCES ai_tools(id),
  workflow_id UUID REFERENCES workflow_templates(id),
  source_page VARCHAR(200),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 14. Search Queries
CREATE TABLE IF NOT EXISTS search_queries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  query_text TEXT NOT NULL,
  matched_workflow_id UUID REFERENCES workflow_templates(id),
  matched_keywords TEXT[],
  results_count INTEGER NOT NULL DEFAULT 0,
  clicked_tool_id UUID REFERENCES ai_tools(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 15. Admin Tool Edits
CREATE TABLE IF NOT EXISTS admin_tool_edits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id UUID NOT NULL REFERENCES users(id),
  tool_id UUID NOT NULL REFERENCES ai_tools(id),
  action VARCHAR(30) NOT NULL,
  changes JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 16. Editor Picks
CREATE TABLE IF NOT EXISTS editor_picks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tool_id UUID NOT NULL REFERENCES ai_tools(id),
  editor_id UUID NOT NULL REFERENCES users(id),
  pick_type VARCHAR(50) NOT NULL,
  context_id UUID,
  headline VARCHAR(200),
  reason TEXT NOT NULL,
  display_order INTEGER NOT NULL DEFAULT 0,
  starts_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 17. Tool Reports
CREATE TABLE IF NOT EXISTS tool_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tool_id UUID NOT NULL REFERENCES ai_tools(id),
  reporter_id UUID REFERENCES users(id),
  report_type VARCHAR(50) NOT NULL,
  description TEXT,
  suggested_value TEXT,
  status VARCHAR(20) DEFAULT 'open',
  resolved_by UUID REFERENCES users(id),
  resolved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 18. Pricing Snapshots
CREATE TABLE IF NOT EXISTS pricing_snapshots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tool_id UUID NOT NULL REFERENCES ai_tools(id),
  snapshot_text TEXT NOT NULL,
  snapshot_hash VARCHAR(64) NOT NULL,
  dollar_amounts DECIMAL[],
  plan_names TEXT[],
  captured_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(tool_id, snapshot_hash)
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_tools_category ON ai_tools(category_id);
CREATE UNIQUE INDEX IF NOT EXISTS idx_tools_slug ON ai_tools(slug);
CREATE INDEX IF NOT EXISTS idx_tools_pricing ON ai_tools(pricing_model);
CREATE INDEX IF NOT EXISTS idx_tools_ranking ON ai_tools(ranking_score DESC, popularity_score DESC);
CREATE INDEX IF NOT EXISTS idx_tools_search ON ai_tools USING GIN(to_tsvector('english', name || ' ' || description));
CREATE INDEX IF NOT EXISTS idx_tools_active ON ai_tools(is_active) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_keywords_keyword ON task_keywords(keyword);
CREATE INDEX IF NOT EXISTS idx_steps_workflow ON workflow_steps(workflow_id, step_number);
CREATE INDEX IF NOT EXISTS idx_recs_step ON step_tool_recommendations(step_id, relevance_score DESC);
CREATE INDEX IF NOT EXISTS idx_bookmarks_user ON bookmarks(user_id, tool_id);
CREATE INDEX IF NOT EXISTS idx_reviews_tool ON reviews(tool_id, created_at DESC);
CREATE UNIQUE INDEX IF NOT EXISTS idx_reviews_unique ON reviews(user_id, tool_id);
CREATE INDEX IF NOT EXISTS idx_activity_user ON user_activity_log(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_activity_event ON user_activity_log(event_type, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_search_recent ON search_queries(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_editor_picks_active ON editor_picks(pick_type, context_id) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_workflows_active ON workflow_templates(is_active) WHERE is_active = true;
