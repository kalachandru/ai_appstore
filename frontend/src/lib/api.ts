import type {
  Tool,
  Category,
  Tag,
  Review,
  RecommendResponse,
  SearchResult,
  SearchParams,
  AutocompleteResult,
  Comparison,
  Bookmark,
  ActivityEvent,
  User,
  UserReview,
  TrendingQuery,
} from './types';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api/v1';

function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('access_token');
}

async function apiFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (token) {
    (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 5000);

  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
      signal: options.signal ?? controller.signal,
    });
  } finally {
    clearTimeout(timeoutId);
  }

  if (!res.ok) {
    let errorMessage = `HTTP error ${res.status}`;
    try {
      const errorData = await res.json();
      errorMessage = errorData.message || errorData.error || errorMessage;
    } catch {
      // ignore parse error
    }
    throw new Error(errorMessage);
  }

  const contentType = res.headers.get('content-type');
  if (contentType && contentType.includes('application/json')) {
    return res.json() as Promise<T>;
  }

  return {} as T;
}

function normalizeTool(t: Tool): Tool {
  return {
    ...t,
    avg_rating: parseFloat(String(t.avg_rating ?? 0)),
    ranking_score: parseFloat(String(t.ranking_score ?? 0)),
    popularity_score: parseFloat(String((t as unknown as Record<string, unknown>).popularity_score ?? 0)),
    total_reviews: parseInt(String(t.total_reviews ?? 0), 10),
  };
}

function buildQuery(params: Record<string, string | number | boolean | undefined>): string {
  const qs = Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== null && v !== '')
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
    .join('&');
  return qs ? `?${qs}` : '';
}

// Search & Recommend
export async function recommend(
  query: string,
  filters?: Record<string, unknown>
): Promise<RecommendResponse> {
  return apiFetch<RecommendResponse>('/recommend', {
    method: 'POST',
    body: JSON.stringify({ query, filters }),
  });
}

export async function searchTools(params: SearchParams): Promise<SearchResult> {
  const query = buildQuery(params as Record<string, string | number | boolean | undefined>);
  const res = await apiFetch<{ data?: Tool[]; tools?: Tool[]; total: number; query?: string; cursor?: string | null; limit?: number }>(`/search${query}`);
  return { tools: (res.tools ?? res.data ?? []).map(normalizeTool), total: res.total, query: res.query ?? params.q ?? '' };
}

export async function autocomplete(q: string): Promise<AutocompleteResult> {
  return apiFetch<AutocompleteResult>(`/search/autocomplete?q=${encodeURIComponent(q)}`);
}

export async function getTrending(): Promise<TrendingQuery[]> {
  return apiFetch<TrendingQuery[]>('/search/trending');
}

// Tools
export async function getTools(params?: SearchParams): Promise<SearchResult> {
  const query = buildQuery((params || {}) as Record<string, string | number | boolean | undefined>);
  const res = await apiFetch<{ data?: Tool[]; tools?: Tool[]; total: number; cursor?: string | null; limit?: number }>(`/tools${query}`);
  return { tools: (res.tools ?? res.data ?? []).map(normalizeTool), total: res.total, query: '' };
}

export async function getToolBySlug(slug: string): Promise<Tool> {
  const tool = await apiFetch<Tool>(`/tools/${slug}`);
  return normalizeTool(tool);
}

export async function getToolReviews(
  slug: string,
  params?: { page?: number; limit?: number; sort?: string }
): Promise<{ reviews: Review[]; total: number; avg_rating: number; rating_distribution: Record<number, number> }> {
  const query = buildQuery((params || {}) as Record<string, string | number | boolean | undefined>);
  return apiFetch(`/tools/${slug}/reviews${query}`);
}

export async function getToolAlternatives(slug: string): Promise<{ tools: Tool[] }> {
  return apiFetch<{ tools: Tool[] }>(`/tools/${slug}/alternatives`);
}

export async function submitReview(
  slug: string,
  data: { rating: number; title: string; body: string }
): Promise<Review> {
  return apiFetch<Review>(`/tools/${slug}/reviews`, {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

// Categories
export async function getCategories(): Promise<{ categories: Category[] }> {
  const res = await apiFetch<Category[] | { categories: Category[] }>('/categories');
  if (Array.isArray(res)) return { categories: res };
  return res as { categories: Category[] };
}

export async function getCategoryBySlug(slug: string): Promise<Category> {
  return apiFetch<Category>(`/categories/${slug}`);
}

export async function getCategoryTools(
  slug: string,
  params?: SearchParams
): Promise<SearchResult> {
  const query = buildQuery((params || {}) as Record<string, string | number | boolean | undefined>);
  const res = await apiFetch<{ data?: Tool[]; tools?: Tool[]; total: number; cursor?: string | null; limit?: number }>(`/categories/${slug}/tools${query}`);
  return { tools: (res.tools ?? res.data ?? []).map(normalizeTool), total: res.total, query: '' };
}

// Tags
export async function getTags(): Promise<{ tags: Tag[] }> {
  return apiFetch<{ tags: Tag[] }>('/tags');
}

// Auth
export async function login(
  email: string,
  password: string
): Promise<{ access_token: string; refresh_token: string; user: User }> {
  return apiFetch('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export async function register(
  email: string,
  password: string,
  displayName: string
): Promise<{ access_token: string; refresh_token: string; user: User }> {
  return apiFetch('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ email, password, display_name: displayName }),
  });
}

export async function getMe(): Promise<User> {
  return apiFetch<User>('/auth/me');
}

// Bookmarks
export async function getBookmarks(): Promise<{ bookmarks: Bookmark[] }> {
  const data = await apiFetch<Bookmark[]>('/users/me/bookmarks');
  return { bookmarks: Array.isArray(data) ? data : [] };
}

export async function addBookmark(toolId: string): Promise<Bookmark> {
  return apiFetch<Bookmark>(`/users/me/bookmarks/${toolId}`, {
    method: 'POST',
  });
}

export async function removeBookmark(toolId: string): Promise<void> {
  return apiFetch<void>(`/users/me/bookmarks/${toolId}`, {
    method: 'DELETE',
  });
}

export async function updateBookmarkNotes(toolId: string, notes: string): Promise<void> {
  return apiFetch<void>(`/users/me/bookmarks/${toolId}`, {
    method: 'PATCH',
    body: JSON.stringify({ notes }),
  });
}

// Comparisons
export async function createComparison(
  toolIds: string[]
): Promise<Comparison> {
  return apiFetch<Comparison>('/comparisons', {
    method: 'POST',
    body: JSON.stringify({ tool_ids: toolIds }),
  });
}

export async function getComparison(slug: string): Promise<Comparison> {
  return apiFetch<Comparison>(`/comparisons/${slug}`);
}

// Reviews
export async function markReviewHelpful(slug: string, reviewId: string): Promise<{ helpful_count: number }> {
  return apiFetch<{ helpful_count: number }>(`/tools/${slug}/reviews/${reviewId}/helpful`, {
    method: 'POST',
  });
}

export async function getUserReviews(): Promise<UserReview[]> {
  const data = await apiFetch<UserReview[]>('/users/me/reviews');
  return Array.isArray(data) ? data : [];
}

// Profile
export async function updateProfile(data: { display_name?: string; avatar_url?: string }): Promise<User> {
  return apiFetch<User>('/users/me', {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}

// Editor Picks
export async function getEditorPicks(pickType = 'featured', limit = 6): Promise<Tool[]> {
  const data = await apiFetch<Tool[]>(`/editor-picks?pick_type=${pickType}&limit=${limit}`);
  return Array.isArray(data) ? data.map(normalizeTool) : [];
}

// Password Reset
export async function forgotPassword(email: string): Promise<{ message: string }> {
  return apiFetch<{ message: string }>('/auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}

export async function resetPassword(token: string, newPassword: string): Promise<{ message: string }> {
  return apiFetch<{ message: string }>('/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify({ token, new_password: newPassword }),
  });
}

// Claude's Take streaming
export async function streamClaudeTake(toolIds: string[]): Promise<ReadableStream<Uint8Array>> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'text/event-stream',
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}/comparisons/claude-take`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ tool_ids: toolIds }),
  });

  if (!res.ok) throw new Error(`Failed to stream: ${res.status}`);
  return res.body!;
}

// Activity
export async function logActivity(data: {
  type: string;
  tool_id?: string;
  metadata?: Record<string, unknown>;
}): Promise<ActivityEvent> {
  return apiFetch<ActivityEvent>('/activity', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function getActivity(): Promise<{ events: ActivityEvent[] }> {
  return apiFetch<{ events: ActivityEvent[] }>('/me/activity');
}

export type { SearchParams, RecommendResponse, Tool, Category, Review, UserReview, TrendingQuery };
export type { WorkflowStep } from './types';
