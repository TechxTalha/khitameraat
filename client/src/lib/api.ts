import type {
  AiChatRequest,
  AiChatResponse,
  AiPublicConfig,
  ApiErrorPayload,
  LeadRequest,
  LeadSubmissionResponse,
  PagedResponse,
  PartnerBrand,
  ProjectDetail,
  ProjectSummary,
  TeamMember,
  TeamRoleGroup,
  Testimonial,
} from './types';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '');

export class ApiError extends Error {
  status: number;
  fieldErrors?: Record<string, string>;

  constructor(status: number, message: string, fieldErrors?: Record<string, string>) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

export function apiUrl(path: string): string {
  return `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

export function mediaUrl(path: string | null | undefined): string {
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path;
  }
  return apiUrl(path);
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(apiUrl(path), {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...init?.headers,
    },
  });

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    let fieldErrors: Record<string, string> | undefined;
    try {
      const data = (await response.json()) as ApiErrorPayload;
      if (data.message) message = data.message;
      if (data.fieldErrors) fieldErrors = data.fieldErrors;
    } catch {
      // keep default error message
    }
    throw new ApiError(response.status, message, fieldErrors);
  }

  return (await response.json()) as T;
}

export interface ProjectQueryParams {
  category?: string;
  status?: string;
  featured?: boolean;
  q?: string;
  page?: number;
  size?: number;
}

export function fetchProjects(params: ProjectQueryParams = {}, signal?: AbortSignal) {
  const search = new URLSearchParams();
  if (params.category) search.set('category', params.category);
  if (params.status) search.set('status', params.status);
  if (params.featured !== undefined) search.set('featured', String(params.featured));
  if (params.q?.trim()) search.set('q', params.q.trim());
  if (params.page !== undefined) search.set('page', String(params.page));
  if (params.size !== undefined) search.set('size', String(params.size));
  const qs = search.toString();
  return apiFetch<PagedResponse<ProjectSummary>>(`/api/v1/projects${qs ? `?${qs}` : ''}`, { signal });
}

export function fetchProjectBySlug(slug: string, signal?: AbortSignal) {
  return apiFetch<ProjectDetail>(`/api/v1/projects/${encodeURIComponent(slug)}`, { signal });
}

export function fetchTeam(department?: string, signal?: AbortSignal) {
  const qs = department ? `?department=${encodeURIComponent(department)}` : '';
  return apiFetch<TeamMember[]>(`/api/v1/team${qs}`, { signal });
}

export function fetchTeamRoles(signal?: AbortSignal) {
  return apiFetch<TeamRoleGroup[]>('/api/v1/team/roles', { signal });
}

export function fetchTestimonials(featured?: boolean, signal?: AbortSignal) {
  const qs = featured !== undefined ? `?featured=${featured}` : '';
  return apiFetch<Testimonial[]>(`/api/v1/testimonials${qs}`, { signal });
}

export function fetchBrands(signal?: AbortSignal) {
  return apiFetch<PartnerBrand[]>('/api/v1/brands', { signal });
}

export function submitLead(payload: LeadRequest) {
  return apiFetch<LeadSubmissionResponse>('/api/v1/leads', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function fetchAiPublicConfig(signal?: AbortSignal) {
  return apiFetch<AiPublicConfig>('/api/v1/ai/config', { signal });
}

export function sendAiChatMessage(payload: AiChatRequest, signal?: AbortSignal) {
  return apiFetch<AiChatResponse>('/api/v1/ai/chat', {
    method: 'POST',
    body: JSON.stringify(payload),
    signal,
  });
}
