import { motion } from 'framer-motion';
import { Download, ExternalLink, Github, Linkedin, Mail, Phone } from 'lucide-react';
import { ScrollReveal } from './ScrollReveal';
import { WindowHeader } from './WindowHeader';

interface ResumeSectionProps {
  resumeUrl: string;
}

const SELECTED_PROJECTS = [
  {
    name: 'Bloop — Real-Time Chat, Voice & Video App',
    platforms: 'Web · Android (.apk) · Windows (.exe)',
    stack: 'React, TypeScript, Tailwind CSS, Supabase, LiveKit',
    bullets: [
      'Built and deployed a cross-platform real-time communication app supporting instant messaging along with voice and video rooms powered by LiveKit.',
      'Integrated Supabase for backend database management, user authentication, and live message synchronization across devices.',
      'Packaged and shipped usable builds for Web, Android, and Windows desktop environments.',
    ],
  },
  {
    name: 'BluffBox — Multiplayer Party Bluffing Game',
    platforms: 'Web · Android (.apk)',
    stack: 'React, TypeScript, Tailwind CSS, Real-Time Multiplayer Logic',
    bullets: [
      'Designed and developed an interactive multiplayer bluffing party game optimized for smooth, responsive gameplay on both desktop browsers and mobile devices.',
      'Engineered real-time game state management and clean UI feedback for player turns, rounds, and scoring.',
      'Shipped live web deployment alongside an installable Android APK build.',
    ],
  },
];

const SKILL_GROUPS = [
  {
    category: 'Frontend & UI',
    items: 'React, TypeScript, Tailwind CSS, Responsive Web Design, Vite',
  },
  {
    category: 'Backend & Real-Time',
    items: 'Supabase (Auth, PostgreSQL Database, Storage), LiveKit (Voice & Video Rooms), Node.js',
  },
  {
    category: 'Deployment & Workflow',
    items: 'Netlify, Vercel, Cloudinary, Git & GitHub, Cross-Platform Packaging (Web, Android APK, Windows EXE)',
  },
];

const EDUCATION_ROWS = [
  {
    qualification: 'B.Tech, Information Technology',
    institution: 'USICT, GGSIPU (Delhi)',
    detail: '2025 – 2029 (Pursuing)',
  },
  {
    qualification: 'Class XII (Senior Secondary)',
    institution: 'Maxfort School',
    detail: '75%',
  },
  {
    qualification: 'Class X (Secondary)',
    institution: 'Maxfort School',
    detail: '87%',
  },
];

export function ResumeSection({ resumeUrl }: ResumeSectionProps) {
  const safeHref = resumeUrl || '/resume.pdf';
  const isLocalPdf = safeHref.startsWith('/');

  return (
    <section
      id="resume"
      className="scroll-mt-24 border-t border-[#E7E0D6] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <ScrollReveal>
          <div className="overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-[0_14px_40px_-18px_rgba(28,25,23,0.1)]">
            <WindowHeader
              title="Export — resume.pdf"
              rightContent={
                <motion.a
                  href={safeHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ y: -1, scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  {...(isLocalPdf ? { download: 'Shourya-Mishra-Resume.pdf' } : {})}
                  className="inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-lg bg-[#D97706] px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#B45309] sm:min-h-[38px] sm:px-4"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Download PDF</span>
                </motion.a>
              }
            />

            <div className="p-5 sm:p-8 lg:p-10">
              {/* Top Resume Identity Row */}
              <div className="flex flex-col gap-5 border-b border-[#E7E0D6] pb-7 sm:flex-row sm:items-end sm:justify-between">
                <div className="min-w-0">
                  <p className="font-mono text-[11px] font-semibold tracking-[0.16em] text-[#B45309] uppercase">
                    • Resume
                  </p>
                  <h2 className="mt-1.5 text-3xl font-bold tracking-tight text-[#1C1917] sm:text-4xl">
                    Shourya Mishra
                  </h2>
                  <p className="mt-1 text-sm font-medium text-[#57534E]">
                    Full-Stack Developer &amp; App Builder · B.Tech IT Student · Delhi, India
                  </p>
                </div>

                <motion.a
                  href={safeHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ y: -2, scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  {...(isLocalPdf ? { download: 'Shourya-Mishra-Resume.pdf' } : {})}
                  className="inline-flex min-h-[44px] w-full shrink-0 items-center justify-center gap-2 rounded-lg border border-[#E7E0D6] bg-[#FAF7F2] px-5 py-2.5 text-sm font-medium text-[#1C1917] transition-colors hover:border-amber-600/40 hover:bg-[#F3EDE4] sm:w-auto"
                >
                  <Download className="h-4 w-4 text-[#B45309]" aria-hidden="true" />
                  Download Resume PDF
                </motion.a>
              </div>

              {/* Contact Links Strip */}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5 border-b border-[#E7E0D6] py-4 text-xs text-[#57534E] sm:text-sm">
                <a
                  href="mailto:shourya.mishra2020@gmail.com"
                  className="inline-flex items-center gap-1.5 break-all text-[#1C1917] transition-colors hover:text-[#B45309]"
                >
                  <Mail className="h-3.5 w-3.5 shrink-0 text-[#B45309]" aria-hidden="true" />
                  shourya.mishra2020@gmail.com
                </a>
                <a
                  href="tel:+918860646116"
                  className="inline-flex items-center gap-1.5 tabular-nums text-[#1C1917] transition-colors hover:text-[#B45309]"
                >
                  <Phone className="h-3.5 w-3.5 shrink-0 text-[#B45309]" aria-hidden="true" />
                  +91 8860646116
                </a>
                <a
                  href="https://github.com/nemotroncoder"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#1C1917] transition-colors hover:text-[#B45309]"
                >
                  <Github className="h-3.5 w-3.5 shrink-0 text-[#B45309]" aria-hidden="true" />
                  GitHub
                  <ExternalLink className="h-3 w-3 text-[#78716C]" aria-hidden="true" />
                </a>
                <a
                  href="https://linkedin.com/in/shourya-mishra-432636340"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#1C1917] transition-colors hover:text-[#B45309]"
                >
                  <Linkedin className="h-3.5 w-3.5 shrink-0 text-[#B45309]" aria-hidden="true" />
                  LinkedIn
                  <ExternalLink className="h-3 w-3 text-[#78716C]" aria-hidden="true" />
                </a>
                <span className="text-[#57534E]">
                  Instagram: <strong className="font-medium text-[#1C1917]">@sh0uryaw</strong>
                </span>
                <span className="text-[#57534E]">
                  Discord: <strong className="font-medium text-[#1C1917]">m10shourya</strong>
                </span>
              </div>

              {/* Structured Left-Label / Right-Content Document Rows */}
              <div className="divide-y divide-[#E7E0D6]">
                {/* Summary */}
                <div className="grid grid-cols-1 gap-3 py-6 md:grid-cols-12 md:gap-6">
                  <p className="font-mono text-[11px] font-semibold tracking-[0.16em] text-[#B45309] uppercase md:col-span-3 md:pt-1">
                    Summary
                  </p>
                  <p className="text-sm leading-relaxed text-[#57534E] sm:text-[15px] md:col-span-9">
                    Independent Full-Stack Developer and 2nd-year B.Tech Information Technology
                    student at USICT, GGSIPU. Focused on taking ideas from concept to shipped, live
                    software across Web, Android, and Windows. Experienced with React, TypeScript,
                    Tailwind CSS, Supabase, and LiveKit to build real-time communication apps,
                    multiplayer games, and clean responsive web platforms.
                  </p>
                </div>

                {/* Selected Projects */}
                <div className="grid grid-cols-1 gap-4 py-6 md:grid-cols-12 md:gap-6">
                  <p className="font-mono text-[11px] font-semibold tracking-[0.16em] text-[#B45309] uppercase md:col-span-3 md:pt-1">
                    Selected Projects
                  </p>
                  <div className="space-y-4 md:col-span-9">
                    {SELECTED_PROJECTS.map((project) => (
                      <article
                        key={project.name}
                        className="rounded-xl border border-[#E7E0D6] bg-[#FAF7F2]/80 p-4 sm:p-5"
                      >
                        <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                          <h3 className="text-sm font-semibold text-[#1C1917] sm:text-base">
                            {project.name}
                          </h3>
                          <span className="shrink-0 font-mono text-[11px] font-medium text-[#B45309]">
                            {project.platforms}
                          </span>
                        </div>
                        <p className="mt-1 text-xs font-medium text-[#78716C]">
                          Stack: {project.stack}
                        </p>
                        <ul className="mt-3 list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-[#57534E] sm:text-sm">
                          {project.bullets.map((bullet) => (
                            <li key={bullet}>{bullet}</li>
                          ))}
                        </ul>
                      </article>
                    ))}
                  </div>
                </div>

                {/* Technical Skills */}
                <div className="grid grid-cols-1 gap-4 py-6 md:grid-cols-12 md:gap-6">
                  <p className="font-mono text-[11px] font-semibold tracking-[0.16em] text-[#B45309] uppercase md:col-span-3 md:pt-1">
                    Technical Skills
                  </p>
                  <div className="overflow-hidden rounded-xl border border-[#E7E0D6] md:col-span-9">
                    <div className="divide-y divide-[#E7E0D6]">
                      {SKILL_GROUPS.map((group) => (
                        <div
                          key={group.category}
                          className="grid grid-cols-1 gap-1 bg-[#FAF7F2]/60 px-4 py-3 text-xs sm:grid-cols-12 sm:gap-4 sm:text-sm"
                        >
                          <span className="font-semibold text-[#1C1917] sm:col-span-4">
                            {group.category}
                          </span>
                          <span className="text-[#57534E] sm:col-span-8">{group.items}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Education */}
                <div className="grid grid-cols-1 gap-4 py-6 md:grid-cols-12 md:gap-6">
                  <p className="font-mono text-[11px] font-semibold tracking-[0.16em] text-[#B45309] uppercase md:col-span-3 md:pt-1">
                    Education
                  </p>
                  <div className="overflow-hidden rounded-xl border border-[#E7E0D6] md:col-span-9">
                    <div className="divide-y divide-[#E7E0D6]">
                      {EDUCATION_ROWS.map((row) => (
                        <div
                          key={row.qualification}
                          className="grid grid-cols-1 gap-1 bg-[#FAF7F2]/60 px-4 py-3 text-xs sm:grid-cols-12 sm:items-center sm:gap-4 sm:text-sm"
                        >
                          <span className="font-semibold text-[#1C1917] sm:col-span-5">
                            {row.qualification}
                          </span>
                          <span className="text-[#57534E] sm:col-span-4">{row.institution}</span>
                          <span className="tabular-nums font-medium text-[#B45309] sm:col-span-3 sm:text-right">
                            {row.detail}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Availability */}
                <div className="grid grid-cols-1 gap-3 pt-6 md:grid-cols-12 md:gap-6">
                  <p className="font-mono text-[11px] font-semibold tracking-[0.16em] text-[#B45309] uppercase md:col-span-3 md:pt-0.5">
                    Availability
                  </p>
                  <p className="text-xs leading-relaxed text-[#57534E] sm:text-sm md:col-span-9">
                    <strong className="font-semibold text-[#1C1917]">
                      Open for Freelance Projects (2026):
                    </strong>{' '}
                    Custom responsive web applications, real-time dashboards, tournament &amp; scrim
                    management apps, and cross-platform MVP builds.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
