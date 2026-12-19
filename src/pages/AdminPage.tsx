import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  ExternalLink,
  EyeOff,
  FileText,
  Lock,
  LogOut,
  MailOpen,
  Pencil,
  Plus,
  RotateCcw,
  Star,
  Trash2,
  Upload,
} from 'lucide-react';
import { AddReviewModal } from '../components/admin/AddReviewModal';
import { ProjectFormModal } from '../components/admin/ProjectFormModal';
import { ProjectImage } from '../components/ProjectImage';
import {
  addReview,
  clearAdminSession,
  clearResumeUrl,
  deleteBriefById,
  deleteProjectById,
  deleteReviewById,
  fetchProjects,
  fetchResumeUrl,
  fetchReviews,
  getAdminCredentials,
  getProjectBriefs,
  isAdminAuthenticated,
  saveResumeUrl,
  seedDefaultProjects,
  setAdminAuthenticated,
  subscribeToDataUpdates,
  toggleBriefRead,
  updateReviewStatus,
  uploadResumePdf,
  upsertProject,
} from '../lib/storage';
import { supabaseConfigError } from '../lib/supabase';
import type { Project, ProjectBrief, Review } from '../types/portfolio';

type AdminTab = 'projects' | 'reviews' | 'briefs' | 'resume';

export function AdminPage() {
  const [authed, setAuthed] = useState<boolean>(() => isAdminAuthenticated());
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');

  const [tab, setTab] = useState<AdminTab>('projects');
  const [projects, setProjects] = useState<Project[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [briefs, setBriefs] = useState<ProjectBrief[]>(() => getProjectBriefs());
  const [loading, setLoading] = useState(false);
  const [supabaseError, setSupabaseError] = useState<string | null>(supabaseConfigError);
  const [actionBusy, setActionBusy] = useState(false);

  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [addReviewOpen, setAddReviewOpen] = useState(false);
  const [confirmDeleteProjectId, setConfirmDeleteProjectId] = useState<string | null>(null);

  const [resumeUrl, setResumeUrl] = useState('/resume.pdf');
  const [resumeInput, setResumeInput] = useState('');
  const [resumeMessage, setResumeMessage] = useState<string | null>(null);
  const [resumeError, setResumeError] = useState<string | null>(null);
  const [uploadingResume, setUploadingResume] = useState(false);

  const loadSupabaseData = useCallback(async () => {
    setBriefs(getProjectBriefs());
    void fetchResumeUrl().then((url) => {
      setResumeUrl(url);
      setResumeInput(url === '/resume.pdf' ? '' : url);
    });

    if (supabaseConfigError) {
      setSupabaseError(supabaseConfigError);
      return;
    }

    setLoading(true);
    setSupabaseError(null);
    const errors: string[] = [];

    const [projectsRes, reviewsRes] = await Promise.allSettled([
      fetchProjects(),
      fetchReviews(),
    ]);

    if (projectsRes.status === 'fulfilled') {
      setProjects(projectsRes.value);
    } else {
      errors.push(
        projectsRes.reason instanceof Error
          ? projectsRes.reason.message
          : 'Failed to load projects from Supabase.'
      );
    }

    if (reviewsRes.status === 'fulfilled') {
      setReviews(reviewsRes.value);
    } else {
      errors.push(
        reviewsRes.reason instanceof Error
          ? reviewsRes.reason.message
          : 'Failed to load reviews from Supabase.'
      );
    }

    if (errors.length > 0) {
      setSupabaseError(errors.join(' '));
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!authed) return;
    void loadSupabaseData();
    return subscribeToDataUpdates(() => {
      void loadSupabaseData();
    });
  }, [authed, loadSupabaseData]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const creds = getAdminCredentials();
    if (username.trim() === creds.username && password === creds.password) {
      setAdminAuthenticated(username.trim());
      setAuthed(true);
      setAuthError('');
      setPassword('');
    } else {
      setAuthError('Invalid username or password.');
    }
  };

  const handleLogout = () => {
    clearAdminSession();
    setAuthed(false);
    setUsername('');
    setPassword('');
  };

  const runMutation = async (fn: () => Promise<unknown>) => {
    setActionBusy(true);
    setSupabaseError(null);
    try {
      await fn();
    } catch (err) {
      setSupabaseError(err instanceof Error ? err.message : 'Supabase operation failed.');
      throw err;
    } finally {
      setActionBusy(false);
    }
  };

  if (!authed) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-[#FAF7F2] px-5 py-12 text-[#1C1917]">
        <div className="w-full max-w-md rounded-xl border border-[#E7E0D6] bg-white p-7 shadow-sm sm:p-8">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-amber-200 bg-amber-50 text-[#B45309]">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </div>

          <h1 className="mt-5 text-xl font-semibold tracking-tight text-[#1C1917] sm:text-2xl">
            Shourya.dev • Admin Console
          </h1>
          <p className="mt-1.5 text-sm text-[#57534E]">
            Private workspace for managing shipped work and client reviews.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label htmlFor="admin-user" className="mb-1.5 block text-xs font-medium text-[#57534E]">
                Username
              </label>
              <input
                id="admin-user"
                type="text"
                autoComplete="username"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="min-h-[46px] w-full rounded-lg border border-[#E7E0D6] bg-[#FAF7F2] px-3.5 text-base text-[#1C1917] placeholder-[#78716C]/70 focus:border-[#D97706] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="admin-pass" className="mb-1.5 block text-xs font-medium text-[#57534E]">
                Password
              </label>
              <input
                id="admin-pass"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="min-h-[46px] w-full rounded-lg border border-[#E7E0D6] bg-[#FAF7F2] px-3.5 text-base text-[#1C1917] placeholder-[#78716C]/70 focus:border-[#D97706] focus:bg-white focus:outline-none"
              />
            </div>

            {authError && <p className="text-xs font-medium text-rose-600">{authError}</p>}

            <button
              type="submit"
              className="flex min-h-[46px] w-full items-center justify-center rounded-lg bg-[#D97706] px-5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#B45309]"
            >
              Sign In
            </button>
          </form>

          <div className="mt-6 border-t border-[#E7E0D6] pt-4 text-center">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#57534E] transition-colors hover:text-[#B45309]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back to public portfolio
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const pendingReviewsCount = reviews.filter((r) => r.status === 'pending').length;
  const approvedReviewsCount = reviews.filter((r) => r.status === 'approved').length;
  const unreadBriefsCount = briefs.filter((b) => !b.read).length;

  return (
    <div className="min-h-[100dvh] overflow-x-hidden bg-[#FAF7F2] text-[#1C1917]">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#E7E0D6] bg-[#FAF7F2]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <p className="truncate text-base font-semibold tracking-tight text-[#1C1917] sm:text-lg">
            Shourya<span className="text-[#B45309]">.dev</span> • Admin Console
          </p>

          <div className="flex shrink-0 items-center gap-2.5">
            <Link
              to="/"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#E7E0D6] bg-white px-3.5 text-xs font-medium text-[#1C1917] shadow-sm transition-colors hover:border-amber-600/40"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">View Site</span>
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#E7E0D6] bg-white px-3.5 text-xs font-medium text-[#57534E] shadow-sm transition-colors hover:border-rose-300 hover:text-rose-600"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
        {supabaseError && (
          <div
            role="alert"
            className="mb-6 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs leading-relaxed text-rose-800 sm:text-sm"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-rose-900">Supabase Error</p>
              <p className="mt-0.5 break-words">{supabaseError}</p>
            </div>
          </div>
        )}

        {/* Compact Overview Metrics */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-xl border border-[#E7E0D6] bg-white p-4 shadow-sm sm:p-5">
            <p className="text-xs font-medium text-[#78716C]">Projects Listed</p>
            <p className="tabular-nums mt-1.5 text-2xl font-semibold text-[#1C1917]">
              {projects.length}
            </p>
          </div>
          <div className="rounded-xl border border-[#E7E0D6] bg-white p-4 shadow-sm sm:p-5">
            <p className="text-xs font-medium text-[#78716C]">Approved Reviews</p>
            <p className="tabular-nums mt-1.5 text-2xl font-semibold text-[#1C1917]">
              {approvedReviewsCount}
            </p>
          </div>
          <div className="rounded-xl border border-[#E7E0D6] bg-white p-4 shadow-sm sm:p-5">
            <p className="text-xs font-medium text-[#78716C]">Pending Reviews</p>
            <p className="tabular-nums mt-1.5 text-2xl font-semibold text-[#B45309]">
              {pendingReviewsCount}
            </p>
          </div>
          <div className="rounded-xl border border-[#E7E0D6] bg-white p-4 shadow-sm sm:p-5">
            <p className="text-xs font-medium text-[#78716C]">Unread Briefs</p>
            <p className="tabular-nums mt-1.5 text-2xl font-semibold text-[#B45309]">
              {unreadBriefsCount}
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div
            className="flex max-w-full items-center gap-1 overflow-x-auto rounded-xl border border-[#E7E0D6] bg-white p-1 shadow-sm"
            role="tablist"
          >
            {[
              { id: 'projects', label: 'Projects' },
              { id: 'reviews', label: `Reviews (${pendingReviewsCount})` },
              { id: 'briefs', label: `Briefs (${unreadBriefsCount})` },
              { id: 'resume', label: 'Resume PDF' },
            ].map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTab(item.id as AdminTab)}
                  className={`min-h-[40px] shrink-0 whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors sm:px-4 sm:text-sm ${
                    active
                      ? 'bg-[#D97706] text-white'
                      : 'text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          {tab === 'projects' && (
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={actionBusy}
                onClick={() => {
                  void runMutation(seedDefaultProjects).catch(() => {});
                }}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-[#E7E0D6] bg-white px-4 text-xs font-medium text-[#57534E] shadow-sm hover:border-amber-600/40 hover:text-[#1C1917] disabled:opacity-60"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Seed Defaults
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditingProject(null);
                  setProjectModalOpen(true);
                }}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg bg-[#D97706] px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#B45309]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Add New Project
              </button>
            </div>
          )}

          {tab === 'reviews' && (
            <button
              type="button"
              onClick={() => setAddReviewOpen(true)}
              className="inline-flex min-h-[42px] w-fit items-center gap-1.5 rounded-lg bg-[#D97706] px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#B45309]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add Review Manually
            </button>
          )}
        </div>

        {/* Tab 1: Manage Projects */}
        {tab === 'projects' && (
          <div className="mt-6 overflow-hidden rounded-xl border border-[#E7E0D6] bg-white shadow-sm">
            {loading ? (
              <p className="p-8 text-center text-sm text-[#57534E]">
                Loading projects from Supabase...
              </p>
            ) : projects.length === 0 ? (
              <p className="p-8 text-center text-sm text-[#57534E]">
                No projects found in Supabase. Click &ldquo;Add New Project&rdquo; or &ldquo;Seed Defaults&rdquo; to populate the table.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#E7E0D6] bg-[#FAF7F2] text-xs font-semibold tracking-[0.12em] text-[#78716C] uppercase">
                      <th className="px-5 py-3.5">Project</th>
                      <th className="px-5 py-3.5">Client / Type</th>
                      <th className="px-5 py-3.5">Platforms</th>
                      <th className="px-5 py-3.5">Status</th>
                      <th className="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E7E0D6]">
                    {projects.map((project) => (
                      <tr key={project.id} className="transition-colors hover:bg-[#FAF7F2]/70">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3.5">
                            <div className="h-12 w-16 shrink-0 overflow-hidden rounded-lg border border-[#E7E0D6] bg-[#F5F0E8]">
                              <ProjectImage
                                src={project.images[0] || ''}
                                alt={project.title}
                                compact
                                className="h-full w-full object-cover"
                              />
                            </div>
                            <div className="min-w-0">
                              <p className="truncate font-semibold text-[#1C1917]">{project.title}</p>
                              <p className="truncate text-xs text-[#78716C]">{project.subtitle}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4 text-[#57534E]">
                          <p className="text-sm font-medium text-[#1C1917]">{project.client}</p>
                          <p className="text-xs text-[#78716C]">{project.category}</p>
                        </td>
                        <td className="px-5 py-4 text-xs text-[#57534E]">
                          {project.platforms.join(' · ')}
                        </td>
                        <td className="px-5 py-4 text-xs font-semibold text-[#B45309]">
                          {project.status}
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingProject(project);
                                setProjectModalOpen(true);
                              }}
                              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#E7E0D6] bg-white px-3 text-xs font-medium text-[#1C1917] hover:border-amber-600/40"
                            >
                              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                              Edit
                            </button>

                            {confirmDeleteProjectId === project.id ? (
                              <button
                                type="button"
                                disabled={actionBusy}
                                onClick={() => {
                                  void runMutation(() => deleteProjectById(project.id))
                                    .then(() => setConfirmDeleteProjectId(null))
                                    .catch(() => {});
                                }}
                                className="inline-flex min-h-[38px] items-center rounded-lg bg-rose-600 px-3 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
                              >
                                Confirm
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteProjectId(project.id)}
                                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#E7E0D6] bg-white px-3 text-xs font-medium text-[#57534E] hover:border-rose-300 hover:text-rose-600"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                Delete
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Moderate Reviews */}
        {tab === 'reviews' && (
          <div className="mt-6 space-y-4">
            {loading ? (
              <div className="rounded-xl border border-[#E7E0D6] bg-white p-12 text-center text-sm text-[#57534E] shadow-sm">
                Loading reviews from Supabase...
              </div>
            ) : reviews.length === 0 ? (
              <div className="rounded-xl border border-[#E7E0D6] bg-white p-12 text-center text-sm text-[#57534E] shadow-sm">
                No reviews found in Supabase.
              </div>
            ) : (
              reviews.map((review) => (
                <article
                  key={review.id}
                  className="flex flex-col justify-between gap-5 rounded-xl border border-[#E7E0D6] bg-white p-5 shadow-sm sm:flex-row sm:items-start sm:p-6"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                      <span
                        className={`font-semibold uppercase tracking-[0.12em] ${
                          review.status === 'approved'
                            ? 'text-emerald-700'
                            : review.status === 'pending'
                            ? 'text-[#B45309]'
                            : 'text-[#78716C]'
                        }`}
                      >
                        {review.status}
                      </span>
                      <span className="text-stone-300">·</span>
                      <span className="inline-flex items-center gap-0.5 text-[#D97706]">
                        {Array.from({ length: review.rating }).map((_, i) => (
                          <Star key={i} className="h-3.5 w-3.5 fill-[#D97706]" aria-hidden="true" />
                        ))}
                      </span>
                      <span className="text-stone-300">·</span>
                      <span className="tabular-nums text-[#78716C]">{review.createdAt}</span>
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-[#1C1917] sm:text-[15px]">
                      &ldquo;{review.comment}&rdquo;
                    </p>

                    <p className="mt-3 text-xs text-[#57534E]">
                      <span className="font-semibold text-[#1C1917]">{review.authorName}</span> (
                      {review.authorRole}) · {review.businessName} ·{' '}
                      <span className="font-medium text-[#B45309]">{review.projectBuilt}</span>
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    {review.status !== 'approved' && (
                      <button
                        type="button"
                        disabled={actionBusy}
                        onClick={() => {
                          void runMutation(() => updateReviewStatus(review.id, 'approved')).catch(() => {});
                        }}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 text-xs font-medium text-emerald-700 hover:bg-emerald-100 disabled:opacity-60"
                      >
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        Approve
                      </button>
                    )}

                    {review.status !== 'hidden' && (
                      <button
                        type="button"
                        disabled={actionBusy}
                        onClick={() => {
                          void runMutation(() => updateReviewStatus(review.id, 'hidden')).catch(() => {});
                        }}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#E7E0D6] bg-white px-3 text-xs font-medium text-[#57534E] hover:border-amber-600/40 hover:text-[#1C1917] disabled:opacity-60"
                      >
                        <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                        Hide
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={actionBusy}
                      onClick={() => {
                        void runMutation(() => deleteReviewById(review.id)).catch(() => {});
                      }}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#E7E0D6] bg-white px-3 text-xs font-medium text-[#57534E] hover:border-rose-300 hover:text-rose-600 disabled:opacity-60"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Delete
                    </button>
                  </div>
                </article>
              ))
            )}
          </div>
        )}

        {/* Tab 3: Project Briefs */}
        {tab === 'briefs' && (
          <div className="mt-6 space-y-4">
            {briefs.length === 0 ? (
              <div className="rounded-xl border border-[#E7E0D6] bg-white p-12 text-center text-sm text-[#57534E] shadow-sm">
                No project briefs submitted yet. Submissions from the &ldquo;Start a Project&rdquo;
                modal will appear here.
              </div>
            ) : (
              briefs.map((brief) => (
                <article
                  key={brief.id}
                  className={`rounded-xl border bg-white p-5 shadow-sm sm:p-6 ${
                    brief.read ? 'border-[#E7E0D6]' : 'border-[#D97706]'
                  }`}
                >
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span
                          className={`font-semibold uppercase tracking-[0.12em] ${
                            brief.read ? 'text-[#78716C]' : 'text-[#B45309]'
                          }`}
                        >
                          {brief.read ? 'Read' : 'New Brief'}
                        </span>
                        <span className="text-stone-300">·</span>
                        <span className="tabular-nums text-[#78716C]">{brief.createdAt}</span>
                        <span className="text-stone-300">·</span>
                        <span className="tabular-nums font-semibold text-[#1C1917]">
                          {brief.budget} ({brief.currency})
                        </span>
                        <span className="text-stone-300">·</span>
                        <span className="text-[#57534E]">{brief.timeline}</span>
                      </div>
                      <h3 className="mt-2 text-lg font-semibold text-[#1C1917]">
                        {brief.name}{' '}
                        <span className="text-sm font-normal text-[#57534E]">
                          — {brief.projectType}
                        </span>
                      </h3>
                      <p className="mt-1 text-xs font-medium text-[#B45309]">
                        {brief.email}
                        {brief.handle ? ` · ${brief.handle}` : ''}
                      </p>
                      {brief.features.length > 0 && (
                        <p className="mt-2 text-xs text-[#78716C]">
                          Features: {brief.features.join(' · ')}
                        </p>
                      )}
                      <p className="mt-3 text-sm leading-relaxed text-[#1C1917]">
                        {brief.brief}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleBriefRead(brief.id)}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#E7E0D6] bg-white px-3 text-xs font-medium text-[#1C1917] hover:border-amber-600/40"
                      >
                        <MailOpen className="h-3.5 w-3.5" aria-hidden="true" />
                        {brief.read ? 'Mark Unread' : 'Mark Read'}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteBriefById(brief.id)}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#E7E0D6] bg-white px-3 text-xs font-medium text-[#57534E] hover:border-rose-300 hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Delete
                      </button>
                    </div>
                  </div>
                </article>
              ))
            )}
          </div>
        )}

        {/* Tab 4: Resume PDF */}
        {tab === 'resume' && (
          <div className="mt-6 rounded-xl border border-[#E7E0D6] bg-white p-5 shadow-sm sm:p-7">
            <div className="flex flex-col gap-3 border-b border-[#E7E0D6] pb-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-amber-200 bg-amber-50 text-[#B45309]">
                  <FileText className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-[#1C1917] sm:text-lg">
                    Resume PDF Link &amp; Upload
                  </h2>
                  <p className="mt-0.5 text-xs text-[#57534E] sm:text-sm">
                    Upload a PDF to Supabase Storage (<code className="font-mono">portfolio-images</code>) or paste a direct PDF / Google Drive link.
                  </p>
                </div>
              </div>

              <a
                href={resumeUrl || '/resume.pdf'}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[42px] w-fit shrink-0 items-center gap-1.5 rounded-lg border border-[#E7E0D6] bg-[#FAF7F2] px-4 text-xs font-medium text-[#1C1917] transition-colors hover:border-amber-600/40"
              >
                Open Active PDF
                <ExternalLink className="h-3.5 w-3.5 text-[#B45309]" aria-hidden="true" />
              </a>
            </div>

            <div className="mt-5 space-y-5">
              {/* Upload PDF to Supabase Storage */}
              <div>
                <p className="mb-2 text-xs font-medium text-[#57534E]">
                  Upload PDF to Supabase Storage (recommended — syncs for all visitors)
                </p>
                <label className="flex min-h-[96px] cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[#D6CFC4] bg-[#FAF7F2] px-4 py-5 text-center transition-colors hover:border-[#D97706] hover:bg-amber-50/40">
                  <Upload className="h-5 w-5 text-[#B45309]" aria-hidden="true" />
                  <span className="text-sm font-medium text-[#1C1917]">
                    {uploadingResume ? 'Uploading PDF...' : 'Choose Resume PDF from Device'}
                  </span>
                  <span className="text-xs text-[#78716C]">Accepts .pdf files</span>
                  <input
                    type="file"
                    accept="application/pdf,.pdf"
                    disabled={uploadingResume}
                    className="sr-only"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      e.target.value = '';
                      if (!file) return;
                      setUploadingResume(true);
                      setResumeError(null);
                      setResumeMessage(null);
                      void uploadResumePdf(file)
                        .then((url) => {
                          setResumeUrl(url);
                          setResumeInput(url);
                          setResumeMessage('Resume PDF uploaded to Supabase Storage and activated.');
                        })
                        .catch((err) => {
                          setResumeError(
                            err instanceof Error ? err.message : 'Failed to upload PDF.'
                          );
                        })
                        .finally(() => setUploadingResume(false));
                    }}
                  />
                </label>
              </div>

              {/* Paste Direct URL / Google Drive Link */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setResumeError(null);
                  setResumeMessage(null);
                  try {
                    const saved = saveResumeUrl(resumeInput);
                    setResumeUrl(saved);
                    setResumeMessage(
                      'Saved custom link in this browser. For all visitors, upload the PDF above or place it at public/resume.pdf.'
                    );
                  } catch (err) {
                    setResumeError(err instanceof Error ? err.message : 'Invalid URL.');
                  }
                }}
                className="space-y-3 border-t border-[#E7E0D6] pt-5"
              >
                <label
                  htmlFor="resume-url-input"
                  className="block text-xs font-medium text-[#57534E]"
                >
                  Or Paste Direct PDF URL / Google Drive Share Link
                </label>
                <div className="flex flex-col gap-2.5 sm:flex-row">
                  <input
                    id="resume-url-input"
                    type="url"
                    value={resumeInput}
                    onChange={(e) => setResumeInput(e.target.value)}
                    placeholder="https://drive.google.com/file/d/... or https://.../resume.pdf"
                    className="min-h-[44px] min-w-0 flex-1 rounded-lg border border-[#E7E0D6] bg-[#FAF7F2] px-3.5 text-base text-[#1C1917] placeholder-[#78716C]/70 focus:border-[#D97706] focus:bg-white focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-lg bg-[#D97706] px-5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#B45309]"
                  >
                    Save Link
                  </button>
                </div>
              </form>

              <div className="flex flex-col gap-2 border-t border-[#E7E0D6] pt-4 text-xs text-[#78716C] sm:flex-row sm:items-center sm:justify-between">
                <p className="min-w-0 break-all">
                  Current target:{' '}
                  <span className="font-mono text-[#1C1917]">{resumeUrl}</span>
                </p>
                <button
                  type="button"
                  onClick={() => {
                    clearResumeUrl();
                    setResumeUrl('/resume.pdf');
                    setResumeInput('');
                    setResumeError(null);
                    setResumeMessage('Reset to fallback /resume.pdf (from public/resume.pdf).');
                  }}
                  className="inline-flex min-h-[40px] w-fit shrink-0 items-center gap-1.5 rounded-lg border border-[#E7E0D6] bg-white px-3 text-xs font-medium text-[#57534E] hover:border-amber-600/40 hover:text-[#1C1917]"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Reset to /resume.pdf
                </button>
              </div>

              {resumeError && (
                <div
                  role="alert"
                  className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
                >
                  {resumeError}
                </div>
              )}

              {resumeMessage && (
                <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
                  {resumeMessage}
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      <ProjectFormModal
        open={projectModalOpen}
        editingProject={editingProject}
        onClose={() => {
          setProjectModalOpen(false);
          setEditingProject(null);
        }}
        onSave={async (project) => {
          await runMutation(() => upsertProject(project));
        }}
      />

      <AddReviewModal
        open={addReviewOpen}
        onClose={() => setAddReviewOpen(false)}
        onSave={async (review) => {
          await runMutation(() => addReview(review));
        }}
      />
    </div>
  );
}
