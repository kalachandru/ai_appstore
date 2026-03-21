-- Migration 003: Performance indexes
-- Safe to run multiple times due to IF NOT EXISTS

-- Speed up "all reviews by a user" query (dashboard My Reviews tab)
CREATE INDEX IF NOT EXISTS idx_reviews_user_id ON reviews(user_id);

-- Speed up "top workflows" sort used in recommendation engine
CREATE INDEX IF NOT EXISTS idx_workflow_templates_use_count ON workflow_templates(use_count DESC);

-- Speed up tool recommendation ordering within a step
CREATE INDEX IF NOT EXISTS idx_step_tool_recommendations_display_order ON step_tool_recommendations(step_id, display_order);

-- Speed up trending search queries (7-day window aggregation)
CREATE INDEX IF NOT EXISTS idx_search_queries_created_at ON search_queries(created_at DESC);
