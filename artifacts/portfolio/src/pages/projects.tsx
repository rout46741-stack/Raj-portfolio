import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Briefcase, ExternalLink } from 'lucide-react';
import { Link } from 'wouter';
import { fetchSharedProjects, PROJECTS_UPDATED_EVENT, readProjects, type Project, type ProjectStatus } from '@/lib/projects';
import SiteNavbar from '@/components/site-navbar';

type ProjectFilter = 'All' | ProjectStatus;

const statusStyles: Record<ProjectStatus, string> = {
  Completed: 'bg-emerald-950/80 text-emerald-300 border-emerald-400/20',
  'In Progress': 'bg-amber-950/80 text-amber-300 border-amber-400/20',
  Upcoming: 'bg-sky-950/80 text-sky-300 border-sky-400/20',
};

function ProjectCard({ project, index }: { project: Project; index: number }) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.45, delay: index * 0.06 }}
      whileHover={{ y: -5 }}
      className="group flex flex-col overflow-hidden rounded-2xl border border-border/50 bg-card transition-colors hover:border-primary/40"
    >
      <div className="relative aspect-video overflow-hidden bg-muted">
        {project.image ? (
          <img src={project.image} alt={project.title} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
        ) : (
          <div className="flex h-full items-center justify-center"><Briefcase className="h-10 w-10 text-primary/50" /></div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-card via-card/10 to-transparent" />
        <span className="absolute left-3 top-3 rounded-full border border-white/10 bg-black/70 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white">{project.category}</span>
        <span className={`absolute bottom-3 left-3 rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider backdrop-blur-sm ${statusStyles[project.status]}`}>
          {project.status}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="mb-3 flex flex-wrap gap-1.5">
          {project.tags.map(tag => <span key={tag} className="rounded-md border border-primary/15 bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">{tag}</span>)}
        </div>
        <h2 className="mb-2 text-lg font-bold leading-snug transition-colors group-hover:text-primary sm:text-xl">{project.title}</h2>
        <p className="mb-5 flex-1 text-sm leading-relaxed text-muted-foreground">{project.description}</p>
        {project.link && (
          <a href={project.link} target="_blank" rel="noreferrer" className="inline-flex w-fit items-center gap-2 text-sm font-bold text-primary transition-all hover:gap-3">
            View Project <ExternalLink className="h-4 w-4" />
          </a>
        )}
      </div>
    </motion.article>
  );
}

export default function Projects() {
  const [projects, setProjects] = useState<Project[]>(readProjects);
  const [filter, setFilter] = useState<ProjectFilter>('All');

  useEffect(() => {
    const updateProjects = () => setProjects(readProjects());
    window.addEventListener(PROJECTS_UPDATED_EVENT, updateProjects);
    window.addEventListener('storage', updateProjects);
    return () => {
      window.removeEventListener(PROJECTS_UPDATED_EVENT, updateProjects);
      window.removeEventListener('storage', updateProjects);
    };
  }, []);

  useEffect(() => {
    let mounted = true;
    const refresh = async () => {
      try {
        const shared = await fetchSharedProjects();
        if (mounted && shared) setProjects(shared);
      } catch { /* Keep the local/default projects while the API is unavailable. */ }
    };
    void refresh();
    const timer = window.setInterval(() => void refresh(), 5000);
    window.addEventListener('focus', refresh);
    return () => { mounted = false; window.clearInterval(timer); window.removeEventListener('focus', refresh); };
  }, []);

  const visibleProjects = projects.filter(project => filter === 'All' || project.status === filter);

  return (
    <div className="min-h-screen overflow-x-hidden bg-background text-foreground selection:bg-primary/30 selection:text-primary">
      <SiteNavbar />

      <main className="mx-auto max-w-7xl px-4 pb-20 pt-24 sm:px-6 sm:pt-28 lg:px-10 lg:pt-32">
        <Link href="/" className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"><ArrowLeft className="h-4 w-4" /> Back to home</Link>

        <div className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-primary"><span className="h-px w-6 bg-primary" /> Selected work</div>
            <h1 className="text-4xl font-black sm:text-5xl lg:text-6xl">My <span className="text-gradient-orange">Projects</span></h1>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">Explore completed work, projects in progress, and what’s coming next.</p>
        </div>

        <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label="Filter projects by status">
          {(['All', 'Completed', 'In Progress', 'Upcoming'] as const).map(status => {
            const selected = filter === status;
            const count = status === 'All' ? projects.length : projects.filter(project => project.status === status).length;
            return <button key={status} type="button" onClick={() => setFilter(status)} aria-pressed={selected}
              className={`rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${selected ? 'border-primary bg-primary text-white' : 'border-border/60 bg-card/50 text-muted-foreground hover:border-primary/50 hover:text-foreground'}`}>
              {status} <span className={selected ? 'text-white/70' : 'text-muted-foreground/70'}>({count})</span>
            </button>;
          })}
        </div>

        {visibleProjects.length ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 sm:gap-6">
            {visibleProjects.map((project, index) => <ProjectCard key={project.id} project={project} index={index} />)}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-border/70 bg-card/30 px-6 py-16 text-center">
            <Briefcase className="mx-auto mb-4 h-8 w-8 text-primary/70" />
            <h2 className="mb-2 text-lg font-bold">No {filter === 'All' ? '' : `${filter.toLowerCase()} `}projects yet</h2>
            <p className="mx-auto max-w-sm text-sm text-muted-foreground">Projects added in the admin page will appear here.</p>
          </div>
        )}

        <div className="mt-12 border-t border-border/30 pt-6">
          <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground transition-colors hover:text-primary">Return to portfolio <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </main>
    </div>
  );
}
