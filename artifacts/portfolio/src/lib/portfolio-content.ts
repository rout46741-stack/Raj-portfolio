export interface HeroContent {
  greeting: string;
  name: string;
  roles: string[];
  description: string;
  availableForWork: boolean;
  skills: string[];
  tickerSkills: string[];
  ctaPrimary: string;
  ctaSecondary: string;
  profilePhoto: string;
  cvUrl: string;
  aiBadgeTitle: string;
  aiBadgeValue: string;
  projectBadgeTitle: string;
  projectBadgeValue: string;
}

export interface ServiceContent {
  id: number;
  title: string;
  description: string;
  tag: string;
  num: string;
  slug: string;
  image?: string;
}

export interface AboutContent {
  heading: string;
  para1: string;
  para2: string;
  experience: string;
  skills: string[];
  image: string;
}

export interface ContactContent {
  email: string;
  phone: string;
  github: string;
  linkedin: string;
  location: string;
  availability: string;
}

export interface StatsContent {
  projectsBuilt: number;
  projectsLabel: string;
  websitesDesigned: number;
  aiWorkflow: number;
  aiLabel: string;
  projectsSuffix: string;
  websitesSuffix: string;
  aiSuffix: string;
}

export interface PortfolioContent {
  hero: HeroContent;
  services: ServiceContent[];
  servicesIntro: string;
  about: AboutContent;
  contact: ContactContent;
  stats: StatsContent;
  contactTitle: string;
  contactIntro: string;
  responseNote: string;
  footerTagline: string;
}

export const PORTFOLIO_CONTENT_KEY = 'raj-portfolio-content';
export const PORTFOLIO_CONTENT_UPDATED_EVENT = 'raj-portfolio-content-updated';

export const DEFAULT_PORTFOLIO_CONTENT: PortfolioContent = {
  hero: {
    greeting: 'Hi, I am',
    name: 'Raj Kishore Rout',
    roles: ['Web Developer', 'UI/UX Designer', 'AI Builder'],
    description: 'I build modern websites like PickOdrop, GLAMORA & studiX using AI-powered tools — crafting digital experiences that convert.',
    availableForWork: true,
    skills: ['React', 'Figma', 'Next.js', 'TailwindCSS', 'AI Tools'],
    tickerSkills: [
      'HTML', 'CSS', 'JavaScript', 'Responsive Design', 'Web Development', 'UI/UX Design',
      'Website Design', 'App UI Design', 'Mobile App Design', 'Landing Page Design',
      'Excel Dashboard', 'Data Analysis', 'PowerPoint Design', 'Presentation Design',
      'AI Tools', 'AI-Assisted Design', 'Fast Workflow', 'Problem Solving', 'Creativity',
    ],
    ctaPrimary: 'Hire Me',
    ctaSecondary: 'Download CV',
    profilePhoto: '/me.jpeg',
    cvUrl: '/Raj_Kishore_Rout_CV.pdf',
    aiBadgeTitle: 'AI Powered',
    aiBadgeValue: 'Fast Workflow',
    projectBadgeTitle: 'Projects Built',
    projectBadgeValue: '3+ Live Apps',
  },
  services: [
    { id: 1, title: 'Website Development', description: 'High-performance, modern websites built with the latest tech stack and AI-powered workflows.', tag: 'Code', num: '01', slug: '/services/website-development' },
    { id: 2, title: 'UI/UX Design', description: 'Intuitive, pixel-perfect interfaces that delight users and drive engagement across every screen.', tag: 'Design', num: '02', slug: '/services/ui-ux-design' },
    { id: 3, title: 'App Design', description: 'Sleek mobile app designs with smooth micro-interactions and native-feel polish.', tag: 'Mobile', num: '03', slug: '/services/app-design' },
    { id: 4, title: 'PPT & Excel Dashboards', description: 'Professional presentations and data-rich Excel dashboards that tell compelling stories.', tag: 'Data', num: '04', slug: '/services/ppt-excel' },
  ],
  servicesIntro: 'Premium digital solutions built with precision, speed, and an eye for detail.',
  about: {
    heading: 'About Me',
    para1: "I'm a passionate Web Developer and UI/UX Designer driven by the desire to build beautiful, high-performance digital products. My approach combines cutting-edge AI tools with meticulous design precision to ship faster without compromising quality.",
    para2: "I've designed and developed PickOdrop (logistics platform), GLAMORA (fashion marketplace app), and studiX (AI study companion) — each a testament to my commitment to intuitive user experiences.",
    experience: '1+',
    skills: ['React', 'TypeScript', 'Figma', 'Next.js', 'TailwindCSS', 'Framer Motion', 'AI Tools', 'Node.js'],
    image: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=900&auto=format&fit=crop',
  },
  contact: {
    email: 'rout46741@gmail.com',
    phone: '+91 9861549192',
    github: 'https://github.com/rout46741-stack',
    linkedin: 'https://www.linkedin.com/in/raj-kishore-rout',
    location: 'Odisha, India',
    availability: 'Open to freelance projects, collaborations, and full-time opportunities.',
  },
  stats: {
    projectsBuilt: 2,
    projectsLabel: 'Projects Built',
    websitesDesigned: 3,
    aiWorkflow: 100,
    aiLabel: 'AI-Powered Workflow',
    projectsSuffix: '+',
    websitesSuffix: '+',
    aiSuffix: '%',
  },
  contactTitle: "Let's Work Together",
  contactIntro: "Have a project in mind? Let's discuss how I can help bring your ideas to life.",
  responseNote: 'Typically responds within 24 hours',
  footerTagline: 'Building fast, beautiful digital products with precision and purpose.',
};

function mergePortfolioContent(value: Partial<PortfolioContent>): PortfolioContent {
  return {
    ...DEFAULT_PORTFOLIO_CONTENT,
    ...value,
    hero: { ...DEFAULT_PORTFOLIO_CONTENT.hero, ...value.hero },
    services: Array.isArray(value.services) ? value.services : DEFAULT_PORTFOLIO_CONTENT.services,
    servicesIntro: value.servicesIntro ?? DEFAULT_PORTFOLIO_CONTENT.servicesIntro,
    about: { ...DEFAULT_PORTFOLIO_CONTENT.about, ...value.about },
    contact: { ...DEFAULT_PORTFOLIO_CONTENT.contact, ...value.contact },
    stats: { ...DEFAULT_PORTFOLIO_CONTENT.stats, ...value.stats },
    contactTitle: value.contactTitle ?? DEFAULT_PORTFOLIO_CONTENT.contactTitle,
    contactIntro: value.contactIntro ?? DEFAULT_PORTFOLIO_CONTENT.contactIntro,
    responseNote: value.responseNote ?? DEFAULT_PORTFOLIO_CONTENT.responseNote,
    footerTagline: value.footerTagline ?? DEFAULT_PORTFOLIO_CONTENT.footerTagline,
  };
}

export async function fetchSharedPortfolioContent(): Promise<PortfolioContent | null> {
  const response = await fetch('/api/portfolio/content', { cache: 'no-store' });
  if (!response.ok) throw new Error(`Could not load portfolio content (${response.status}).`);
  const result = await response.json() as { content?: Partial<PortfolioContent> | null };
  return result.content ? mergePortfolioContent(result.content) : null;
}

export function readPortfolioContent(): PortfolioContent {
  if (typeof window === 'undefined') return DEFAULT_PORTFOLIO_CONTENT;
  try {
    const stored = window.localStorage.getItem(PORTFOLIO_CONTENT_KEY);
    if (!stored) return DEFAULT_PORTFOLIO_CONTENT;
    return mergePortfolioContent(JSON.parse(stored) as Partial<PortfolioContent>);
  } catch {
    return DEFAULT_PORTFOLIO_CONTENT;
  }
}

export function savePortfolioContent(content: PortfolioContent) {
  window.localStorage.setItem(PORTFOLIO_CONTENT_KEY, JSON.stringify(content));
  window.dispatchEvent(new Event(PORTFOLIO_CONTENT_UPDATED_EVENT));
}
