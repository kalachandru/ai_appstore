export interface Tool {
  id: string;
  name: string;
  slug: string;
  tagline: string;
  description: string;
  category_id: string;
  category_name: string;
  category_slug?: string;
  website_url: string;
  logo_url: string | null;
  screenshot_urls?: string[] | null;
  pricing_model: 'free' | 'freemium' | 'paid' | 'enterprise' | 'contact';
  features: string[];
  platforms: string[];
  integrations: string[];
  api_available: boolean;
  avg_rating: number;
  total_reviews: number;
  ranking_score: number;
  popularity_score: number;
  is_verified: boolean;
  is_active: boolean;
  founded_year: number | null;
  company_name: string | null;
  pricing_details: PricingDetails | null;
  tags: string[];
  // Editor's Pick fields (populated when returned from editor-picks endpoint)
  is_editor_pick?: boolean;
  editor_pick_headline?: string;
  editor_pick_reason?: string;
}

export interface UserReview {
  id: string;
  rating: number;
  title: string | null;
  body: string | null;
  created_at: string;
  helpful_count: number;
  tool_name: string;
  tool_slug: string;
  tool_logo_url: string | null;
}

export interface TrendingQuery {
  query: string;
  count: number;
}

export interface PricingPlan {
  name: string;
  price: number | null;
  price_period: string | null;
  features: string[];
  is_popular?: boolean;
}

export interface PricingDetails {
  plans?: PricingPlan[];
  free_tier?: boolean;
  trial_available?: boolean;
  trial_days?: number;
  notes?: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon_url: string | null;
  parent_id: string | null;
  display_order: number;
  tool_count?: number;
  children?: Category[];
  top_tools?: Tool[];
}

export interface Tag {
  id: string;
  name: string;
  slug: string;
  tool_count: number;
}

export interface Review {
  id: string;
  user_id: string;
  display_name: string;
  rating: number;
  title: string;
  body: string;
  helpful_count: number;
  is_verified: boolean;
  created_at: string;
  tool_id?: string;
  tool_name?: string;
  tool_slug?: string;
}

export interface RecommendedTool extends Tool {
  slot: string;
  reason: string;
  relevance: number;
}

export interface WorkflowStep {
  id: string;
  step_number: number;
  title: string;
  description: string;
  is_optional: boolean;
  recommended_tools: RecommendedTool[];
}

export interface Workflow {
  id: string;
  name: string;
  description: string;
  complexity: 'simple' | 'moderate' | 'complex';
  estimated_time: string;
  confidence_score: number;
  steps: WorkflowStep[];
}

export interface RecommendResponse {
  workflow: Workflow;
  metadata: {
    matched_keywords: string[];
    matched_categories: string[];
    processing_time_ms: number;
  };
}

export interface SearchResult {
  tools: Tool[];
  total: number;
  query: string;
  page?: number;
  limit?: number;
  total_pages?: number;
}

export interface SearchParams {
  q?: string;
  category?: string;
  pricing?: string;
  platform?: string;
  sort?: string;
  page?: number;
  limit?: number;
  tags?: string;
}

export interface AutocompleteResult {
  suggestions: {
    type: 'tool' | 'category' | 'query';
    text: string;
    slug?: string;
    icon?: string;
  }[];
}

export interface User {
  id: string;
  email: string;
  display_name: string;
  avatar_url: string | null;
  role: 'user' | 'admin' | 'moderator';
}

export interface Comparison {
  id: string;
  slug: string;
  tool_ids: string[];
  tools: Tool[];
  view_count: number;
  created_at?: string;
}

export interface Bookmark {
  id: string;
  tool_id: string;
  tool: Tool;
  notes: string | null;
  created_at: string;
}

export interface ActivityEvent {
  id: string;
  type: string;
  description: string;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface ApiError {
  error: string;
  message: string;
  statusCode: number;
}
