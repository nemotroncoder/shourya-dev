import { useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from 'framer-motion';
import {
  ArrowDownRight,
  ArrowUpRight,
  Check,
  Copy,
  FileText,
  Gamepad2,
  Globe,
  Mail,
} from 'lucide-react';
import type { HeroMode, Project } from '../types/portfolio';

interface HeroSectionProps {
  projects: Project[];
  heroMode: HeroMode;
  onChangeHeroMode: (mode: HeroMode) => void;
  onStartProject: () => void;
  onInspectProject: (project: Project) => void;
}

type WindowTab = 'status' | 'builds' | 'stack';

const CONTACT_EMAIL = 'shourya.mishra2020@gmail.com';
const DISCORD_HANDLE = 'm10shourya';

const MODE_COPY: Record<
  HeroMode,
  {
    eyebrow: string;
    role: string;
    tagline: string;
    ctaLabel: string;
    statusFocus: string;
    statusHighlight: string;
  }
> = {
  web: {
    eyebrow: 'Portfolio · Delhi, IN · 2026',
    role: 'Independent Full-Stack Developer — Web, Android & Windows Apps',
    tagline:
      'I build fast, reliable apps from idea to shipped product using React, TypeScript, Tailwind CSS, Supabase, and LiveKit.',
    ctaLabel: 'Explore Web & Apps',
    statusFocus: '"Web & Full-Stack Apps"',
    statusHighlight: '"Bloop — Chat, Voice & Video"',
  },
  games: {
    eyebrow: 'Interactive Builds · Delhi, IN · 2026',
    role: 'Multiplayer Games & Community Tool Builder',
    tagline:
      'Real-time multiplayer card games, custom Discord workflows, and mobile-first tournament utilities tuned to feel snappy everywhere.',
    ctaLabel: 'Explore Games & Tools',
    statusFocus: '"Multiplayer Games & Tools"',
    statusHighlight: '"BluffBox — Party Card Game"',
  },
};

const STACK_ITEMS: Array<{ name: string; role: string; usage: string }> = [
  {
    name: 'React',
    role: 'UI Engine',
    usage: 'Fast component interfaces for Bloop, BluffBox, dashboards & client portals.',
  },
  {
    name: 'TypeScript',
    role: 'Type Safety',
    usage: 'Predictable data models across frontend views, state hooks, and real-time sync.',
  },
  {
    name: 'Supabase',
    role: 'Backend & DB',
    usage: 'Postgres tables, auth, RLS rules, Realtime channels, and Storage buckets.',
  },
  {
    name: 'LiveKit',
    role: 'Voice & Video',
    usage: 'Low-latency group voice/video rooms and presence workflows inside Bloop.',
  },
  {
    name: 'Tailwind CSS',
    role: 'Design System',
    usage: 'Mobile-first responsive layouts, clean spacing, and crisp warm-light themes.',
  },
  {
    name: 'Node.js',
    role: 'APIs & Scripts',
    usage: 'Server utilities, webhook integrations, and build automation workflows.',
  },
  {
    name: 'Cloudinary',
    role: 'Media Pipeline',
    usage: 'Fast image delivery and optimization for user uploads and gallery assets.',
  },
  {
    name: 'Gemini AI',
    role: 'Smart Features',
    usage: 'Practical AI helpers and automated workflows where they genuinely save time.',
  },
];

const FALLBACK_BUILDS = [
  {
    id: 'fallback-bloop',
    title: 'Bloop',
    subtitle: 'Real-Time Chat & Community Hub',
    badges: ['Web', 'APK', 'EXE'],
  },
  {
    id: 'fallback-bluffbox',
    title: 'BluffBox',
    subtitle: 'Multiplayer Party Card Game',
    badges: ['Web', 'APK'],
  },
];

function matchesHeroMode(project: Project, mode: HeroMode): boolean {
  const haystack = `${project.title} ${project.category} ${project.subtitle}`.toLowerCase();
  const isGame =
    project.category === 'Featured Game' ||
    haystack.includes('game') ||
    haystack.includes('bluff') ||
    haystack.includes('tournament');
  return mode === 'games' ? isGame : !isGame;
}

function getPlatformBadge(label: string): string {
  const lower = label.toLowerCase();
  if (lower.includes('android') || lower.includes('apk')) return 'APK';
  if (lower.includes('windows') || lower.includes('exe')) return 'EXE';
  if (lower.includes('web') || lower.includes('responsive')) return 'Web';
  return label;
}

const SPRING_ITEM = { type: 'spring' as const, stiffness: 280, damping: 26 };

export function HeroSection({
  projects,
  heroMode,
  onChangeHeroMode,
  onStartProject,
  onInspectProject,
}: HeroSectionProps) {
  const [windowTab, setWindowTab] = useState<WindowTab>('status');
  const [selectedStack, setSelectedStack] = useState<string>('React');
  const [copiedKey, setCopiedKey] = useState<'email' | 'discord' | null>(null);

  // Mouse-follow 3D perspective tilt values for desktop hero window
  const cardRef = useRef<HTMLDivElement>(null);
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 180, damping: 22 });
  const smoothY = useSpring(pointerY, { stiffness: 180, damping: 22 });
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-6.5, 6.5]);
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [6.5, -6.5]);

  const handleCardMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el || window.innerWidth < 1024) return;
    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    pointerX.set(nx);
    pointerY.set(ny);
  };

  const handleCardMouseLeave = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  const copy = MODE_COPY[heroMode];
  const sortedProjects = [...projects].sort((a, b) => {
    const aMatch = matchesHeroMode(a, heroMode) ? 1 : 0;
    const bMatch = matchesHeroMode(b, heroMode) ? 1 : 0;
    return bMatch - aMatch;
  });

  const activeStack =
    STACK_ITEMS.find((item) => item.name === selectedStack) || STACK_ITEMS[0];

  const handleCopy = async (value: string, key: 'email' | 'discord') => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      setCopiedKey(null);
    }
  };

  return (
    <section
      id="top"
      className="border-b border-[#E7E0D6] pb-14 pt-8 sm:pb-20 sm:pt-12 lg:pb-24 lg:pt-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column — Staggered Entrance */}
          <div className="min-w-0 lg:col-span-7">
            {/* Hero Mode Switcher with sliding layoutId pill */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...SPRING_ITEM, delay: 0.04 }}
              className="mb-6"
            >
              <p className="mb-2.5 text-xs font-semibold tracking-[0.14em] text-[#78716C] uppercase">
                What are you here to see?
              </p>
              <div
                className="grid grid-cols-1 gap-2.5 sm:grid-cols-2"
                role="tablist"
                aria-label="Portfolio focus selector"
              >
                {(
                  [
                    {
                      id: 'web' as HeroMode,
                      title: 'Web & Apps',
                      desc: 'Custom web apps, dashboards, full-stack builds',
                      Icon: Globe,
                    },
                    {
                      id: 'games' as HeroMode,
                      title: 'Games & Tools',
                      desc: 'Multiplayer games, Discord bots, tournament apps',
                      Icon: Gamepad2,
                    },
                  ] as const
                ).map((option) => {
                  const active = heroMode === option.id;
                  const Icon = option.Icon;
                  return (
                    <motion.button
                      key={option.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      whileHover={{ y: -2, scale: 1.01 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => onChangeHeroMode(option.id)}
                      className="relative flex min-h-[62px] items-start gap-3 overflow-hidden rounded-xl border border-stone-200/80 bg-white/70 px-4 py-3 text-left transition-colors hover:bg-white"
                    >
                      {active && (
                        <motion.span
                          layoutId="heroModeActivePill"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute inset-0 rounded-xl border-2 border-[#D97706] bg-gradient-to-br from-amber-50 via-white to-orange-50/70 shadow-sm"
                          aria-hidden="true"
                        />
                      )}
                      <div
                        className={`relative z-10 mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                          active
                            ? 'border-amber-300 bg-amber-100/80 text-[#B45309]'
                            : 'border-[#E7E0D6] bg-[#FAF7F2] text-[#78716C]'
                        }`}
                      >
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </div>
                      <div className="relative z-10 min-w-0">
                        <p className="flex items-center gap-1.5 text-sm font-semibold text-[#1C1917]">
                          {option.title}
                          {active && (
                            <Check className="h-3.5 w-3.5 text-[#B45309]" aria-hidden="true" />
                          )}
                        </p>
                        <p className="mt-0.5 text-xs leading-snug text-[#57534E]">
                          {option.desc}
                        </p>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>

            {/* Staggered Eyebrow + Name Headline */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...SPRING_ITEM, delay: 0.14 }}
            >
              <p className="mb-3 inline-flex items-center gap-2 font-mono text-xs font-semibold tracking-[0.16em] text-[#B45309] uppercase">
                <span className="h-1.5 w-1.5 rounded-full bg-[#D97706]" aria-hidden="true" />
                {copy.eyebrow}
              </p>

              <h1 className="text-balance text-[clamp(2.5rem,6vw,4.3rem)] leading-[1.03] font-bold tracking-tight text-[#1C1917]">
                Shourya Mishra
              </h1>
            </motion.div>

            {/* Cross-fading Subtitle & Tagline on mode switch */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...SPRING_ITEM, delay: 0.22 }}
              className="mt-4 min-h-[84px]"
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={heroMode}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.24, ease: 'easeOut' }}
                >
                  <p className="text-base font-medium text-[#1C1917]/90 sm:text-lg">
                    {copy.role}
                  </p>
                  <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#57534E] sm:text-base">
                    {copy.tagline}
                  </p>
                </motion.div>
              </AnimatePresence>
            </motion.div>

            {/* Staggered Tactile CTA Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...SPRING_ITEM, delay: 0.3 }}
              className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3"
            >
              <motion.a
                href="#projects"
                whileHover={{ y: -2, scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-[#D97706] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors duration-150 hover:bg-[#B45309] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B45309]"
              >
                {copy.ctaLabel}
                <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
              </motion.a>

              <motion.button
                type="button"
                whileHover={{ y: -2, scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                onClick={onStartProject}
                className="inline-flex min-h-[46px] items-center justify-center rounded-full border border-stone-200/80 bg-white px-6 py-3 text-sm font-medium text-[#1C1917] shadow-sm transition-colors duration-150 hover:border-amber-600/40 hover:bg-[#F5F0E8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B45309]"
              >
                Start a Project
              </motion.button>

              <motion.a
                href="#resume"
                whileHover={{ y: -2, scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-full border border-stone-200/80 bg-[#FAF7F2] px-5 py-3 text-sm font-medium text-[#1C1917] transition-colors duration-150 hover:border-amber-600/40 hover:bg-white"
              >
                <FileText className="h-4 w-4 text-[#B45309]" aria-hidden="true" />
                Resume
              </motion.a>
            </motion.div>
          </div>

          {/* Right Column: Interactive 3D-Tilt Layered Warm Light macOS Window */}
          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 240, damping: 24, delay: 0.2 }}
            className="min-w-0 lg:col-span-5"
            style={{ perspective: 1100 }}
          >
            <div
              ref={cardRef}
              onMouseMove={handleCardMouseMove}
              onMouseLeave={handleCardMouseLeave}
              className="relative"
            >
              {/* Backing plate for subtle layered depth */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-x-1 -bottom-2 top-2.5 hidden rounded-2xl border border-amber-200/60 bg-[#F3EDE4]/75 lg:block lg:-rotate-[1.2deg]"
              />

              <motion.div
                style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
                className="relative overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-[0_18px_50px_-15px_rgba(28,25,23,0.12)]"
              >
                {/* Faint warm ivory/amber-tinted macOS Header Bar */}
                <div className="border-b border-stone-200/80 bg-gradient-to-r from-[#FAF7F2] via-[#FDF5E7] to-[#FAF7F2] px-3.5 pt-2.5 sm:px-4">
                  <div className="flex items-center justify-between gap-2 pb-2">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <div className="flex shrink-0 items-center gap-1.5" aria-hidden="true">
                        <span className="h-2.5 w-2.5 rounded-full border border-[#D9CBB8] bg-[#E8DDD0]" />
                        <span className="h-2.5 w-2.5 rounded-full border border-[#E6C596] bg-[#F4DFBE]" />
                        <span className="h-2.5 w-2.5 rounded-full border border-[#D97706]/40 bg-[#FDE68A]" />
                      </div>
                      <span className="truncate font-mono text-[11px] font-medium text-[#57534E]">
                        shourya.dev
                      </span>
                    </div>

                    {/* Pulsing Live Glow Dot */}
                    <span className="inline-flex shrink-0 items-center gap-1.5 text-[11px] font-semibold text-[#B45309]">
                      <span className="relative flex h-2.5 w-2.5 items-center justify-center" aria-hidden="true">
                        <motion.span
                          animate={{ scale: [1, 2.2, 1], opacity: [0.65, 0, 0.65] }}
                          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                          className="absolute inline-flex h-full w-full rounded-full bg-emerald-400"
                        />
                        <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.65)]" />
                      </span>
                      Live
                    </span>
                  </div>

                  {/* Sliding layoutId Window Tabs */}
                  <div
                    className="flex items-center gap-1 overflow-x-auto pb-0"
                    role="tablist"
                    aria-label="Developer window tabs"
                  >
                    {(
                      [
                        { id: 'status', label: 'status.ts' },
                        { id: 'builds', label: 'live.builds' },
                        { id: 'stack', label: 'stack.json' },
                      ] as Array<{ id: WindowTab; label: string }>
                    ).map((tab) => {
                      const active = windowTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setWindowTab(tab.id)}
                          className={`relative min-h-[36px] shrink-0 whitespace-nowrap rounded-t-lg px-3 py-1.5 font-mono text-[11px] font-medium transition-colors duration-150 ${
                            active ? 'text-[#1C1917]' : 'text-[#78716C] hover:text-[#1C1917]'
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="heroWindowTabPill"
                              transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                              className="absolute inset-0 rounded-t-lg border-x border-t border-stone-200/80 bg-white"
                              aria-hidden="true"
                            />
                          )}
                          <span className="relative z-10">{tab.label}</span>
                          {active && (
                            <motion.span
                              layoutId="heroWindowTabUnderline"
                              transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                              className="absolute inset-x-2 bottom-0 z-10 h-0.5 rounded-full bg-[#D97706]"
                              aria-hidden="true"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Window Body with AnimatePresence fade+slide */}
                <div className="min-h-[268px] p-4 sm:p-5">
                  <AnimatePresence mode="wait">
                    {windowTab === 'status' && (
                      <motion.div
                        key={`status-${heroMode}`}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.22, ease: 'easeOut' }}
                        className="space-y-3.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200/80 bg-amber-50/75 px-3.5 py-2.5">
                          <span className="text-xs font-semibold text-[#92400E]">
                            Open for Freelance • 2026
                          </span>
                          <span className="font-mono text-[11px] text-[#B45309]">Delhi, IN</span>
                        </div>

                        <div className="overflow-x-auto rounded-xl border border-[#E7E0D6] bg-[#FAF7F2] p-3.5 font-mono text-xs leading-relaxed text-[#57534E]">
                          <p>
                            <span className="text-[#B45309]">export const</span>{' '}
                            <span className="font-semibold text-[#1C1917]">status</span> = &#123;
                          </p>
                          <p className="pl-3.5">
                            <span className="text-[#78716C]">mode:</span>{' '}
                            <span className="text-[#1C1917]">
                              &quot;{heroMode === 'web' ? 'Web & Apps' : 'Games & Tools'}&quot;
                            </span>
                            ,
                          </p>
                          <p className="pl-3.5">
                            <span className="text-[#78716C]">focus:</span>{' '}
                            <span className="text-[#1C1917]">{copy.statusFocus}</span>,
                          </p>
                          <p className="pl-3.5">
                            <span className="text-[#78716C]">highlight:</span>{' '}
                            <span className="text-[#1C1917]">{copy.statusHighlight}</span>,
                          </p>
                          <p className="pl-3.5">
                            <span className="text-[#78716C]">platforms:</span>{' '}
                            <span className="text-[#1C1917]">
                              [&quot;Web&quot;, &quot;APK&quot;, &quot;EXE&quot;]
                            </span>
                            ,
                          </p>
                          <p className="pl-3.5">
                            <span className="text-[#78716C]">degree:</span>{' '}
                            <span className="text-[#1C1917]">&quot;B.Tech IT · USICT&quot;</span>,
                          </p>
                          <p>&#125;;</p>
                        </div>

                        <p className="text-[11px] text-[#78716C]">
                          Move your cursor over this window for subtle 3D tilt, or switch tabs above.
                        </p>
                      </motion.div>
                    )}

                    {windowTab === 'builds' && (
                      <motion.div
                        key="builds"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.22, ease: 'easeOut' }}
                        className="space-y-2.5"
                      >
                        <div className="flex items-center justify-between text-[11px] text-[#78716C]">
                          <span className="font-mono font-medium uppercase tracking-wider">
                            Shipped Quick-Cards
                          </span>
                          <a
                            href="#projects"
                            className="font-medium text-[#B45309] underline-offset-4 hover:underline"
                          >
                            Scroll to Work Log
                          </a>
                        </div>

                        {sortedProjects.length > 0
                          ? sortedProjects.slice(0, 3).map((project) => {
                              const isMatch = matchesHeroMode(project, heroMode);
                              const badges = Array.from(
                                new Set(
                                  (project.platformLabels && project.platformLabels.length > 0
                                    ? project.platformLabels
                                    : project.platforms
                                  ).map(getPlatformBadge)
                                )
                              );
                              const hasLiveUrl = project.liveUrl && project.liveUrl !== '#';

                              return (
                                <motion.div
                                  key={project.id}
                                  whileHover={{ y: -2, scale: 1.01 }}
                                  className={`rounded-xl border p-3.5 transition-colors ${
                                    isMatch
                                      ? 'border-[#D97706]/50 bg-amber-50/40'
                                      : 'border-[#E7E0D6] bg-[#FAF7F2]/70 hover:border-amber-600/30'
                                  }`}
                                >
                                  <div className="flex items-start justify-between gap-2">
                                    <button
                                      type="button"
                                      onClick={() => onInspectProject(project)}
                                      className="min-w-0 flex-1 text-left"
                                    >
                                      <div className="flex items-center gap-2">
                                        <span className="truncate text-sm font-semibold text-[#1C1917]">
                                          {project.title}
                                        </span>
                                        {isMatch && (
                                          <span className="shrink-0 text-[10px] font-semibold text-[#B45309]">
                                            • Focus
                                          </span>
                                        )}
                                      </div>
                                      <p className="mt-0.5 truncate text-xs text-[#57534E]">
                                        {project.subtitle}
                                      </p>
                                    </button>

                                    {hasLiveUrl ? (
                                      <a
                                        href={project.liveUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#E7E0D6] bg-white text-[#57534E] transition-colors hover:border-amber-600/40 hover:text-[#B45309]"
                                        aria-label={`Open ${project.title}`}
                                      >
                                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                                      </a>
                                    ) : (
                                      <button
                                        type="button"
                                        onClick={() => onInspectProject(project)}
                                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#E7E0D6] bg-white text-[#57534E] transition-colors hover:border-amber-600/40 hover:text-[#B45309]"
                                        aria-label={`Inspect ${project.title}`}
                                      >
                                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                                      </button>
                                    )}
                                  </div>

                                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                                    {badges.map((badge) => (
                                      <span
                                        key={badge}
                                        className="rounded-md border border-[#E7E0D6] bg-white px-2 py-0.5 font-mono text-[10px] font-semibold text-[#57534E]"
                                      >
                                        {badge}
                                      </span>
                                    ))}
                                  </div>
                                </motion.div>
                              );
                            })
                          : FALLBACK_BUILDS.map((item) => (
                              <motion.a
                                key={item.id}
                                href="#projects"
                                whileHover={{ y: -2, scale: 1.01 }}
                                whileTap={{ scale: 0.98 }}
                                className="block rounded-xl border border-[#E7E0D6] bg-[#FAF7F2]/80 p-3.5 transition-colors hover:border-amber-600/40 hover:bg-white"
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <div className="min-w-0">
                                    <p className="text-sm font-semibold text-[#1C1917]">
                                      {item.title}
                                    </p>
                                    <p className="mt-0.5 text-xs text-[#57534E]">
                                      {item.subtitle}
                                    </p>
                                  </div>
                                  <ArrowUpRight
                                    className="h-4 w-4 shrink-0 text-[#78716C]"
                                    aria-hidden="true"
                                  />
                                </div>
                                <div className="mt-2.5 flex flex-wrap gap-1.5">
                                  {item.badges.map((badge) => (
                                    <span
                                      key={badge}
                                      className="rounded-md border border-[#E7E0D6] bg-white px-2 py-0.5 font-mono text-[10px] font-semibold text-[#57534E]"
                                    >
                                      {badge}
                                    </span>
                                  ))}
                                </div>
                              </motion.a>
                            ))}
                      </motion.div>
                    )}

                    {windowTab === 'stack' && (
                      <motion.div
                        key="stack"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.22, ease: 'easeOut' }}
                        className="flex flex-col justify-between gap-4"
                      >
                        <div>
                          <p className="mb-2.5 font-mono text-[11px] font-medium tracking-wider text-[#78716C] uppercase">
                            Hover or click a tool
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {STACK_ITEMS.map((item) => {
                              const active = selectedStack === item.name;
                              return (
                                <motion.button
                                  key={item.name}
                                  type="button"
                                  whileHover={{ y: -2, scale: 1.04 }}
                                  whileTap={{ scale: 0.96 }}
                                  onMouseEnter={() => setSelectedStack(item.name)}
                                  onFocus={() => setSelectedStack(item.name)}
                                  onClick={() => setSelectedStack(item.name)}
                                  className={`min-h-[36px] rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                                    active
                                      ? 'border-[#D97706] bg-amber-50 text-[#92400E] shadow-xs'
                                      : 'border-[#E7E0D6] bg-[#FAF7F2] text-[#1C1917] hover:border-amber-600/40 hover:bg-white'
                                  }`}
                                >
                                  {item.name}
                                </motion.button>
                              );
                            })}
                          </div>
                        </div>

                        <AnimatePresence mode="wait">
                          <motion.div
                            key={activeStack.name}
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -4 }}
                            transition={{ duration: 0.18 }}
                            className="rounded-xl border border-amber-200/80 bg-[#FAF7F2] px-3.5 py-3"
                          >
                            <div className="flex items-baseline justify-between gap-2">
                              <span className="font-mono text-xs font-semibold text-[#1C1917]">
                                {activeStack.name}
                              </span>
                              <span className="text-[10px] font-semibold tracking-wider text-[#B45309] uppercase">
                                {activeStack.role}
                              </span>
                            </div>
                            <p className="mt-1 text-xs leading-relaxed text-[#57534E]">
                              {activeStack.usage}
                            </p>
                          </motion.div>
                        </AnimatePresence>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Compact Card Footer with Copy Email / Discord */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-stone-200/80 bg-[#FAF7F2]/80 px-3.5 py-2.5 sm:px-4">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={() => void handleCopy(CONTACT_EMAIL, 'email')}
                    className="inline-flex min-h-[34px] max-w-full items-center gap-1.5 rounded-lg border border-[#E7E0D6] bg-white px-2.5 py-1 text-[11px] font-medium text-[#1C1917] transition-colors hover:border-amber-600/40"
                    aria-label="Copy email address"
                  >
                    {copiedKey === 'email' ? (
                      <>
                        <Check className="h-3.5 w-3.5 shrink-0 text-emerald-600" aria-hidden="true" />
                        <span>Email copied</span>
                      </>
                    ) : (
                      <>
                        <Mail className="h-3.5 w-3.5 shrink-0 text-[#B45309]" aria-hidden="true" />
                        <span className="truncate">Copy Email</span>
                      </>
                    )}
                  </motion.button>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={() => void handleCopy(DISCORD_HANDLE, 'discord')}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[#E7E0D6] bg-white px-2.5 py-1 text-[11px] font-medium text-[#1C1917] transition-colors hover:border-amber-600/40"
                    aria-label="Copy Discord handle m10shourya"
                  >
                    {copiedKey === 'discord' ? (
                      <>
                        <Check className="h-3.5 w-3.5 shrink-0 text-emerald-600" aria-hidden="true" />
                        <span>Copied {DISCORD_HANDLE}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5 shrink-0 text-[#B45309]" aria-hidden="true" />
                        <span>Discord: {DISCORD_HANDLE}</span>
                      </>
                    )}
                  </motion.button>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
