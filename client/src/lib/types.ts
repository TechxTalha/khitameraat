export interface PagedResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}

export interface MediaAsset {
  id: number;
  url: string;
  thumbUrl: string;
  originalFilename: string;
  mimeType: string;
  width: number;
  height: number;
  thumbWidth: number;
  thumbHeight: number;
  sizeBytes: number;
  thumbSizeBytes: number;
  altText: string | null;
  createdAt: string;
  referenceCount?: number | null;
}

export type ProjectCategory = 'RESIDENTIAL' | 'COMMERCIAL' | 'RENOVATION' | 'DESIGN';
export type ProjectStatus = 'COMPLETED' | 'IN_PROGRESS' | 'UPCOMING';

export interface ProjectSummary {
  id: number;
  title: string;
  slug: string;
  category: ProjectCategory;
  status: ProjectStatus;
  location: string;
  areaLabel: string | null;
  completionYear: number | null;
  summary: string;
  coverImage: MediaAsset | null;
  featured: boolean;
  published: boolean;
  displayOrder: number;
  updatedAt: string;
}

export interface ProjectGalleryItem {
  id: number;
  displayOrder: number;
  caption: string | null;
  media: MediaAsset;
}

export interface ProjectDetail extends ProjectSummary {
  description: string | null;
  gallery: ProjectGalleryItem[];
  createdAt: string;
}

export type Department = string;

export interface TeamRoleGroup {
  id: number;
  code: string;
  label: string;
  displayOrder: number;
  locked: boolean;
}

export interface TeamMember {
  id: number;
  name: string;
  roleTitle: string;
  department: Department;
  bio: string | null;
  linkedinUrl: string | null;
  photo: MediaAsset | null;
  displayOrder: number;
  published: boolean;
  updatedAt: string;
}

export interface Testimonial {
  id: number;
  clientName: string;
  projectLabel: string | null;
  rating: number;
  quote: string;
  reviewDate: string | null;
  featured: boolean;
  published: boolean;
  displayOrder: number;
  createdAt: string;
}

export interface LeadRequest {
  name: string;
  email: string;
  phone?: string;
  serviceType?: string;
  location?: string;
  message: string;
  turnstileToken?: string;
}

export interface LeadSubmissionResponse {
  id: number;
  message: string;
}

export interface ApiErrorPayload {
  timestamp?: string;
  status?: number;
  error?: string;
  message?: string;
  fieldErrors?: Record<string, string>;
}

export type UserType = 'SUPER_ADMIN' | 'ADMIN' | 'REGULAR';

export interface AdminUser {
  id: number;
  username: string;
  email: string;
  phone: string | null;
  name: string;
  userType: UserType;
  roles: Array<{
    id: number;
    name: string;
    permissions: Array<{ id: number; name: string; permissionType: string }>;
  }>;
  accesses: Array<{ id: number; name: string }>;
}

export interface AuthResponse {
  token: string;
  tokenType: string;
  expiresIn: number;
  user: AdminUser;
}

export interface ProjectUpsertInput {
  title: string;
  slug?: string;
  category: ProjectCategory;
  status: ProjectStatus;
  location: string;
  areaLabel?: string;
  completionYear?: number;
  summary: string;
  description?: string;
  coverMediaId?: number | null;
  featured: boolean;
  published: boolean;
  displayOrder: number;
  galleryImages?: Array<{ mediaId: number; caption?: string }>;
}

export interface TeamRoleGroupInput {
  label: string;
  displayOrder: number;
}

export interface TeamMemberInput {
  name: string;
  roleTitle: string;
  department: Department;
  bio?: string;
  linkedinUrl?: string | null;
  photoMediaId?: number | null;
  displayOrder: number;
  published: boolean;
}

export interface TestimonialInput {
  clientName: string;
  projectLabel?: string;
  rating: number;
  quote: string;
  reviewDate?: string;
  featured: boolean;
  published: boolean;
  displayOrder: number;
}

export type LeadStatus = 'NEW' | 'CONTACTED' | 'ARCHIVED';

export interface LeadRecord {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  serviceType: string | null;
  location: string | null;
  message: string;
  status: LeadStatus;
  createdAt: string;
  updatedAt: string;
}
