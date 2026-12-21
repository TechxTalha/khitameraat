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

export type Department = 'LEADERSHIP' | 'MANAGEMENT' | 'ENGINEERING' | 'DESIGN';

export interface TeamMember {
  id: number;
  name: string;
  roleTitle: string;
  department: Department;
  bio: string | null;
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
  phone: string;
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
