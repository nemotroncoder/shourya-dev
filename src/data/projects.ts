import type { Project } from '../types/portfolio';

/**
 * Shipped projects for Shourya.dev.
 * Add your real screenshot URLs (e.g., Cloudinary URLs) in the `images` array below
 * or manage them directly from the hidden /admin console.
 */
export const DEFAULT_PROJECTS: Project[] = [
  {
    id: 'bloop-chat-hub',
    title: 'Bloop',
    client: 'Personal Product',
    subtitle: 'Real-Time Chat & Community Hub',
    category: 'Featured Product',
    status: 'Live',
    description:
      'Cross-platform messaging with squad group chats, low-latency LiveKit voice and video rooms, and 24-hour stories — built for Web, Android (.apk), and Windows (.exe).',
    highlights: [
      'Realtime direct messages, group chats, and online presence',
      'LiveKit-powered voice and video rooms',
      'Packaged for Web, Android (.apk), and Windows (.exe)',
    ],
    liveUrl: 'https://bloop.example.com',
    primaryCtaLabel: 'Open Bloop',
    secondaryCtaLabel: 'Details',
    images: [],
    techStack: ['React', 'TypeScript', 'Supabase', 'LiveKit'],
    platforms: ['Web', 'Android', 'Windows'],
    platformLabels: ['Web', 'Android (.apk)', 'Windows (.exe)'],
    year: '2026',
    featured: true,
  },
  {
    id: 'bluffbox-card-game',
    title: 'BluffBox',
    client: 'Personal Game',
    subtitle: 'Multiplayer Party Card Game',
    category: 'Featured Game',
    status: 'Live',
    description:
      'Online bluffing and bidding card rooms with pass-and-play mode, AI bots, and custom doodle avatars — built for Web and Android (.apk).',
    highlights: [
      'Multiplayer bluffing and bidding rooms via PeerJS/WebSockets',
      'Pass-and-play mode and solo practice against AI bots',
      'Custom doodle avatars and responsive mobile gameplay',
    ],
    liveUrl: 'https://bluffbox.example.com',
    primaryCtaLabel: 'Play Game',
    secondaryCtaLabel: 'Details',
    images: [],
    techStack: ['React', 'TypeScript', 'Tailwind CSS', 'PeerJS/WebSockets'],
    platforms: ['Web', 'Android'],
    platformLabels: ['Web', 'Android (.apk)'],
    year: '2026',
    featured: true,
  },
];
