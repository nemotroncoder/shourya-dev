import { motion } from 'framer-motion';
import { ArrowUpRight, Layers } from 'lucide-react';
import type { HeroMode, Project } from '../types/portfolio';
import { ProjectImage } from './ProjectImage';
import { ScrollReveal } from './ScrollReveal';
import { WindowHeader } from './WindowHeader';

interface ProjectsSectionProps {
  projects: Project[];
  heroMode: HeroMode;
  onInspectProject: (project: Project) => void;
}

function projectMatchesMode(project: Project, mode: HeroMode): boolean {
  const haystack = `${project.title} ${project.category} ${project.subtitle}`.toLowerCase();
  const isGame =
    project.category === 'Featured Game' ||
    haystack.includes('game') ||
    haystack.includes('bluff') ||
    haystack.includes('tournament');
  return mode === 'games' ? isGame : !isGame;
}

export function ProjectsSection({
  projects,
  heroMode,
  onInspectProject,
}: ProjectsSectionProps) {
  const sortedProjects = [...projects].sort((a, b) => {
    const aMatch = projectMatchesMode(a, heroMode) ? 1 : 0;
    const bMatch = projectMatchesMode(b, heroMode) ? 1 : 0;
    return bMatch - aMatch;
  });

  const modeLabel = heroMode === 'web' ? 'Focus: Web & Apps' : 'Focus: Games & Tools';

  return (
    <section id="projects" className="scroll-mt-24 py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <ScrollReveal>
          <div className="overflow-clip rounded-2xl border border-stone-200/80 bg-white shadow-[0_14px_40px_-18px_rgba(28,25,23,0.1)]">
            <WindowHeader
              title="Projects — Build & Design"
              rightContent={
                <span className="tabular-nums font-mono text-[11px] font-medium text-[#B45309]">
                  {modeLabel} · {projects.length}
                </span>
              }
            />

            <div className="p-5 sm:p-8 lg:p-10">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-xs font-semibold tracking-[0.16em] text-[#B45309] uppercase">
                    The Work Log
                  </p>
                  <h2 className="text-balance mt-2 text-2xl font-semibold tracking-tight text-[#1C1917] sm:text-3xl">
                    Shipped Products &amp; Projects
                  </h2>
                </div>
                <p className="tabular-nums text-xs text-[#78716C]">
                  Showing {projects.length} {projects.length === 1 ? 'project' : 'projects'}
                </p>
              </div>

              {sortedProjects.length === 0 ? (
                <div className="mt-8 rounded-xl border border-[#E7E0D6] bg-[#FAF7F2] px-5 py-14 text-center">
                  <Layers className="mx-auto h-6 w-6 text-[#B45309]" aria-hidden="true" />
                  <p className="mt-3 text-sm text-[#57534E]">
                    No projects published yet. Add projects via /admin or src/data/projects.ts.
                  </p>
                </div>
              ) : (
                <div className="mt-8 space-y-6">
                  {sortedProjects.map((project, index) => {
                    const platformList =
                      project.platformLabels && project.platformLabels.length > 0
                        ? project.platformLabels
                        : project.platforms;
                    const isMatch = projectMatchesMode(project, heroMode);

                    return (
                      <motion.article
                        key={project.id}
                        layout
                        initial={{ opacity: 0, y: 24 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        whileHover={{ y: -4, scale: 1.01 }}
                        transition={{
                          type: 'spring',
                          stiffness: 280,
                          damping: 26,
                          delay: Math.min(index * 0.06, 0.24),
                        }}
                        className={`grid gap-4 overflow-x-clip rounded-xl border bg-[#FAF7F2]/50 p-4 transition-shadow duration-200 hover:shadow-md sm:p-5 lg:grid-cols-2 lg:items-start lg:gap-6 lg:p-6 ${
                          isMatch
                            ? 'border-[#D97706]/70 bg-white shadow-sm ring-1 ring-[#D97706]/15'
                            : 'border-[#E7E0D6] hover:border-amber-600/40'
                        }`}
                      >
                        {/* Left Top-Aligned Framed Screenshot */}
                        <div className="w-full self-start rounded-xl border border-[#E7E0D6] bg-[#F5F0E8] p-1.5 shadow-sm lg:sticky lg:top-24 sm:p-2">
                          <button
                            type="button"
                            onClick={() => onInspectProject(project)}
                            className="relative flex aspect-video w-full items-center justify-center overflow-hidden rounded-lg bg-[#FAF7F2] text-left"
                            aria-label={`Open details for ${project.title}`}
                          >
                            <ProjectImage
                              src={project.images[0] || ''}
                              alt={`${project.title} — ${project.subtitle}`}
                              title={project.title}
                              className="h-full w-full object-contain transition-transform duration-300 hover:scale-[1.02]"
                            />
                            {project.images.length > 1 && (
                              <span className="tabular-nums absolute right-2.5 bottom-2.5 rounded-md bg-[#1C1917]/80 px-2.5 py-1 text-xs font-medium text-white">
                                +{project.images.length - 1} more
                              </span>
                            )}
                          </button>
                        </div>

                        {/* Right Details */}
                        <div className="flex min-w-0 flex-col justify-between">
                          <div>
                            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold tracking-[0.1em] text-[#B45309] uppercase">
                              <span className="tabular-nums text-[#78716C]">
                                {String(index + 1).padStart(2, '0')}
                              </span>
                              <span aria-hidden="true" className="text-stone-300">
                                ·
                              </span>
                              <span>{project.category}</span>
                              <span aria-hidden="true" className="text-stone-300">
                                ·
                              </span>
                              <span>{project.status}</span>
                              {isMatch && (
                                <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[10px] font-semibold tracking-wider text-[#92400E]">
                                  Highlighted
                                </span>
                              )}
                            </div>

                            <h3 className="mt-2.5 text-xl font-semibold tracking-tight text-[#1C1917] sm:text-2xl">
                              {project.title}
                            </h3>
                            <p className="mt-1 text-sm text-[#57534E]">{project.subtitle}</p>

                            <p className="mt-3.5 line-clamp-5 text-sm leading-relaxed text-[#57534E]">
                              {project.description}
                            </p>

                            <dl className="mt-5 space-y-2 border-t border-[#E7E0D6] pt-4 text-xs sm:text-sm">
                              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                                <dt className="min-w-[68px] text-[#78716C]">Stack</dt>
                                <dd className="flex min-w-0 flex-wrap gap-1.5">
                                  {project.techStack.map((tech) => (
                                    <motion.span
                                      key={tech}
                                      whileHover={{ y: -2, scale: 1.04 }}
                                      className="rounded-md border border-[#E7E0D6] bg-white px-2 py-0.5 text-xs font-medium text-[#1C1917]"
                                    >
                                      {tech}
                                    </motion.span>
                                  ))}
                                </dd>
                              </div>
                              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                                <dt className="min-w-[68px] text-[#78716C]">Platforms</dt>
                                <dd className="min-w-0 break-words text-[#1C1917]">
                                  {platformList.join(' · ')}
                                </dd>
                              </div>
                            </dl>

                            {project.quote && (
                              <blockquote className="mt-5 rounded-lg border border-[#E7E0D6] bg-[#FAF7F2] px-4 py-3 text-sm text-[#1C1917]">
                                <p>&ldquo;{project.quote}&rdquo;</p>
                                {project.quoteAuthor && (
                                  <footer className="mt-1 text-xs font-medium text-[#B45309]">
                                    — {project.quoteAuthor}
                                  </footer>
                                )}
                              </blockquote>
                            )}
                          </div>

                          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
                            <motion.a
                              href={project.liveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              whileHover={{ y: -2, scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg bg-[#D97706] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors duration-150 hover:bg-[#B45309]"
                            >
                              {project.primaryCtaLabel || 'Visit Live'}
                              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                            </motion.a>

                            <motion.button
                              type="button"
                              whileHover={{ y: -2, scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                              onClick={() => onInspectProject(project)}
                              className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#E7E0D6] bg-white px-5 py-2.5 text-sm font-medium text-[#1C1917] transition-colors duration-150 hover:border-amber-600/40 hover:bg-[#FAF7F2]"
                            >
                              {project.secondaryCtaLabel || 'Details'}
                            </motion.button>
                          </div>
                        </div>
                      </motion.article>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
