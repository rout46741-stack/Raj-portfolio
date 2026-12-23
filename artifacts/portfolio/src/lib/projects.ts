export type ProjectStatus = 'Completed' | 'In Progress' | 'Upcoming';

export interface Project {
  id: string;
  title: string;
  category: string;
  tags: string[];
  description: string;
  image: string;
  color: string;
  link: string;
  status: ProjectStatus;
  featured: boolean;
}

export const PROJECTS_STORAGE_KEY = 'raj-portfolio-projects';
export const PROJECTS_UPDATED_EVENT = 'raj-portfolio-projects-updated';

export const DEFAULT_PROJECTS: Project[] = [
  {
    id: 'pickodrop',
    title: 'PickOdrop',
    category: 'Website',
    tags: ['Logistics', 'UI/UX', 'React'],
    description: 'A logistics and drop-shipping platform designed for seamless operations and real-time tracking.',
    image: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?q=80&w=800&auto=format&fit=crop',
    color: 'from-orange-500/20',
    link: 'https://www.linkedin.com/in/raj-kishore-rout',
    status: 'Completed',
    featured: true,
  },
  {
    id: 'glamora',
    title: 'GLAMORA',
    category: 'Mobile App',
    tags: ['Fashion', 'E-Commerce', 'UI/UX'],
    description: 'A fashion marketplace app for clothing and accessories, designed for style-conscious shoppers.',
    image: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?q=80&w=800&auto=format&fit=crop',
    color: 'from-pink-500/20',
    link: 'https://www.linkedin.com/in/raj-kishore-rout',
    status: 'Completed',
    featured: true,
  },
  {
    id: 'studix',
    title: 'studiX',
    category: 'Study App',
    tags: ['AI', 'EdTech', 'SaaS'],
    description: 'An AI-powered study platform helping students learn faster with smart flashcards and summaries.',
    image: 'https://images.unsplash.com/photo-1501504905252-473c47e087f8?q=80&w=800&auto=format&fit=crop',
    color: 'from-purple-500/20',
    link: 'https://www.linkedin.com/in/raj-kishore-rout',
    status: 'Completed',
    featured: true,
  },
];

export async function fetchSharedProjects(): Promise<Project[] | null> {
  const response = await fetch('/api/portfolio/projects', { cache: 'no-store' });
  if (!response.ok) throw new Error(`Could not load portfolio projects (${response.status}).`);
  const result = await response.json() as { projects?: Project[] | null };
  return Array.isArray(result.projects) ? result.projects : null;
}

export function readProjects(): Project[] {
  if (typeof window === 'undefined') return DEFAULT_PROJECTS;
  try {
    const saved = window.localStorage.getItem(PROJECTS_STORAGE_KEY);
    if (!saved) return DEFAULT_PROJECTS;
    const projects: unknown = JSON.parse(saved);
    if (!Array.isArray(projects)) return DEFAULT_PROJECTS;
    return projects.map((project, index) => ({
      ...project,
      featured: typeof project.featured === 'boolean' ? project.featured : index < 3,
    })) as Project[];
  } catch {
    return DEFAULT_PROJECTS;
  }
}

export function saveProjects(projects: Project[]) {
  window.localStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(projects));
  window.dispatchEvent(new Event(PROJECTS_UPDATED_EVENT));
}
