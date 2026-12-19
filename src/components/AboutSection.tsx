import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { GraduationCap, Layers, Radio, Rocket } from 'lucide-react';
import { ScrollReveal } from './ScrollReveal';
import { WindowHeader } from './WindowHeader';

type NoteId = 'intro' | 'origin' | 'craft';

const NOTES: Array<{
  id: NoteId;
  sidebarTitle: string;
  sidebarMeta: string;
  badge: string;
  heading: string;
  subheading: string;
  paragraphs: string[];
  closing: string;
}> = [
  {
    id: 'intro',
    sidebarTitle: "Hi, I'm Shourya.",
    sidebarMeta: 'Full-Stack Developer & App Builder',
    badge: 'WEB',
    heading: "Hi, I'm Shourya.",
    subheading: 'Full-Stack Developer & App Builder · Delhi, IN',
    paragraphs: [
      "I'm a 2nd-year B.Tech Information Technology student at USICT, GGSIPU and an independent developer focused on shipping real, working software.",
      'Rather than leaving projects on localhost, I take ideas all the way to live web apps, Android APKs, and Windows desktop builds—keeping things fast, reliable, and budget-friendly for clients and communities.',
    ],
    closing: "Let's turn your idea into shipped software.",
  },
  {
    id: 'origin',
    sidebarTitle: 'The Origin',
    sidebarMeta: 'USICT, GGSIPU · 2025–2029',
    badge: 'EDU',
    heading: 'The Origin',
    subheading: 'Maxfort School → USICT, GGSIPU (B.Tech IT)',
    paragraphs: [
      'Currently pursuing B.Tech in Information Technology at USICT, GGSIPU (2025–2029) in Delhi, building on a strong academic base from Maxfort School.',
      'Balancing core CS/IT fundamentals with hands-on product building taught me to care as much about deployment, real-time reliability, and mobile usability as clean code.',
    ],
    closing: 'Shipping beats perfecting in private.',
  },
  {
    id: 'craft',
    sidebarTitle: 'What I Build',
    sidebarMeta: 'Web, Android (.apk) & Windows (.exe)',
    badge: 'APP',
    heading: 'What I Build',
    subheading: 'Real-time apps, games & practical client tools',
    paragraphs: [
      'I built Bloop (real-time chat & LiveKit voice/video rooms across Web, Android, and Windows) and BluffBox (multiplayer party bluffing card game for Web and Android).',
      'For clients, I specialize in clean responsive web apps, dashboards, booking sites, tournament utilities, and cross-platform wrappers using React, TypeScript, Tailwind CSS, Supabase, and LiveKit.',
    ],
    closing: 'Clean UI, real backend, zero technical headache.',
  },
];

const HIGHLIGHTS = [
  {
    icon: Layers,
    title: 'Shipped Cross-Platform',
    description: 'Bloop (Web, APK, EXE) and BluffBox (Web, APK) live and usable.',
  },
  {
    icon: Radio,
    title: 'Real-Time Systems',
    description: 'Supabase Postgres, Realtime, Storage & LiveKit voice/video rooms.',
  },
  {
    icon: GraduationCap,
    title: 'USICT, GGSIPU (IT)',
    description: '2nd-year B.Tech Information Technology undergraduate in Delhi.',
  },
  {
    icon: Rocket,
    title: 'End-to-End Delivery',
    description: 'UI, backend, deployment (Netlify, Vercel, Cloudinary) & packaging.',
  },
];

export function AboutSection() {
  const [activeNoteId, setActiveNoteId] = useState<NoteId>('intro');
  const activeNote = NOTES.find((note) => note.id === activeNoteId) || NOTES[0];

  return (
    <section
      id="about"
      className="scroll-mt-24 border-b border-[#E7E0D6] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <ScrollReveal>
          <div className="overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-[0_14px_40px_-18px_rgba(28,25,23,0.1)]">
            <WindowHeader
              title="Notes — about.txt"
              rightContent={
                <span className="font-mono text-[11px] font-medium text-[#78716C]">
                  NOTE 0{NOTES.findIndex((n) => n.id === activeNoteId) + 1} / 0{NOTES.length}
                </span>
              }
            />

            {/* Interactive Notes Layout: Sidebar + Reading Pane */}
            <div className="grid grid-cols-1 lg:grid-cols-12">
              {/* Left Note List Sidebar */}
              <aside
                className="border-b border-[#E7E0D6] bg-[#FAF7F2] p-3 sm:p-4 lg:col-span-4 lg:border-b-0 lg:border-r"
                aria-label="About notes selector"
              >
                <p className="mb-2.5 px-2 font-mono text-[10px] font-semibold tracking-[0.16em] text-[#78716C] uppercase">
                  Notes
                </p>
                <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-3 lg:grid-cols-1">
                  {NOTES.map((note) => {
                    const active = note.id === activeNoteId;
                    return (
                      <motion.button
                        key={note.id}
                        type="button"
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setActiveNoteId(note.id)}
                        className="relative flex min-h-[54px] w-full flex-col justify-center rounded-xl px-3.5 py-2.5 text-left transition-colors hover:bg-white/60"
                      >
                        {active && (
                          <motion.span
                            layoutId="aboutNoteActive"
                            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                            className="absolute inset-0 rounded-xl border border-[#D97706]/50 bg-white shadow-xs ring-1 ring-[#D97706]/15"
                            aria-hidden="true"
                          />
                        )}
                        <span
                          className={`relative z-10 text-sm font-semibold ${
                            active ? 'text-[#B45309]' : 'text-[#1C1917]'
                          }`}
                        >
                          {note.sidebarTitle}
                        </span>
                        <span className="relative z-10 mt-0.5 truncate text-xs text-[#78716C]">
                          {note.sidebarMeta}
                        </span>
                      </motion.button>
                    );
                  })}
                </div>
              </aside>

              {/* Right Active Note Content */}
              <div className="min-w-0 p-5 sm:p-8 lg:col-span-8 lg:p-10">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeNote.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.22, ease: 'easeOut' }}
                  >
                    <div className="flex items-start gap-3.5">
                      <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl border border-amber-200 bg-gradient-to-br from-amber-50 to-orange-100/70 text-[#B45309]">
                        <span className="font-mono text-[9px] font-semibold tracking-wider uppercase">
                          {activeNote.badge}
                        </span>
                        <span className="text-sm font-bold leading-none text-[#1C1917]">SM</span>
                      </div>
                      <div className="min-w-0">
                        <h2 className="text-xl font-semibold tracking-tight text-[#1C1917] sm:text-2xl lg:text-3xl">
                          {activeNote.heading}
                        </h2>
                        <p className="mt-0.5 text-xs font-medium text-[#B45309] sm:text-sm">
                          {activeNote.subheading}
                        </p>
                      </div>
                    </div>

                    <div className="mt-6 space-y-4 text-sm leading-relaxed text-[#57534E] sm:text-[15px]">
                      {activeNote.paragraphs.map((text) => (
                        <p key={text}>{text}</p>
                      ))}
                    </div>

                    <p className="mt-6 border-t border-[#E7E0D6] pt-4 text-sm font-semibold text-[#1C1917] sm:text-base">
                      {activeNote.closing}
                    </p>
                  </motion.div>
                </AnimatePresence>

                {/* Compact Highlights Grid */}
                <div className="mt-7 grid grid-cols-1 gap-3 border-t border-[#E7E0D6] pt-6 sm:grid-cols-2">
                  {HIGHLIGHTS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <article
                        key={item.title}
                        className="flex items-start gap-3 rounded-xl border border-[#E7E0D6] bg-[#FAF7F2]/80 p-3.5 transition-colors duration-150 hover:border-amber-600/40"
                      >
                        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-amber-200 bg-amber-50 text-[#B45309]">
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-sm font-semibold leading-snug text-[#1C1917]">
                            {item.title}
                          </h3>
                          <p className="mt-0.5 text-xs leading-relaxed text-[#57534E]">
                            {item.description}
                          </p>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
