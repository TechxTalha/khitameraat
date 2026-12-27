import { ApiError, apiUrl } from './api';
import type {
  AdminUser,
  AiSessionDetail,
  AiSessionSummary,
  AiSettings,
  AiSettingsUpdateInput,
  AnalyticsOverview,
  ApiErrorPayload,
  AuthResponse,
  LeadChannel,
  LeadRecord,
  LeadStatus,
  MediaAsset,
  PagedResponse,
  PartnerBrand,
  PartnerBrandInput,
  ProjectDetail,
  ProjectSummary,
  ProjectUpsertInput,
  TeamMember,
  TeamMemberInput,
  TeamRoleGroup,
  TeamRoleGroupInput,
  Testimonial,
  TestimonialInput,
} from './types';

const TOKEN_STORAGE_KEY = 'khitameraat_admin_token';

export function getStoredToken(): string | null {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setStoredToken(token: string): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
}

export function clearStoredToken(): void {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(TOKEN_STORAGE_KEY);
}

async function parseErrorResponse(response: Response): Promise<ApiError> {
  let message = `Request failed (${response.status})`;
  let fieldErrors: Record<string, string> | undefined;
  try {
    const data = (await response.json()) as ApiErrorPayload;
    if (data.message) message = data.message;
    if (data.fieldErrors) fieldErrors = data.fieldErrors;
  } catch {
    // fallback message
  }
  return new ApiError(response.status, message, fieldErrors);
}

async function adminFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const isFormData = init.body instanceof FormData;

  const headers = new Headers(init.headers);
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  if (!isFormData && init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(apiUrl(path), {
    ...init,
    headers,
  });

  if (!response.ok) {
    if (response.status === 401) {
      clearStoredToken();
    }
    throw await parseErrorResponse(response);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

// ===== Auth =====

export async function loginAdmin(username: string, password: string): Promise<AuthResponse> {
  const response = await adminFetch<AuthResponse>('/api/v1/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });
  setStoredToken(response.token);
  return response;
}

export function fetchCurrentAdmin(signal?: AbortSignal) {
  return adminFetch<AdminUser>('/api/v1/auth/me', { signal });
}

export function changeAdminPassword(currentPassword: string, newPassword: string) {
  return adminFetch<{ message: string }>('/api/v1/auth/password', {
    method: 'PUT',
    body: JSON.stringify({ currentPassword, newPassword }),
  });
}

// ===== Media =====

export function listAdminMedia(
  page = 0,
  size = 24,
  signal?: AbortSignal,
  unusedOnly = false
) {
  const qs = unusedOnly ? '&unusedOnly=true' : '';
  return adminFetch<PagedResponse<MediaAsset>>(
    `/api/v1/admin/media?page=${page}&size=${size}${qs}`,
    { signal }
  );
}

export function uploadMediaFile(file: File, altText?: string) {
  const formData = new FormData();
  formData.append('file', file);
  if (altText && altText.trim()) {
    formData.append('altText', altText.trim());
  }
  return adminFetch<MediaAsset>('/api/v1/admin/media', {
    method: 'POST',
    body: formData,
  });
}

export function deleteAdminMedia(id: number) {
  return adminFetch<void>(`/api/v1/admin/media/${id}`, { method: 'DELETE' });
}

// ===== Projects =====

export function listAdminProjects(page = 0, size = 20, signal?: AbortSignal) {
  return adminFetch<PagedResponse<ProjectSummary>>(
    `/api/v1/admin/projects?page=${page}&size=${size}`,
    { signal }
  );
}

export function getAdminProject(id: number, signal?: AbortSignal) {
  return adminFetch<ProjectDetail>(`/api/v1/admin/projects/${id}`, { signal });
}

export function createAdminProject(input: ProjectUpsertInput) {
  return adminFetch<ProjectDetail>('/api/v1/admin/projects', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export function updateAdminProject(id: number, input: ProjectUpsertInput) {
  return adminFetch<ProjectDetail>(`/api/v1/admin/projects/${id}`, {
    method: 'PUT',
    body: JSON.stringify(input),
  });
}

export function toggleProjectPublish(id: number, published: boolean) {
  return adminFetch<ProjectSummary>(`/api/v1/admin/projects/${id}/publish`, {
    method: 'PATCH',
    body: JSON.stringify({ published }),
  });
}

export function reorderProjectGallery(id: number, orderedMediaIds: number[]) {
  return adminFetch<ProjectDetail>(`/api/v1/admin/projects/${id}/images/order`, {
    method: 'PUT',
    body: JSON.stringify({ orderedMediaIds }),
  });
}

export function deleteAdminProject(id: number) {
  return adminFetch<void>(`/api/v1/admin/projects/${id}`, { method: 'DELETE' });
}

// ===== Team =====

export function listAdminTeam(page = 0, size = 30, signal?: AbortSignal) {
  return adminFetch<PagedResponse<TeamMember>>(`/api/v1/admin/team?page=${page}&size=${size}`, {
    signal,
  });
}

export function createAdminTeamMember(input: TeamMemberInput) {
  return adminFetch<TeamMember>('/api/v1/admin/team', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export function updateAdminTeamMember(id: number, input: TeamMemberInput) {
  return adminFetch<TeamMember>(`/api/v1/admin/team/${id}`, {
    method: 'PUT',
    body: JSON.stringify(input),
  });
}

export function deleteAdminTeamMember(id: number) {
  return adminFetch<void>(`/api/v1/admin/team/${id}`, { method: 'DELETE' });
}

export function listAdminTeamRoles(signal?: AbortSignal) {
  return adminFetch<TeamRoleGroup[]>('/api/v1/admin/team/roles', { signal });
}

export function createAdminTeamRole(input: TeamRoleGroupInput) {
  return adminFetch<TeamRoleGroup>('/api/v1/admin/team/roles', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export function updateAdminTeamRole(id: number, input: TeamRoleGroupInput) {
  return adminFetch<TeamRoleGroup>(`/api/v1/admin/team/roles/${id}`, {
    method: 'PUT',
    body: JSON.stringify(input),
  });
}

export function deleteAdminTeamRole(id: number) {
  return adminFetch<void>(`/api/v1/admin/team/roles/${id}`, { method: 'DELETE' });
}

// ===== Testimonials =====

export function listAdminTestimonials(page = 0, size = 30, signal?: AbortSignal) {
  return adminFetch<PagedResponse<Testimonial>>(
    `/api/v1/admin/testimonials?page=${page}&size=${size}`,
    { signal }
  );
}

export function createAdminTestimonial(input: TestimonialInput) {
  return adminFetch<Testimonial>('/api/v1/admin/testimonials', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export function updateAdminTestimonial(id: number, input: TestimonialInput) {
  return adminFetch<Testimonial>(`/api/v1/admin/testimonials/${id}`, {
    method: 'PUT',
    body: JSON.stringify(input),
  });
}

export function deleteAdminTestimonial(id: number) {
  return adminFetch<void>(`/api/v1/admin/testimonials/${id}`, { method: 'DELETE' });
}

// ===== Leads =====

export function listAdminLeads(
  channel?: LeadChannel,
  status?: string,
  page = 0,
  size = 20,
  signal?: AbortSignal
) {
  const params = new URLSearchParams({ page: String(page), size: String(size) });
  if (channel) params.set('channel', channel);
  if (status) params.set('status', status);
  return adminFetch<PagedResponse<LeadRecord>>(`/api/v1/admin/leads?${params.toString()}`, {
    signal,
  });
}

export function updateAdminLeadStatus(id: number, status: LeadStatus, adminComment?: string) {
  return adminFetch<LeadRecord>(`/api/v1/admin/leads/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({
      status,
      ...(adminComment !== undefined ? { adminComment } : {}),
    }),
  });
}

export async function exportVerifiedConsultationsCsv(): Promise<{ blob: Blob; filename: string }> {
  const token = getStoredToken();
  const headers = new Headers();
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(
    apiUrl('/api/v1/admin/leads/export?channel=CONSULTATION_POPUP&status=VERIFIED'),
    { headers }
  );

  if (!response.ok) {
    if (response.status === 401) {
      clearStoredToken();
    }
    throw await parseErrorResponse(response);
  }

  const disposition = response.headers.get('Content-Disposition') ?? '';
  const match = /filename="([^"]+)"/.exec(disposition);
  const filename = match?.[1] ?? 'khitameraat-verified-consultations.csv';
  const blob = await response.blob();
  return { blob, filename };
}

export function deleteAdminLead(id: number) {
  return adminFetch<void>(`/api/v1/admin/leads/${id}`, { method: 'DELETE' });
}

// ===== Analytics Overview =====

export function fetchAdminAnalyticsOverview(days: 7 | 30 | 90 = 30, signal?: AbortSignal) {
  return adminFetch<AnalyticsOverview>(`/api/v1/admin/analytics/overview?days=${days}`, {
    signal,
  });
}

// ===== AI Engineering Assistant & Training =====

export function fetchAdminAiSettings(signal?: AbortSignal) {
  return adminFetch<AiSettings>('/api/v1/admin/ai/settings', { signal });
}

export function updateAdminAiSettings(input: AiSettingsUpdateInput) {
  return adminFetch<AiSettings>('/api/v1/admin/ai/settings', {
    method: 'PUT',
    body: JSON.stringify(input),
  });
}

export function listAdminAiSessions(page = 0, size = 20, signal?: AbortSignal) {
  return adminFetch<PagedResponse<AiSessionSummary>>(
    `/api/v1/admin/ai/sessions?page=${page}&size=${size}`,
    { signal }
  );
}

export function getAdminAiSessionDetail(id: number, signal?: AbortSignal) {
  return adminFetch<AiSessionDetail>(`/api/v1/admin/ai/sessions/${id}`, { signal });
}

// ===== Partner Brands =====

export function listAdminBrands(page = 0, size = 50, signal?: AbortSignal) {
  return adminFetch<PagedResponse<PartnerBrand>>(
    `/api/v1/admin/brands?page=${page}&size=${size}`,
    { signal }
  );
}

export function createAdminBrand(input: PartnerBrandInput) {
  return adminFetch<PartnerBrand>('/api/v1/admin/brands', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export function updateAdminBrand(id: number, input: PartnerBrandInput) {
  return adminFetch<PartnerBrand>(`/api/v1/admin/brands/${id}`, {
    method: 'PUT',
    body: JSON.stringify(input),
  });
}

export function deleteAdminBrand(id: number) {
  return adminFetch<void>(`/api/v1/admin/brands/${id}`, { method: 'DELETE' });
}
