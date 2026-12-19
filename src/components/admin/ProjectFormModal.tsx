import { useEffect, useState } from 'react';
import { Plus, Upload, X } from 'lucide-react';
import { uploadProjectImage } from '../../lib/storage';
import type {
  PlatformType,
  Project,
  ProjectCategory,
  ProjectStatus,
} from '../../types/portfolio';
import { ProjectImage } from '../ProjectImage';

interface ProjectFormModalProps {
  open: boolean;
  editingProject: Project | null;
  onClose: () => void;
  onSave: (project: Project) => Promise<void>;
}

const ALL_PLATFORMS: PlatformType[] = ['Web', 'Android', 'Windows', 'Responsive'];

const STATUS_OPTIONS: ProjectStatus[] = ['Completed', 'Live', 'Ongoing'];

const CATEGORY_OPTIONS: ProjectCategory[] = [
  'Client Work',
  'Featured Product',
  'Featured Game',
];

const MAX_IMAGE_WIDTH = 1200;
const JPEG_QUALITY = 0.8;

function compressImageToBlob(file: File): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error(`Could not read ${file.name}.`));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error(`Invalid image file: ${file.name}.`));
      img.onload = () => {
        const scale = img.width > MAX_IMAGE_WIDTH ? MAX_IMAGE_WIDTH / img.width : 1;
        const targetWidth = Math.max(1, Math.round(img.width * scale));
        const targetHeight = Math.max(1, Math.round(img.height * scale));

        const canvas = document.createElement('canvas');
        canvas.width = targetWidth;
        canvas.height = targetHeight;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable.'));
          return;
        }

        // Fill warm light base so transparent PNGs stay clean when encoded as JPEG.
        ctx.fillStyle = '#FAF7F2';
        ctx.fillRect(0, 0, targetWidth, targetHeight);
        ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error(`Could not compress ${file.name}.`));
              return;
            }
            resolve(blob);
          },
          'image/jpeg',
          JPEG_QUALITY
        );
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export function ProjectFormModal({
  open,
  editingProject,
  onClose,
  onSave,
}: ProjectFormModalProps) {
  const [title, setTitle] = useState('');
  const [client, setClient] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [category, setCategory] = useState<ProjectCategory>('Client Work');
  const [status, setStatus] = useState<ProjectStatus>('Completed');
  const [description, setDescription] = useState('');
  const [liveUrl, setLiveUrl] = useState('');
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [techInput, setTechInput] = useState('');
  const [platforms, setPlatforms] = useState<PlatformType[]>(['Web']);
  const [quote, setQuote] = useState('');
  const [quoteAuthor, setQuoteAuthor] = useState('');
  const [year, setYear] = useState('2026');
  const [error, setError] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (editingProject) {
      setTitle(editingProject.title);
      setClient(editingProject.client);
      setSubtitle(editingProject.subtitle);
      setCategory(editingProject.category);
      setStatus(editingProject.status);
      setDescription(editingProject.description);
      setLiveUrl(editingProject.liveUrl);
      setImages(editingProject.images);
      setTechInput(editingProject.techStack.join(', '));
      setPlatforms(editingProject.platforms);
      setQuote(editingProject.quote || '');
      setQuoteAuthor(editingProject.quoteAuthor || '');
      setYear(editingProject.year || '2026');
    } else {
      setTitle('');
      setClient('');
      setSubtitle('');
      setCategory('Client Work');
      setStatus('Live');
      setDescription('');
      setLiveUrl('');
      setImages([]);
      setTechInput('React, TypeScript, Supabase, Tailwind');
      setPlatforms(['Web']);
      setQuote('');
      setQuoteAuthor('');
      setYear(String(new Date().getFullYear()));
    }
    setImageUrlInput('');
    setIsUploading(false);
    setIsSaving(false);
    setIsDragging(false);
    setError('');
  }, [open, editingProject]);

  if (!open) return null;

  const processFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList).filter((file) => file.type.startsWith('image/'));
    if (files.length === 0) {
      setError('Please select valid image files (PNG, JPG, WebP, etc.).');
      return;
    }

    setIsUploading(true);
    setError('');
    try {
      const uploadedUrls: string[] = [];
      for (const file of files) {
        const blob = await compressImageToBlob(file);
        const publicUrl = await uploadProjectImage(blob, file.name);
        uploadedUrls.push(publicUrl);
      }
      setImages((prev) => [...prev, ...uploadedUrls]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to upload image to Supabase Storage.'
      );
    } finally {
      setIsUploading(false);
    }
  };

  const handleAddImage = () => {
    const trimmed = imageUrlInput.trim();
    if (!trimmed) return;
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        setError('Image URL must start with http:// or https://');
        return;
      }
      setError('');
      setImages((prev) => [...prev, parsed.toString()]);
      setImageUrlInput('');
    } catch {
      setError('Please enter a valid http(s) image URL.');
    }
  };

  const handleRemoveImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const togglePlatform = (platform: PlatformType) => {
    setPlatforms((prev) =>
      prev.includes(platform) ? prev.filter((p) => p !== platform) : [...prev, platform]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      setError('Project title and description are required.');
      return;
    }

    const techStack = techInput
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);

    const slug = title
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    const finalPlatforms = platforms.length > 0 ? platforms : (['Web'] as PlatformType[]);

    setIsSaving(true);
    setError('');
    try {
      await onSave({
        id: editingProject?.id || `${slug || 'project'}-${Date.now()}`,
        title: title.trim(),
        client: client.trim() || title.trim(),
        subtitle: subtitle.trim() || `${category} Application`,
        category,
        status,
        description: description.trim(),
        highlights: editingProject?.highlights || [
          'Clean responsive layout built for mobile and desktop',
          'Production-ready architecture backed by Supabase',
        ],
        liveUrl: liveUrl.trim() || '#',
        primaryCtaLabel: editingProject?.primaryCtaLabel || 'Visit Live Website',
        secondaryCtaLabel: editingProject?.secondaryCtaLabel || 'Details',
        images,
        techStack: techStack.length > 0 ? techStack : ['React', 'TypeScript'],
        platforms: finalPlatforms,
        platformLabels: finalPlatforms,
        quote: quote.trim() || undefined,
        quoteAuthor: quoteAuthor.trim() || undefined,
        year: year.trim() || '2026',
        featured: editingProject?.featured ?? true,
      });
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to save project to Supabase.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-form-title"
      onClick={onClose}
    >
      <div
        className="max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-xl border border-[#E7E0D6] bg-white p-6 shadow-lg sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#E7E0D6] pb-4">
          <div>
            <p className="text-xs font-semibold tracking-[0.16em] text-[#B45309] uppercase">
              Work Log Manager
            </p>
            <h2 id="project-form-title" className="mt-1 text-xl font-semibold text-[#1C1917]">
              {editingProject ? 'Edit Project' : 'Add New Project'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#E7E0D6] bg-[#FAF7F2] text-[#1C1917] hover:border-amber-600/40"
            aria-label="Close form"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="mt-5 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="pf-title" className="mb-1.5 block text-xs font-medium text-[#57534E]">
                Project Title *
              </label>
              <input
                id="pf-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Project name"
                className="min-h-[44px] w-full rounded-lg border border-[#E7E0D6] bg-[#FAF7F2] px-3.5 text-base text-[#1C1917] placeholder-[#78716C]/70 focus:border-[#D97706] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="pf-client" className="mb-1.5 block text-xs font-medium text-[#57534E]">
                Client / Business Name
              </label>
              <input
                id="pf-client"
                type="text"
                value={client}
                onChange={(e) => setClient(e.target.value)}
                placeholder="Personal or client name"
                className="min-h-[44px] w-full rounded-lg border border-[#E7E0D6] bg-[#FAF7F2] px-3.5 text-base text-[#1C1917] placeholder-[#78716C]/70 focus:border-[#D97706] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="pf-subtitle" className="mb-1.5 block text-xs font-medium text-[#57534E]">
                Subtitle
              </label>
              <input
                id="pf-subtitle"
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="Short one-line summary"
                className="min-h-[44px] w-full rounded-lg border border-[#E7E0D6] bg-[#FAF7F2] px-3.5 text-base text-[#1C1917] placeholder-[#78716C]/70 focus:border-[#D97706] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="pf-url" className="mb-1.5 block text-xs font-medium text-[#57534E]">
                Live Website URL
              </label>
              <input
                id="pf-url"
                type="url"
                value={liveUrl}
                onChange={(e) => setLiveUrl(e.target.value)}
                placeholder="https://example.com"
                className="min-h-[44px] w-full rounded-lg border border-[#E7E0D6] bg-[#FAF7F2] px-3.5 text-base text-[#1C1917] placeholder-[#78716C]/70 focus:border-[#D97706] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="pf-category" className="mb-1.5 block text-xs font-medium text-[#57534E]">
                Category
              </label>
              <select
                id="pf-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as ProjectCategory)}
                className="min-h-[44px] w-full rounded-lg border border-[#E7E0D6] bg-[#FAF7F2] px-3 text-base text-[#1C1917] focus:border-[#D97706] focus:bg-white focus:outline-none"
              >
                {CATEGORY_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="pf-status" className="mb-1.5 block text-xs font-medium text-[#57534E]">
                Status
              </label>
              <select
                id="pf-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as ProjectStatus)}
                className="min-h-[44px] w-full rounded-lg border border-[#E7E0D6] bg-[#FAF7F2] px-3 text-base text-[#1C1917] focus:border-[#D97706] focus:bg-white focus:outline-none"
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="pf-year" className="mb-1.5 block text-xs font-medium text-[#57534E]">
                Year
              </label>
              <input
                id="pf-year"
                type="text"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                placeholder="2026"
                className="tabular-nums min-h-[44px] w-full rounded-lg border border-[#E7E0D6] bg-[#FAF7F2] px-3.5 text-base text-[#1C1917] focus:border-[#D97706] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="pf-desc" className="mb-1.5 block text-xs font-medium text-[#57534E]">
              Description *
            </label>
            <textarea
              id="pf-desc"
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what was built, key workflows, and outcome..."
              className="w-full rounded-lg border border-[#E7E0D6] bg-[#FAF7F2] px-3.5 py-2.5 text-base text-[#1C1917] placeholder-[#78716C]/70 focus:border-[#D97706] focus:bg-white focus:outline-none"
            />
          </div>

          {/* Direct Upload to Supabase Storage `portfolio-images` + Optional Image URLs */}
          <div className="space-y-3">
            <span className="block text-xs font-medium text-[#57534E]">
              Project Screenshots (saved to Supabase Storage bucket <code className="font-mono text-[#B45309]">portfolio-images</code>)
            </span>

            <label
              htmlFor="pf-img-file"
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                void processFiles(e.dataTransfer.files);
              }}
              className={`flex min-h-[104px] cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed px-4 py-5 text-center transition-colors ${
                isDragging
                  ? 'border-[#D97706] bg-amber-50'
                  : 'border-[#D6CCC0] bg-[#FAF7F2] hover:border-[#D97706] hover:bg-[#F5F0E8]'
              }`}
            >
              <input
                id="pf-img-file"
                type="file"
                accept="image/*"
                multiple
                disabled={isUploading}
                className="sr-only"
                onChange={(e) => {
                  void processFiles(e.target.files);
                  e.target.value = '';
                }}
              />
              <Upload className="mb-2 h-5 w-5 text-[#B45309]" aria-hidden="true" />
              <span className="text-sm font-medium text-[#1C1917]">
                {isUploading
                  ? 'Uploading to Supabase Storage...'
                  : 'Upload Images from Device'}
              </span>
              <span className="mt-1 text-xs text-[#78716C]">
                Resized to max 1200px, uploaded to portfolio-images, and saved to projects.image_urls
              </span>
            </label>

            <div>
              <label htmlFor="pf-img-url" className="mb-1.5 block text-xs font-medium text-[#78716C]">
                Or Paste Image URL (optional)
              </label>
              <div className="flex gap-2">
                <input
                  id="pf-img-url"
                  type="text"
                  value={imageUrlInput}
                  onChange={(e) => setImageUrlInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddImage();
                    }
                  }}
                  placeholder="https://res.cloudinary.com/..."
                  className="min-h-[44px] flex-1 rounded-lg border border-[#E7E0D6] bg-[#FAF7F2] px-3.5 text-base text-[#1C1917] placeholder-[#78716C]/70 focus:border-[#D97706] focus:bg-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddImage}
                  className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-lg border border-[#D97706]/40 bg-amber-50 px-4 text-sm font-medium text-[#B45309] hover:bg-amber-100"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Add
                </button>
              </div>
            </div>

            {images.length > 0 && (
              <div className="grid grid-cols-2 gap-3 pt-1 sm:grid-cols-3">
                {images.map((img, i) => (
                  <div
                    key={`${i}-${img.slice(0, 48)}`}
                    className="group relative overflow-hidden rounded-lg border border-[#E7E0D6] bg-[#F5F0E8]"
                  >
                    <div className="aspect-[16/10] w-full">
                      <ProjectImage
                        src={img}
                        alt={`Screenshot ${i + 1}`}
                        compact
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(i)}
                      className="absolute top-1.5 right-1.5 flex h-8 w-8 items-center justify-center rounded-md bg-[#1C1917]/85 text-white transition-colors hover:bg-rose-600"
                      aria-label={`Remove screenshot ${i + 1}`}
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <label htmlFor="pf-tech" className="mb-1.5 block text-xs font-medium text-[#57534E]">
              Tech Stack Tags (comma-separated)
            </label>
            <input
              id="pf-tech"
              type="text"
              value={techInput}
              onChange={(e) => setTechInput(e.target.value)}
              placeholder="React, TypeScript, Supabase, Tailwind"
              className="min-h-[44px] w-full rounded-lg border border-[#E7E0D6] bg-[#FAF7F2] px-3.5 text-base text-[#1C1917] placeholder-[#78716C]/70 focus:border-[#D97706] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <p className="mb-2 text-xs font-medium text-[#57534E]">Platforms</p>
            <div className="flex flex-wrap gap-2">
              {ALL_PLATFORMS.map((platform) => {
                const active = platforms.includes(platform);
                return (
                  <button
                    key={platform}
                    type="button"
                    onClick={() => togglePlatform(platform)}
                    className={`min-h-[40px] rounded-lg border px-4 text-xs font-medium transition-colors ${
                      active
                        ? 'border-[#D97706] bg-amber-50 text-[#B45309]'
                        : 'border-[#E7E0D6] bg-[#FAF7F2] text-[#57534E] hover:border-amber-600/40'
                    }`}
                  >
                    {platform}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="pf-quote" className="mb-1.5 block text-xs font-medium text-[#57534E]">
                Client Quote (optional)
              </label>
              <input
                id="pf-quote"
                type="text"
                value={quote}
                onChange={(e) => setQuote(e.target.value)}
                placeholder="Great experience working together."
                className="min-h-[44px] w-full rounded-lg border border-[#E7E0D6] bg-[#FAF7F2] px-3.5 text-base text-[#1C1917] placeholder-[#78716C]/70 focus:border-[#D97706] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="pf-quote-author" className="mb-1.5 block text-xs font-medium text-[#57534E]">
                Quote Attribution (optional)
              </label>
              <input
                id="pf-quote-author"
                type="text"
                value={quoteAuthor}
                onChange={(e) => setQuoteAuthor(e.target.value)}
                placeholder="Client name"
                className="min-h-[44px] w-full rounded-lg border border-[#E7E0D6] bg-[#FAF7F2] px-3.5 text-base text-[#1C1917] placeholder-[#78716C]/70 focus:border-[#D97706] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
            >
              {error}
            </div>
          )}

          <div className="flex items-center justify-end gap-3 border-t border-[#E7E0D6] pt-5">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] rounded-lg border border-[#E7E0D6] bg-white px-5 text-sm font-medium text-[#1C1917] hover:bg-[#FAF7F2]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isUploading || isSaving}
              className="min-h-[44px] rounded-lg bg-[#D97706] px-6 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#B45309] disabled:opacity-60"
            >
              {isSaving
                ? 'Saving...'
                : editingProject
                ? 'Save Changes'
                : 'Publish Project'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
