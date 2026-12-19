import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';

interface NavbarProps {
  onStartProject: () => void;
}

const NAV_LINKS = [
  { id: 'top', label: 'Home', href: '#top' },
  { id: 'about', label: 'About', href: '#about' },
  { id: 'projects', label: 'Projects', href: '#projects' },
  { id: 'resume', label: 'Resume', href: '#resume' },
  { id: 'contact', label: 'Contact', href: '#contact' },
];

export function Navbar({ onStartProject }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeId, setActiveId] = useState('top');

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      const docHeight = document.documentElement.scrollHeight;
      const winHeight = window.innerHeight;

      if (scrollY + winHeight >= docHeight - 60) {
        setActiveId('contact');
        return;
      }

      const probe = scrollY + 200;
      let current = 'top';
      for (const link of NAV_LINKS) {
        const section = document.getElementById(link.id);
        if (section && section.offsetTop <= probe) {
          current = link.id;
        }
      }
      setActiveId(current);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header className="sticky top-0 z-40 px-4 pt-3 sm:px-6">
      {/* Desktop Floating Glassmorphic Pill Navbar */}
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 320, damping: 28 }}
        className="mx-auto hidden max-w-5xl items-center justify-between gap-4 rounded-full border border-stone-200/80 bg-[#FAF7F2]/85 px-4 py-2 shadow-sm backdrop-blur-md md:flex lg:px-5"
      >
        <a
          href="#top"
          className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap pl-1 text-base font-semibold tracking-tight text-[#1C1917] transition-opacity hover:opacity-80"
        >
          <motion.span
            animate={{ scale: [1, 1.25, 1], opacity: [1, 0.7, 1] }}
            transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
            className="h-2 w-2 rounded-full bg-[#D97706]"
            aria-hidden="true"
          />
          <span>
            Shourya<span className="text-[#B45309]">.dev</span>
          </span>
        </a>

        <nav className="relative flex items-center gap-1" aria-label="Primary navigation">
          {NAV_LINKS.map((link) => {
            const isActive = activeId === link.id;
            return (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setActiveId(link.id)}
                className={`relative shrink-0 whitespace-nowrap rounded-full px-3.5 py-2 text-sm font-medium transition-colors duration-150 ${
                  isActive ? 'text-[#1C1917]' : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="activeNavPill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 -z-10 rounded-full border border-amber-200/90 bg-white shadow-xs"
                    aria-hidden="true"
                  />
                )}
                {link.label}
              </a>
            );
          })}
        </nav>

        <motion.button
          type="button"
          whileHover={{ y: -1, scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          onClick={onStartProject}
          className="inline-flex min-h-[40px] shrink-0 whitespace-nowrap items-center justify-center rounded-full bg-[#D97706] px-5 py-2 text-sm font-semibold text-white shadow-sm transition-colors duration-150 hover:bg-[#B45309] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B45309]"
        >
          Start a Project
        </motion.button>
      </motion.div>

      {/* Mobile Compact Top Bar */}
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 rounded-2xl border border-stone-200/80 bg-[#FAF7F2]/90 px-4 shadow-sm backdrop-blur-md md:hidden">
        <a
          href="#top"
          className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap text-base font-semibold tracking-tight text-[#1C1917]"
        >
          <span className="h-2 w-2 rounded-full bg-[#D97706]" aria-hidden="true" />
          <span>
            Shourya<span className="text-[#B45309]">.dev</span>
          </span>
        </a>

        <motion.button
          type="button"
          whileTap={{ scale: 0.94 }}
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-stone-200/80 bg-white text-[#1C1917] transition-colors hover:border-amber-600/40"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </motion.button>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
            className="mx-auto mt-2 max-w-6xl overflow-hidden rounded-2xl border border-stone-200/80 bg-[#FAF7F2]/95 p-3 shadow-md backdrop-blur-md md:hidden"
          >
            <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
              {NAV_LINKS.map((link) => {
                const isActive = activeId === link.id;
                return (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => {
                      setActiveId(link.id);
                      setMobileOpen(false);
                    }}
                    className={`flex min-h-[44px] items-center justify-between rounded-xl px-4 text-base font-medium transition-colors ${
                      isActive
                        ? 'border border-amber-200/80 bg-white text-[#1C1917] shadow-xs'
                        : 'text-[#57534E] hover:bg-white/70 hover:text-[#1C1917]'
                    }`}
                  >
                    <span>{link.label}</span>
                    {isActive && (
                      <span className="h-1.5 w-1.5 rounded-full bg-[#D97706]" aria-hidden="true" />
                    )}
                  </a>
                );
              })}
              <motion.button
                type="button"
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  setMobileOpen(false);
                  onStartProject();
                }}
                className="mt-2 flex min-h-[46px] w-full items-center justify-center rounded-xl bg-[#D97706] px-5 py-2.5 text-base font-semibold text-white shadow-sm transition-colors hover:bg-[#B45309]"
              >
                Start a Project
              </motion.button>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
