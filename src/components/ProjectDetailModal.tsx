import { useEffect, useState } from 'react';
import { ArrowUpRight, Check, ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { Project } from '../types/portfolio';
import { ProjectImage } from './ProjectImage';

interface ProjectDetailModalProps {
  project: Project | null;
  onClose: () => void;
  onStartSimilar: () => void;
}

export function ProjectDetailModal({
  project,
  onClose,
  onStartSimilar,
}: ProjectDetailModalProps) {
  const [imageIndex, setImageIndex] = useState(0);

  useEffect(() => {
    setImageIndex(0);
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  const images = project.images.length > 0 ? project.images : [''];
  const currentImage = images[imageIndex] ?? images[0];
  const platformList =
    project.platformLabels && project.platformLabels.length > 0
      ? project.platformLabels
      : project.platforms;

  const handlePrev = () => {
    setImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const handleNext = () => {
    setImageIndex((prev) => (prev + 1) % images.length);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/50 p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90dvh] w-full max-w-4xl overflow-y-auto rounded-xl border border-[#E7E0D6] bg-white shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-[#E7E0D6] bg-white px-5 py-4 sm:px-7">
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-[0.16em] text-[#B45309] uppercase">
              {project.category} · {project.status} · {project.year}
            </p>
            <h2
              id="project-modal-title"
              className="truncate text-xl font-semibold text-[#1C1917] sm:text-2xl"
            >
              {project.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#E7E0D6] bg-[#FAF7F2] text-[#1C1917] transition-colors hover:border-amber-600/40"
            aria-label="Close project details"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5 sm:p-7">
          {/* Gallery Viewer */}
          <div className="relative overflow-hidden rounded-xl border border-[#E7E0D6] bg-[#F5F0E8]">
            <div className="flex aspect-video w-full items-center justify-center bg-[#F5F0E8] p-2 sm:p-3">
              <ProjectImage
                src={currentImage}
                alt={`${project.title} screenshot ${imageIndex + 1}`}
                title={project.title}
                className="h-full w-full object-contain"
              />
            </div>

            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={handlePrev}
                  className="absolute top-1/2 left-3 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-lg border border-[#E7E0D6] bg-white/95 text-[#1C1917] shadow-sm transition-colors hover:border-amber-600/50"
                  aria-label="Previous screenshot"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  className="absolute top-1/2 right-3 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-lg border border-[#E7E0D6] bg-white/95 text-[#1C1917] shadow-sm transition-colors hover:border-amber-600/50"
                  aria-label="Next screenshot"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}
          </div>

          {images.length > 1 && (
            <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
              {images.map((img, i) => (
                <button
                  key={`${img}-${i}`}
                  type="button"
                  onClick={() => setImageIndex(i)}
                  className={`relative h-16 w-24 shrink-0 overflow-hidden rounded-lg border transition-all ${
                    i === imageIndex
                      ? 'border-[#D97706] ring-1 ring-[#D97706]/50'
                      : 'border-[#E7E0D6] opacity-70 hover:opacity-100'
                  }`}
                >
                  <ProjectImage
                    src={img}
                    alt={`Thumbnail ${i + 1}`}
                    compact
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}

          {/* Narrative & Metadata */}
          <div className="mt-7 grid gap-8 md:grid-cols-12">
            <div className="md:col-span-7">
              <p className="text-base font-semibold text-[#1C1917]">{project.subtitle}</p>
              <p className="mt-3 text-sm leading-relaxed text-[#57534E] sm:text-[15px]">
                {project.description}
              </p>

              {project.highlights.length > 0 && (
                <div className="mt-6">
                  <h3 className="text-xs font-semibold tracking-[0.16em] text-[#78716C] uppercase">
                    Key Highlights
                  </h3>
                  <ul className="mt-3 space-y-2.5">
                    {project.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-sm text-[#1C1917]">
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="space-y-5 md:col-span-5">
              <div className="rounded-xl border border-[#E7E0D6] bg-[#FAF7F2] p-5">
                <dl className="space-y-4 text-sm">
                  <div>
                    <dt className="text-xs font-semibold tracking-[0.14em] text-[#78716C] uppercase">
                      Client / Owner
                    </dt>
                    <dd className="mt-1 font-medium text-[#1C1917]">{project.client}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold tracking-[0.14em] text-[#78716C] uppercase">
                      Platforms
                    </dt>
                    <dd className="mt-1 text-[#1C1917]">{platformList.join(' · ')}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold tracking-[0.14em] text-[#78716C] uppercase">
                      Tech Stack
                    </dt>
                    <dd className="mt-1 text-[#1C1917]">{project.techStack.join(' · ')}</dd>
                  </div>
                </dl>

                {project.quote && (
                  <blockquote className="mt-5 border-t border-[#E7E0D6] pt-4 text-sm text-[#1C1917]">
                    <p>&ldquo;{project.quote}&rdquo;</p>
                    {project.quoteAuthor && (
                      <footer className="mt-1.5 text-xs font-medium text-[#B45309]">
                        — {project.quoteAuthor}
                      </footer>
                    )}
                  </blockquote>
                )}
              </div>

              <div className="flex flex-col gap-2.5">
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-[#D97706] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#B45309]"
                >
                  {project.primaryCtaLabel || 'Visit Live Website'}
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onStartSimilar();
                  }}
                  className="inline-flex min-h-[46px] w-full items-center justify-center rounded-lg border border-[#E7E0D6] bg-white px-5 py-2.5 text-sm font-medium text-[#1C1917] transition-colors hover:border-amber-600/40 hover:bg-[#FAF7F2]"
                >
                  Build Something Similar
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
