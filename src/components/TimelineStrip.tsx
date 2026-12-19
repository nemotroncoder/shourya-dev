import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ScrollReveal } from './ScrollReveal';

interface TimelineStep {
  number: string;
  roleLabel: string;
  title: string;
  meta: string;
  summary: string;
  washClass: string;
}

const STEPS: TimelineStep[] = [
  {
    number: '01',
    roleLabel: 'MILESTONE 01 / 03',
    title: 'B.Tech IT • GGSIPU',
    meta: 'USICT · 2025 – 2029',
    summary:
      'Studying Information Technology (2nd Year) in Delhi while turning core fundamentals into live, user-ready apps.',
    washClass: 'from-[#FFFDF9] via-[#FDF3E3] to-[#F7E8CF]',
  },
  {
    number: '02',
    roleLabel: 'MILESTONE 02 / 03',
    title: 'Shipped Bloop',
    meta: 'Web · APK · EXE',
    summary:
      'Built and deployed a real-time chat & community hub with LiveKit voice/video rooms across Web, Android (.apk), and Windows (.exe).',
    washClass: 'from-[#FFFDF9] via-[#FBF1E4] to-[#F3E2CF]',
  },
  {
    number: '03',
    roleLabel: 'MILESTONE 03 / 03',
    title: 'Shipped BluffBox & Freelance',
    meta: 'Now Building · 2026',
    summary:
      'Launched a multiplayer party bluffing card game and now taking custom Web, Android, Windows, and community tool projects.',
    washClass: 'from-[#FFFDF9] via-[#FEF4E6] to-[#F6E4CC]',
  },
];

export function TimelineStrip() {
  const [activeIndex, setActiveIndex] = useState(2);
  const current = STEPS[activeIndex];
  const progressRatio = (activeIndex + 1) / STEPS.length;

  const goPrev = () => {
    setActiveIndex((prev) => (prev - 1 + STEPS.length) % STEPS.length);
  };

  const goNext = () => {
    setActiveIndex((prev) => (prev + 1) % STEPS.length);
  };

  return (
    <section
      aria-label="Now building sequence"
      className="border-b border-[#E7E0D6] py-12 sm:py-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <ScrollReveal>
          <div className="mx-auto max-w-3xl">
            <p className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold tracking-[0.16em] text-[#B45309] uppercase">
              <motion.span
                animate={{ scale: [1, 1.35, 1], opacity: [1, 0.65, 1] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                className="h-2 w-2 rounded-full bg-[#D97706]"
                aria-hidden="true"
              />
              Now Building
            </p>
            <h2 className="mt-2 text-balance text-2xl font-semibold tracking-tight text-[#1C1917] sm:text-3xl">
              What I&apos;m shipping <span className="text-[#D97706]">right now</span>
            </h2>

            {/* Sequence Showcase Card with AnimatePresence */}
            <div className="mt-5 min-h-[190px]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={current.number}
                  initial={{ opacity: 0, x: 18, scale: 0.99 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: -18, scale: 0.99 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                  className={`overflow-hidden rounded-2xl border border-stone-200/80 bg-gradient-to-br ${current.washClass} p-6 shadow-[0_14px_40px_-18px_rgba(28,25,23,0.12)] sm:p-8`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-semibold tracking-[0.14em] text-[#92400E] uppercase">
                      {current.roleLabel}
                    </span>
                    <span className="rounded-md border border-amber-200/80 bg-white/80 px-2.5 py-1 font-mono text-[11px] font-medium text-[#57534E]">
                      {current.meta}
                    </span>
                  </div>

                  <h3 className="mt-6 text-2xl font-bold tracking-tight text-[#1C1917] sm:text-4xl">
                    {current.title}
                  </h3>

                  <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#57534E] sm:text-[15px]">
                    {current.summary}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Interactive Spring Progress Rail + Controls */}
            <div className="mt-4">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#EFE9DF]">
                <motion.div
                  animate={{ scaleX: progressRatio }}
                  transition={{ type: 'spring', stiffness: 260, damping: 26 }}
                  style={{ originX: 0 }}
                  className="h-full w-full rounded-full bg-[#D97706]"
                />
              </div>

              <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-1.5">
                  {STEPS.map((step, index) => {
                    const isActive = index === activeIndex;
                    return (
                      <motion.button
                        key={step.number}
                        type="button"
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setActiveIndex(index)}
                        className={`relative min-h-[38px] rounded-lg px-3 py-1.5 font-mono text-xs font-medium transition-colors ${
                          isActive ? 'text-[#B45309]' : 'text-[#78716C] hover:text-[#1C1917]'
                        }`}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="timelineActiveStep"
                            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                            className="absolute inset-0 rounded-lg border border-[#D97706] bg-white shadow-xs"
                            aria-hidden="true"
                          />
                        )}
                        <span className="relative z-10">{step.number}</span>
                      </motion.button>
                    );
                  })}
                  <span className="ml-1 tabular-nums font-mono text-xs text-[#78716C]">
                    {current.number} / 0{STEPS.length}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.94 }}
                    onClick={goPrev}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E7E0D6] bg-white text-[#1C1917] shadow-xs transition-colors hover:border-amber-600/40"
                    aria-label="Previous milestone"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </motion.button>
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.94 }}
                    onClick={goNext}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E7E0D6] bg-white text-[#1C1917] shadow-xs transition-colors hover:border-amber-600/40"
                    aria-label="Next milestone"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </motion.button>
                </div>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
