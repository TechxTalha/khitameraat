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

export type LeadChannel = 'CONSULTATION_POPUP' | 'CONTACT_EMAIL';

export interface LeadRequest {
  name: string;
  email?: string;
  phone?: string;
  serviceType?: string;
  location?: string;
  message?: string;
  channel?: LeadChannel;
  chatSessionId?: string;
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

export type LeadStatus = 'NEW' | 'CONTACTED' | 'VERIFIED' | 'ARCHIVED';

export interface LeadRecord {
  id: number;
  name: string;
  email: string | null;
  phone: string | null;
  serviceType: string | null;
  location: string | null;
  message: string | null;
  adminComment: string | null;
  channel: LeadChannel;
  status: LeadStatus;
  createdAt: string;
  updatedAt: string;
}

export interface DailyTrafficPoint {
  isoDate: string;
  dateLabel: string;
  pageViews: number;
  uniqueVisitors: number;
  engagementClicks: number;
  leadsCount: number;
}

export interface RankedMetric {
  label: string;
  secondary: string | null;
  count: number;
  uniqueCount: number;
}

export interface DeviceShare {
  device: string;
  count: number;
  percent: number;
}

export interface TrafficMetrics {
  totalPageViews: number;
  uniqueVisitors: number;
  todayPageViews: number;
  todayUniqueVisitors: number;
  whatsappClicks: number;
  whatsappMenuOpens: number;
  callClicks: number;
  emailClicks: number;
  popupShownCount: number;
  popupSubmittedCount: number;
  popupDismissedCount: number;
  popupConversionRatePercent: number;
  aiChatOpens: number;
  aiChatMessages: number;
  aiChatLeads: number;
}

export interface LeadPipelineSummary {
  totalConsultations: number;
  newConsultations: number;
  contactedConsultations: number;
  verifiedConsultations: number;
  totalEmailInquiries: number;
  newEmailInquiries: number;
}

export interface CmsInventory {
  publishedProjects: number;
  totalProjects: number;
  publishedTeamMembers: number;
  featuredTestimonials: number;
  totalMediaAssets: number;
  unusedMediaAssets: number;
  mediaStorageMb: number;
}

export interface AnalyticsOverview {
  rangeDays: number;
  traffic: TrafficMetrics;
  leads: LeadPipelineSummary;
  inventory: CmsInventory;
  dailySeries: DailyTrafficPoint[];
  deviceBreakdown: DeviceShare[];
  topPages: RankedMetric[];
  topProjects: RankedMetric[];
  topSources: RankedMetric[];
  engagementTargets: RankedMetric[];
  topCities: RankedMetric[];
  topScopes: RankedMetric[];
}

export type AiActionType =
  | 'WHATSAPP_SUPPORT'
  | 'CALLBACK_FORM'
  | 'CALL_SUPPORT'
  | 'NAVIGATE_PAGE';

export interface AiAction {
  type: AiActionType;
  label: string;
  description: string | null;
  target: string | null;
  prefillScope: string | null;
  whatsappMessage: string | null;
}

export interface AiPublicConfig {
  enabled: boolean;
  liveModelConfigured: boolean;
  assistantName: string;
  welcomeMessage: string;
  starterPrompts: string[];
}

export interface AiChatRequest {
  sessionId?: string;
  message: string;
  currentPage?: string;
}

export interface AiChatResponse {
  sessionId: string;
  reply: string;
  intent: string;
  actions: AiAction[];
  suggestedPrompts: string[];
  liveModelUsed: boolean;
}

export interface AiSettings {
  enabled: boolean;
  apiKeyConfigured: boolean;
  defaultModelEnv: string;
  assistantName: string;
  welcomeMessage: string;
  systemInstructions: string;
  trainingData: string;
  starterPrompts: string[];
  modelName: string;
  temperature: number;
  updatedAt: string | null;
}

export interface AiSettingsUpdateInput {
  enabled: boolean;
  assistantName: string;
  welcomeMessage: string;
  systemInstructions: string;
  trainingData: string;
  starterPrompts: string[];
  modelName: string;
  temperature: number;
}

export interface AiSessionSummary {
  id: number;
  sessionUuid: string;
  lastPagePath: string | null;
  summary: string | null;
  lastIntent: string | null;
  messageCount: number;
  leadId: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface AiMessageRecord {
  id: number;
  role: 'USER' | 'ASSISTANT' | string;
  content: string;
  actions: AiAction[];
  suggestedPrompts: string[];
  createdAt: string;
}

export interface AiSessionDetail extends AiSessionSummary {
  messages: AiMessageRecord[];
}

export interface PartnerBrand {
  id: number;
  name: string;
  websiteUrl: string | null;
  logo: MediaAsset | null;
  displayOrder: number;
  published: boolean;
  updatedAt: string;
}

export interface PartnerBrandInput {
  name: string;
  websiteUrl?: string;
  logoMediaId: number;
  displayOrder: number;
  published: boolean;
}
