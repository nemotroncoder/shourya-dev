import { useState } from 'react';
import { ArrowUp, ArrowUpRight, Check, Copy, Github, Linkedin, Mail } from 'lucide-react';

interface ServicesFooterProps {
  onStartProject: () => void;
}

const SERVICES = [
  {
    index: '01.',
    title: 'Custom Web Apps & Dashboards',
    description:
      'Responsive portals, booking workflows, admin panels, and SaaS tools built with React, TypeScript, and Supabase.',
  },
  {
    index: '02.',
    title: 'Real-Time Chat & Community Apps',
    description:
      'Instant messaging, group chats, presence indicators, stories, and LiveKit voice or video rooms.',
  },
  {
    index: '03.',
    title: 'Gaming, Scrim & Tournament Tools',
    description:
      'Registration sites, brackets, leaderboards, and multiplayer card or party games tuned for mobile.',
  },
  {
    index: '04.',
    title: 'Cross-Platform Packaging',
    description:
      'Package one codebase cleanly for Web, Android (.apk), and Windows (.exe) desktop wrappers.',
  },
];

const CONTACT_EMAIL = 'shourya.mishra2020@gmail.com';
const DISCORD_HANDLE = 'm10shourya';
const INSTAGRAM_URL = 'https://instagram.com/sh0uryaw';
const GITHUB_URL = 'https://github.com/nemotroncoder';
const LINKEDIN_URL = 'https://linkedin.com/in/shourya-mishra-432636340';

export function ServicesFooter({ onStartProject }: ServicesFooterProps) {
  const [copiedDiscord, setCopiedDiscord] = useState(false);

  const handleCopyDiscord = async () => {
    try {
      await navigator.clipboard.writeText(DISCORD_HANDLE);
      setCopiedDiscord(true);
      window.setTimeout(() => setCopiedDiscord(false), 2000);
    } catch {
      setCopiedDiscord(false);
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <section
        id="services"
        className="scroll-mt-24 border-t border-[#E7E0D6] py-16 sm:py-24"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.16em] text-[#B45309] uppercase">
              Services
            </p>
            <h2 className="text-balance mt-2 text-2xl font-semibold tracking-tight text-[#1C1917] sm:text-3xl">
              What I Build
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SERVICES.map((service) => (
              <div
                key={service.index}
                className="rounded-xl border border-[#E7E0D6] bg-white p-5 shadow-sm transition-colors duration-150 hover:border-amber-600/40 sm:p-6"
              >
                <span className="tabular-nums text-xs font-semibold text-[#B45309]">
                  {service.index}
                </span>
                <h3 className="mt-2.5 text-base font-semibold leading-snug text-[#1C1917]">
                  {service.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#57534E]">
                  {service.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer
        id="contact"
        className="scroll-mt-24 border-t border-[#E7E0D6] bg-[#F3EDE4] pb-10 pt-16 sm:pt-24"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-[#E7E0D6] bg-white px-5 py-12 text-center shadow-sm sm:px-10 sm:py-16">
            <p className="font-mono text-xs font-semibold tracking-[0.18em] text-[#B45309] uppercase">
              End of Sequence
            </p>
            <h2 className="text-balance mx-auto mt-3 max-w-2xl text-3xl font-semibold tracking-tight text-[#1C1917] sm:text-4xl lg:text-5xl">
              Let&apos;s build something <span className="text-[#D97706]">useful.</span>
            </h2>
            <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-[#57534E] sm:text-base">
              Have a web app, game, or custom tool in mind? Reach out directly or send a quick
              project brief.
            </p>

            {/* Primary Actions */}
            <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <button
                type="button"
                onClick={onStartProject}
                className="inline-flex min-h-[46px] items-center justify-center rounded-lg bg-[#D97706] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#B45309]"
              >
                Start a Project
              </button>

              <button
                type="button"
                onClick={scrollToTop}
                className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-lg border border-[#E7E0D6] bg-[#FAF7F2] px-5 py-3 text-sm font-medium text-[#1C1917] transition-colors hover:border-amber-600/40 hover:bg-[#F3EDE4]"
              >
                <ArrowUp className="h-4 w-4 text-[#B45309]" aria-hidden="true" />
                Back to top
              </button>
            </div>

            {/* Direct Links */}
            <div className="mt-8 flex flex-col items-center justify-center gap-2.5 border-t border-[#E7E0D6] pt-7 sm:flex-row sm:flex-wrap sm:gap-3">
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-lg border border-[#E7E0D6] bg-[#FAF7F2] px-4 py-2 text-xs font-medium text-[#1C1917] break-all transition-colors hover:border-amber-600/40 hover:bg-[#F3EDE4] sm:w-auto sm:text-sm"
              >
                <Mail className="h-4 w-4 shrink-0 text-[#B45309]" aria-hidden="true" />
                <span>{CONTACT_EMAIL}</span>
              </a>

              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-lg border border-[#E7E0D6] bg-[#FAF7F2] px-4 py-2 text-xs font-medium text-[#1C1917] transition-all hover:border-amber-600/40 hover:bg-[#F3EDE4] active:scale-[0.98] sm:w-auto sm:text-sm"
              >
                <Github className="h-4 w-4 text-[#B45309]" aria-hidden="true" />
                GitHub
                <ArrowUpRight className="h-3.5 w-3.5 text-[#78716C]" aria-hidden="true" />
              </a>

              <a
                href={LINKEDIN_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-lg border border-[#E7E0D6] bg-[#FAF7F2] px-4 py-2 text-xs font-medium text-[#1C1917] transition-all hover:border-amber-600/40 hover:bg-[#F3EDE4] active:scale-[0.98] sm:w-auto sm:text-sm"
              >
                <Linkedin className="h-4 w-4 text-[#B45309]" aria-hidden="true" />
                LinkedIn
                <ArrowUpRight className="h-3.5 w-3.5 text-[#78716C]" aria-hidden="true" />
              </a>

              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-lg border border-[#E7E0D6] bg-[#FAF7F2] px-4 py-2 text-xs font-medium text-[#1C1917] transition-all hover:border-amber-600/40 hover:bg-[#F3EDE4] active:scale-[0.98] sm:w-auto sm:text-sm"
              >
                Instagram: @sh0uryaw
                <ArrowUpRight className="h-4 w-4 text-[#B45309]" aria-hidden="true" />
              </a>

              <button
                type="button"
                onClick={handleCopyDiscord}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-lg border border-[#E7E0D6] bg-[#FAF7F2] px-4 py-2 text-xs font-medium text-[#1C1917] transition-colors hover:border-amber-600/40 hover:bg-[#F3EDE4] sm:w-auto sm:text-sm"
                aria-label="Copy Discord handle m10shourya"
              >
                {copiedDiscord ? (
                  <>
                    <Check className="h-4 w-4 text-[#B45309]" aria-hidden="true" />
                    Copied {DISCORD_HANDLE}
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4 text-[#B45309]" aria-hidden="true" />
                    Discord: {DISCORD_HANDLE}
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="mt-8 flex flex-col items-center justify-between gap-2 text-center text-xs text-[#78716C] sm:flex-row sm:text-left">
            <p className="font-medium text-[#1C1917]">&copy; 2026 Shourya.dev</p>
            <p>Web, Android &amp; Windows Developer · Delhi, India</p>
          </div>
        </div>
      </footer>
    </>
  );
}
