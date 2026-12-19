import { DEFAULT_PROJECTS } from '../data/projects';
import type {
  PlatformType,
  Project,
  ProjectBrief,
  ProjectCategory,
  ProjectStatus,
  Review,
} from '../types/portfolio';
import {
  PORTFOLIO_IMAGES_BUCKET,
  formatSupabaseError,
  requireSupabase,
  supabase,
} from './supabase';

/**
 * Supabase-backed data layer for projects, reviews, and Storage image/PDF uploads.
 * No silent localStorage fallback is used for projects or reviews so / and /admin
 * always reflect live shared database state for all visitors.
 */

const STORAGE_KEYS = {
  briefs: 'shourya_portfolio_briefs_v2',
  adminAuth: 'shourya_portfolio_admin_session_v1',
  resumeUrl: 'shourya_portfolio_resume_url_v1',
} as const;

const DATA_UPDATED_EVENT = 'shourya-portfolio-data-updated';

function emitDataUpdate() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(DATA_UPDATED_EVENT));
  }
}

export function subscribeToDataUpdates(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = () => callback();
  window.addEventListener(DATA_UPDATED_EVENT, handler);
  return () => {
    window.removeEventListener(DATA_UPDATED_EVENT, handler);
  };
}

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function sanitizeHttpUrl(url: string, fallback = '#'): string {
  const trimmed = url.trim();
  if (!trimmed || trimmed === '#') return fallback;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return fallback;
  } catch {
    return fallback;
  }
}

function sanitizeImageUrls(urls: unknown): string[] {
  if (!Array.isArray(urls)) return [];
  return urls
    .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
    .map((item) => item.trim())
    .filter((item) => {
      if (item.startsWith('data:image/')) return true;
      try {
        const parsed = new URL(item);
        return parsed.protocol === 'http:' || parsed.protocol === 'https:';
      } catch {
        return false;
      }
    });
}

// --- Supabase Row Mappers ---

interface ProjectRow {
  id: string;
  title: string;
  client?: string | null;
  subtitle?: string | null;
  category?: string | null;
  status?: string | null;
  description?: string | null;
  highlights?: string[] | null;
  live_url?: string | null;
  primary_cta_label?: string | null;
  secondary_cta_label?: string | null;
  image_urls?: string[] | null;
  tech_stack?: string[] | null;
  platforms?: string[] | null;
  platform_labels?: string[] | null;
  quote?: string | null;
  quote_author?: string | null;
  year?: string | null;
  featured?: boolean | null;
  created_at?: string | null;
}

interface ReviewRow {
  id: string;
  author_name: string;
  author_role?: string | null;
  business_name: string;
  project_built?: string | null;
  rating?: number | null;
  comment: string;
  verified?: boolean | null;
  status?: string | null;
  created_at?: string | null;
}

function rowToProject(row: ProjectRow): Project {
  const validCategories: ProjectCategory[] = [
    'Client Work',
    'Featured Product',
    'Featured Game',
  ];
  const validStatuses: ProjectStatus[] = ['Completed', 'Live', 'Ongoing'];
  const validPlatforms: PlatformType[] = ['Web', 'Android', 'Windows', 'Responsive'];

  const category = validCategories.includes(row.category as ProjectCategory)
    ? (row.category as ProjectCategory)
    : 'Featured Product';
  const status = validStatuses.includes(row.status as ProjectStatus)
    ? (row.status as ProjectStatus)
    : 'Live';
  const platforms: PlatformType[] = Array.isArray(row.platforms)
    ? row.platforms.filter((p): p is PlatformType =>
        validPlatforms.includes(p as PlatformType)
      )
    : ['Web'];

  const secondary =
    row.secondary_cta_label === 'Case Study' ||
    row.secondary_cta_label === 'Gallery' ||
    row.secondary_cta_label === 'Details'
      ? row.secondary_cta_label
      : 'Details';

  return {
    id: String(row.id),
    title: row.title || 'Untitled Project',
    client: row.client || row.title || 'Personal Project',
    subtitle: row.subtitle || '',
    category,
    status,
    description: row.description || '',
    highlights: Array.isArray(row.highlights) ? row.highlights : [],
    liveUrl: sanitizeHttpUrl(row.live_url || '#', '#'),
    primaryCtaLabel: row.primary_cta_label || 'Visit Live Website',
    secondaryCtaLabel: secondary,
    images: sanitizeImageUrls(row.image_urls),
    techStack: Array.isArray(row.tech_stack) ? row.tech_stack : [],
    platforms: platforms.length > 0 ? platforms : ['Web'],
    platformLabels:
      Array.isArray(row.platform_labels) && row.platform_labels.length > 0
        ? row.platform_labels
        : platforms.length > 0
        ? platforms
        : ['Web'],
    quote: row.quote || undefined,
    quoteAuthor: row.quote_author || undefined,
    year: row.year || '2026',
    featured: Boolean(row.featured ?? true),
  };
}

function projectToRow(project: Project): ProjectRow {
  return {
    id: project.id,
    title: project.title,
    client: project.client,
    subtitle: project.subtitle,
    category: project.category,
    status: project.status,
    description: project.description,
    highlights: project.highlights,
    live_url: sanitizeHttpUrl(project.liveUrl, '#'),
    primary_cta_label: project.primaryCtaLabel,
    secondary_cta_label: project.secondaryCtaLabel,
    image_urls: sanitizeImageUrls(project.images),
    tech_stack: project.techStack,
    platforms: project.platforms,
    platform_labels:
      project.platformLabels && project.platformLabels.length > 0
        ? project.platformLabels
        : project.platforms,
    quote: project.quote || null,
    quote_author: project.quoteAuthor || null,
    year: project.year,
    featured: project.featured,
  };
}

function rowToReview(row: ReviewRow): Review {
  const status: Review['status'] =
    row.status === 'approved' || row.status === 'pending' || row.status === 'hidden'
      ? row.status
      : 'pending';

  return {
    id: String(row.id),
    authorName: row.author_name || 'Anonymous',
    authorRole: row.author_role || 'Client',
    businessName: row.business_name || '',
    projectBuilt: row.project_built || 'Custom Application',
    rating: typeof row.rating === 'number' ? Math.min(5, Math.max(1, row.rating)) : 5,
    comment: row.comment || '',
    verified: Boolean(row.verified ?? true),
    status,
    createdAt: row.created_at ? String(row.created_at).slice(0, 10) : new Date().toISOString().slice(0, 10),
  };
}

function reviewToRow(review: Review): ReviewRow {
  return {
    id: review.id,
    author_name: review.authorName,
    author_role: review.authorRole,
    business_name: review.businessName,
    project_built: review.projectBuilt,
    rating: Math.min(5, Math.max(1, review.rating)),
    comment: review.comment,
    verified: review.verified,
    status: review.status,
    created_at: review.createdAt,
  };
}

// --- Supabase Storage Uploads ---

export async function uploadProjectImage(file: Blob, originalName: string): Promise<string> {
  const client = requireSupabase();
  const baseName = originalName
    .toLowerCase()
    .replace(/\.[^/.]+$/, '')
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 48);
  const filePath = `projects/${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${baseName || 'screenshot'}.jpg`;

  const { error: uploadError } = await client.storage
    .from(PORTFOLIO_IMAGES_BUCKET)
    .upload(filePath, file, {
      contentType: file.type || 'image/jpeg',
      cacheControl: '3600',
      upsert: false,
    });

  if (uploadError) {
    const message = formatSupabaseError(
      uploadError,
      `Failed to upload image to bucket "${PORTFOLIO_IMAGES_BUCKET}"`
    );
    console.error('[Supabase Storage]', message, uploadError);
    throw new Error(message);
  }

  const { data } = client.storage.from(PORTFOLIO_IMAGES_BUCKET).getPublicUrl(filePath);
  if (!data?.publicUrl) {
    const message = `Image uploaded to "${PORTFOLIO_IMAGES_BUCKET}", but getPublicUrl() returned an empty URL.`;
    console.error('[Supabase Storage]', message);
    throw new Error(message);
  }

  return data.publicUrl;
}

export async function uploadResumePdf(file: File): Promise<string> {
  const client = requireSupabase();
  const baseName = file.name
    .toLowerCase()
    .replace(/\.pdf$/i, '')
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 48);
  const filePath = `resume/${Date.now()}-${baseName || 'shourya-resume'}.pdf`;

  const { error: uploadError } = await client.storage
    .from(PORTFOLIO_IMAGES_BUCKET)
    .upload(filePath, file, {
      contentType: 'application/pdf',
      cacheControl: '3600',
      upsert: false,
    });

  if (uploadError) {
    const message = formatSupabaseError(
      uploadError,
      `Failed to upload resume PDF to bucket "${PORTFOLIO_IMAGES_BUCKET}"`
    );
    console.error('[Supabase Storage]', message, uploadError);
    throw new Error(message);
  }

  const { data } = client.storage.from(PORTFOLIO_IMAGES_BUCKET).getPublicUrl(filePath);
  if (!data?.publicUrl) {
    throw new Error(
      `Resume uploaded to "${PORTFOLIO_IMAGES_BUCKET}", but getPublicUrl() returned an empty URL.`
    );
  }

  saveResumeUrl(data.publicUrl);
  return data.publicUrl;
}

export function getSavedResumeUrl(): string {
  if (typeof window === 'undefined') return '';
  const raw = window.localStorage.getItem(STORAGE_KEYS.resumeUrl) || '';
  const safe = sanitizeHttpUrl(raw, '');
  return safe;
}

export function saveResumeUrl(url: string): string {
  const cleaned = sanitizeHttpUrl(url, '');
  if (!cleaned) {
    throw new Error('Please enter a valid http:// or https:// PDF URL.');
  }
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(STORAGE_KEYS.resumeUrl, cleaned);
  }
  emitDataUpdate();
  return cleaned;
}

export function clearResumeUrl(): void {
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem(STORAGE_KEYS.resumeUrl);
  }
  emitDataUpdate();
}

export async function fetchResumeUrl(): Promise<string> {
  const localUrl = getSavedResumeUrl();
  if (localUrl) return localUrl;

  if (supabase) {
    try {
      const { data, error } = await supabase.storage
        .from(PORTFOLIO_IMAGES_BUCKET)
        .list('resume', {
          limit: 5,
          sortBy: { column: 'created_at', order: 'desc' },
        });
      if (!error && Array.isArray(data)) {
        const latestPdf = data.find((item) => item.name.toLowerCase().endsWith('.pdf'));
        if (latestPdf) {
          const { data: publicData } = supabase.storage
            .from(PORTFOLIO_IMAGES_BUCKET)
            .getPublicUrl(`resume/${latestPdf.name}`);
          if (publicData?.publicUrl) return publicData.publicUrl;
        }
      }
    } catch {
      // Fallback cleanly to bundled /resume.pdf below.
    }
  }

  return '/resume.pdf';
}

// --- Projects (Supabase `projects` table) ---

export async function fetchProjects(): Promise<Project[]> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('projects')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    const message = formatSupabaseError(error, 'Failed to load projects from Supabase');
    console.error('[Supabase]', message, error);
    throw new Error(message);
  }

  return ((data || []) as ProjectRow[]).map(rowToProject);
}

export async function upsertProject(project: Project): Promise<Project> {
  const client = requireSupabase();
  const payload = projectToRow(project);

  const { data, error } = await client
    .from('projects')
    .upsert(payload, { onConflict: 'id' })
    .select()
    .single();

  if (error) {
    const message = formatSupabaseError(error, 'Failed to save project to Supabase');
    console.error('[Supabase]', message, error);
    throw new Error(message);
  }

  emitDataUpdate();
  return rowToProject(data as ProjectRow);
}

export async function deleteProjectById(id: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from('projects').delete().eq('id', id);

  if (error) {
    const message = formatSupabaseError(error, 'Failed to delete project from Supabase');
    console.error('[Supabase]', message, error);
    throw new Error(message);
  }

  emitDataUpdate();
}

export async function seedDefaultProjects(): Promise<Project[]> {
  const client = requireSupabase();
  const rows = DEFAULT_PROJECTS.map(projectToRow);

  const { data, error } = await client
    .from('projects')
    .upsert(rows, { onConflict: 'id' })
    .select();

  if (error) {
    const message = formatSupabaseError(error, 'Failed to seed default projects to Supabase');
    console.error('[Supabase]', message, error);
    throw new Error(message);
  }

  emitDataUpdate();
  return ((data || []) as ProjectRow[]).map(rowToProject);
}

// --- Reviews (Supabase `reviews` table) ---

export async function fetchReviews(): Promise<Review[]> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('reviews')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    const message = formatSupabaseError(error, 'Failed to load reviews from Supabase');
    console.error('[Supabase]', message, error);
    throw new Error(message);
  }

  return ((data || []) as ReviewRow[]).map(rowToReview);
}

export async function fetchApprovedReviews(): Promise<Review[]> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('reviews')
    .select('*')
    .eq('status', 'approved')
    .order('created_at', { ascending: false });

  if (error) {
    const message = formatSupabaseError(error, 'Failed to load reviews from Supabase');
    console.error('[Supabase]', message, error);
    throw new Error(message);
  }

  return ((data || []) as ReviewRow[]).map(rowToReview);
}

export async function addReview(review: Review): Promise<Review> {
  const client = requireSupabase();
  const payload = reviewToRow(review);

  const { data, error } = await client
    .from('reviews')
    .insert(payload)
    .select()
    .single();

  if (error) {
    const message = formatSupabaseError(error, 'Failed to save review to Supabase');
    console.error('[Supabase]', message, error);
    throw new Error(message);
  }

  emitDataUpdate();
  return rowToReview(data as ReviewRow);
}

export async function updateReviewStatus(id: string, status: Review['status']): Promise<void> {
  const client = requireSupabase();
  const { error } = await client
    .from('reviews')
    .update({ status })
    .eq('id', id);

  if (error) {
    const message = formatSupabaseError(error, 'Failed to update review status in Supabase');
    console.error('[Supabase]', message, error);
    throw new Error(message);
  }

  emitDataUpdate();
}

export async function deleteReviewById(id: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from('reviews').delete().eq('id', id);

  if (error) {
    const message = formatSupabaseError(error, 'Failed to delete review from Supabase');
    console.error('[Supabase]', message, error);
    throw new Error(message);
  }

  emitDataUpdate();
}

// --- Project Briefs (from Start a Project modal) ---

export function getProjectBriefs(): ProjectBrief[] {
  if (typeof window === 'undefined') return [];
  const stored = safeParse<ProjectBrief[]>(window.localStorage.getItem(STORAGE_KEYS.briefs), []);
  return Array.isArray(stored) ? stored : [];
}

export function saveProjectBrief(brief: ProjectBrief): ProjectBrief[] {
  const next = [brief, ...getProjectBriefs()];
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(STORAGE_KEYS.briefs, JSON.stringify(next));
    emitDataUpdate();
  }
  return next;
}

export function toggleBriefRead(id: string): ProjectBrief[] {
  const next = getProjectBriefs().map((b) => (b.id === id ? { ...b, read: !b.read } : b));
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(STORAGE_KEYS.briefs, JSON.stringify(next));
    emitDataUpdate();
  }
  return next;
}

export function deleteBriefById(id: string): ProjectBrief[] {
  const next = getProjectBriefs().filter((b) => b.id !== id);
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(STORAGE_KEYS.briefs, JSON.stringify(next));
    emitDataUpdate();
  }
  return next;
}

// --- Admin Auth Session ---

interface AdminSession {
  username: string;
  loggedInAt: string;
}

export function getAdminCredentials() {
  return {
    username: import.meta.env.VITE_ADMIN_USER || 'shourya_admin',
    password: import.meta.env.VITE_ADMIN_PASS || 'Discover@1',
  };
}

export function isAdminAuthenticated(): boolean {
  if (typeof window === 'undefined') return false;
  const session = safeParse<AdminSession | null>(
    window.localStorage.getItem(STORAGE_KEYS.adminAuth),
    null
  );
  return Boolean(session?.username);
}

export function setAdminAuthenticated(username: string): void {
  if (typeof window === 'undefined') return;
  const session: AdminSession = {
    username,
    loggedInAt: new Date().toISOString(),
  };
  window.localStorage.setItem(STORAGE_KEYS.adminAuth, JSON.stringify(session));
}

export function clearAdminSession(): void {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(STORAGE_KEYS.adminAuth);
}
