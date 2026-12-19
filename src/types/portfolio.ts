export type ProjectStatus = 'Completed' | 'Live' | 'Ongoing';

export type ProjectCategory = 'Client Work' | 'Featured Product' | 'Featured Game';

export type PlatformType = 'Web' | 'Android' | 'Windows' | 'Responsive';

export interface Project {
  id: string;
  title: string;
  client: string;
  subtitle: string;
  category: ProjectCategory;
  status: ProjectStatus;
  description: string;
  highlights: string[];
  liveUrl: string;
  primaryCtaLabel: string;
  secondaryCtaLabel: 'Case Study' | 'Gallery' | 'Details';
  images: string[];
  techStack: string[];
  platforms: PlatformType[];
  platformLabels?: string[];
  quote?: string;
  quoteAuthor?: string;
  year: string;
  featured: boolean;
}

export type ReviewStatus = 'approved' | 'pending' | 'hidden';

export interface Review {
  id: string;
  authorName: string;
  authorRole: string;
  businessName: string;
  projectBuilt: string;
  rating: number;
  comment: string;
  verified: boolean;
  status: ReviewStatus;
  createdAt: string;
}

export type CurrencyCode = 'USD' | 'INR';

export interface ProjectBrief {
  id: string;
  projectType: string;
  features: string[];
  currency: CurrencyCode;
  budget: string;
  timeline: string;
  name: string;
  email: string;
  handle: string;
  brief: string;
  createdAt: string;
  read: boolean;
}

export type HeroMode = 'web' | 'games';

