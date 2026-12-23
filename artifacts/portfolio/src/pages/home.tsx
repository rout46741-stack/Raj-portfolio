import React, { useState, useEffect, useRef } from 'react';
import { motion, useInView, AnimatePresence, type Variants } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Code2, MonitorSmartphone, FileSpreadsheet,
  Mail, ArrowRight, Download, Send, Linkedin, Phone, MessageCircle,
  Rocket, Palette, Zap, ExternalLink, ChevronRight, Star, ArrowUp, MapPin, Clock, Briefcase,
  CheckCircle2, AlertCircle, Loader2
} from 'lucide-react';
import { SiGithub } from 'react-icons/si';
import { useToast } from '@/hooks/use-toast';
import { Link } from 'wouter';
import { fetchSharedProjects, PROJECTS_UPDATED_EVENT, readProjects, type Project } from '@/lib/projects';
import { fetchSharedPortfolioContent, PORTFOLIO_CONTENT_UPDATED_EVENT, readPortfolioContent, type PortfolioContent } from '@/lib/portfolio-content';
import SiteNavbar from '@/components/site-navbar';

/* ─── Data ─────────────────────────────────────────── */
const NAV_LINKS = [
  { name: 'Home', href: '#home' },
  { name: 'Services', href: '#services' },
  { name: 'About Me', href: '#about' },
  { name: 'Projects', href: '/projects' },
  { name: 'Contact Me', href: '#contact' },
];

const SERVICE_ICONS = [Code2, Palette, MonitorSmartphone, FileSpreadsheet];

/* ─── Animation Variants ────────────────────────────── */
const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
};
const stagger: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.09 } },
};

/* ─── Counter Hook ──────────────────────────────────── */
function useCounter(target: number, duration = 1400) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  useEffect(() => {
    if (!inView) return;
    let start = 0;
    const step = target / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= target) { setCount(target); clearInterval(timer); }
      else setCount(Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [inView, target, duration]);
  return { count, ref };
}

/* ─── Typewriter Hook ───────────────────────────────── */
function useTypewriter(words: string[], speed = 80, pause = 2000) {
  const [text, setText] = useState('');
  const [wordIdx, setWordIdx] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  useEffect(() => {
    if (words.length === 0) { setText(''); return; }
    const current = words[wordIdx % words.length];
    const timeout = setTimeout(() => {
      if (!isDeleting) {
        setText(current.slice(0, text.length + 1));
        if (text.length + 1 === current.length) setTimeout(() => setIsDeleting(true), pause);
      } else {
        setText(current.slice(0, text.length - 1));
        if (text.length === 0) { setIsDeleting(false); setWordIdx(i => i + 1); }
      }
    }, isDeleting ? speed / 2 : speed);
    return () => clearTimeout(timeout);
  }, [text, isDeleting, wordIdx, words, speed, pause]);
  return text;
}

/* ─── Stat Card ─────────────────────────────────────── */
function StatCard({ value, suffix, label, icon: Icon, color }: {
  value: number; suffix: string; label: string; icon: React.ElementType; color: string;
}) {
  const { count, ref } = useCounter(value);
  return (
    <motion.div
      variants={fadeUp}
      className="relative flex flex-col items-center justify-center p-7 sm:p-9 rounded-2xl bg-card border border-border/50 hover:border-primary/30 transition-all duration-500 group overflow-hidden shimmer-on-hover"
    >
      {/* Top accent bar */}
      <div className={`absolute top-0 left-1/2 -translate-x-1/2 w-16 h-0.5 rounded-full bg-gradient-to-r ${color}`} />
      {/* Hover glow bg */}
      <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

      <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
        <Icon className="h-6 w-6 text-primary" />
      </div>
      <span ref={ref} className="text-5xl sm:text-6xl font-black text-foreground mb-1.5 leading-none stat-glow">
        {count}{suffix}
      </span>
      <span className="text-muted-foreground font-medium text-xs sm:text-sm uppercase tracking-widest text-center">
        {label}
      </span>
    </motion.div>
  );
}

/* ─── Marquee Ticker ─────────────────────────────────── */
function SkillTicker({ skills }: { skills: string[] }) {
  return (
    <div className="relative overflow-hidden py-5 border-y border-border/30 bg-gradient-to-r from-background via-card/50 to-background">
      {/* Left/right fade masks */}
      <div className="absolute left-0 top-0 bottom-0 w-24 bg-gradient-to-r from-background to-transparent z-10 pointer-events-none" />
      <div className="absolute right-0 top-0 bottom-0 w-24 bg-gradient-to-l from-background to-transparent z-10 pointer-events-none" />
      <div className="flex marquee-track whitespace-nowrap">
        {[...skills, ...skills].map((skill, i) => (
          <span key={i} className="inline-flex items-center gap-2 mx-4 sm:mx-6 text-sm font-semibold text-muted-foreground/60 hover:text-primary transition-colors shrink-0">
            <Star className="h-2.5 w-2.5 text-primary/60 fill-primary/40" />
            {skill}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ─── Main Component ─────────────────────────────────── */
export default function Home() {
  const [projects, setProjects] = useState<Project[]>(readProjects);
  const [content, setContent] = useState<PortfolioContent>(readPortfolioContent);
  const [showTop, setShowTop] = useState(false);
  const role = useTypewriter(content.hero.roles);
  const { toast } = useToast();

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
      } catch { /* Keep the local/default content while the API is unavailable. */ }
    };
    void refresh();
    const timer = window.setInterval(() => void refresh(), 5000);
    window.addEventListener('focus', refresh);
    return () => { mounted = false; window.clearInterval(timer); window.removeEventListener('focus', refresh); };
  }, []);

  useEffect(() => {
    const updateContent = () => setContent(readPortfolioContent());
    window.addEventListener(PORTFOLIO_CONTENT_UPDATED_EVENT, updateContent);
    window.addEventListener('storage', updateContent);
    return () => {
      window.removeEventListener(PORTFOLIO_CONTENT_UPDATED_EVENT, updateContent);
      window.removeEventListener('storage', updateContent);
    };
  }, []);

  useEffect(() => {
    let mounted = true;
    const refresh = async () => {
      try {
        const shared = await fetchSharedPortfolioContent();
        if (mounted && shared) setContent(shared);
      } catch { /* Keep the local/default content while the API is unavailable. */ }
    };
    void refresh();
    const timer = window.setInterval(() => void refresh(), 5000);
    window.addEventListener('focus', refresh);
    return () => { mounted = false; window.clearInterval(timer); window.removeEventListener('focus', refresh); };
  }, []);

  /* form state */
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [formStatus, setFormStatus] = useState<'idle' | 'sending' | 'success'>('idle');

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 500);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  /* Form helpers */
  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!form.name.trim()) errors.name = 'Name is required';
    if (!form.email.trim()) errors.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errors.email = 'Enter a valid email';
    if (!form.message.trim()) errors.message = 'Message is required';
    return errors;
  };

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target;
    setForm(prev => ({ ...prev, [id]: value }));
    if (formErrors[id]) setFormErrors(prev => ({ ...prev, [id]: '' }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errors = validateForm();
    if (Object.keys(errors).length) { setFormErrors(errors); return; }
    setFormStatus('sending');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error((data as { error?: string }).error || 'Something went wrong');
      }
      setFormStatus('success');
      toast({ title: '✓ Message sent!', description: 'Thanks for reaching out. I\'ll reply within 24 hours.' });
    } catch (err) {
      setFormStatus('idle');
      toast({ title: 'Failed to send', description: err instanceof Error ? err.message : 'Please try again.', variant: 'destructive' });
    }
  };

  const resetForm = () => {
    setForm({ name: '', email: '', phone: '', subject: '', message: '' });
    setFormErrors({});
    setFormStatus('idle');
  };

  const handleCVDownload = () => {
    const link = document.createElement('a');
    link.href = content.hero.cvUrl.startsWith('/') ? `${import.meta.env.BASE_URL}${content.hero.cvUrl.slice(1)}` : content.hero.cvUrl;
    link.download = 'Raj_Kishore_Rout_CV.pdf';
    link.click();
    toast({ title: '⬇ Downloading CV…', description: 'Raj_Kishore_Rout_CV.pdf is being downloaded.' });
  };

  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden selection:bg-primary/30 selection:text-primary">

      <SiteNavbar />

      <main>
        {/* ══ HERO ════════════════════════════════════════ */}
        <section id="home" className="relative min-h-[100dvh] flex items-center overflow-hidden pt-20 sm:pt-24">

          {/* Multi-layer background */}
          <div className="absolute inset-0 dot-grid opacity-[0.03] pointer-events-none" />
          {/* Radial mesh glow — top left */}
          <div className="absolute -top-20 -left-20 w-[500px] h-[500px] bg-[radial-gradient(ellipse_at_center,rgba(255,106,0,0.12)_0%,transparent_70%)] pointer-events-none" />
          {/* Radial mesh glow — bottom right */}
          <div className="absolute bottom-0 right-0 w-[600px] h-[600px] bg-[radial-gradient(ellipse_at_center,rgba(255,106,0,0.07)_0%,transparent_70%)] pointer-events-none" />
          {/* Center horizontal line */}
          <div className="absolute top-1/2 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/8 to-transparent pointer-events-none" />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 w-full py-10 sm:py-16">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-8 lg:gap-16 items-center">

              {/* ── Left: Text ── */}
              <motion.div
                initial="hidden"
                animate="visible"
                variants={stagger}
                className="flex flex-col order-2 md:order-1 text-center md:text-left items-center md:items-start"
              >
                {/* Available badge */}
                {content.hero.availableForWork && <motion.div variants={fadeUp} className="flex items-center gap-2.5 mb-5 sm:mb-6">
                  <div className="h-px w-6 sm:w-10 bg-gradient-to-r from-primary to-primary/40" />
                  <span className="section-label text-[10px] sm:text-xs tracking-[0.25em]">Available for Work</span>
                  <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-primary animate-pulse shadow-[0_0_8px_rgba(255,106,0,0.8)]" />
                </motion.div>}

                {/* Greeting */}
                <motion.p variants={fadeUp} className="text-muted-foreground text-base sm:text-lg font-medium mb-1.5">
                  {content.hero.greeting}
                </motion.p>

                {/* Name — gradient white → orange */}
                <motion.h1
                  variants={fadeUp}
                  className="text-3xl sm:text-4xl md:text-4xl lg:text-5xl xl:text-[3.75rem] font-black mb-2 sm:mb-3 leading-[1.1] text-gradient"
                >
                  {content.hero.name}
                </motion.h1>

                {/* Typewriter */}
                <motion.div variants={fadeUp} className="mb-5 sm:mb-6 min-h-[44px] sm:min-h-[52px] lg:min-h-[64px]">
                  <h2 className="text-2xl sm:text-3xl md:text-3xl lg:text-4xl xl:text-5xl font-black text-gradient-orange text-glow leading-tight">
                    {role}<span className="cursor-blink text-primary ml-0.5">|</span>
                  </h2>
                </motion.div>

                {/* Description */}
                <motion.p
                  variants={fadeUp}
                  className="text-sm sm:text-base text-muted-foreground max-w-md leading-relaxed mb-7 sm:mb-8 border-l-2 border-primary/40 pl-4 md:pl-4 text-left"
                >
                  {content.hero.description}
                </motion.p>

                {/* CTA Buttons */}
                <motion.div variants={fadeUp} className="flex flex-wrap justify-center md:justify-start gap-3 mb-7 sm:mb-8 w-full">
                  <Button
                    size="lg"
                    className="bg-primary hover:bg-primary/90 text-white shadow-[0_0_30px_rgba(255,106,0,0.5),0_4px_20px_rgba(255,106,0,0.3)] hover:shadow-[0_0_55px_rgba(255,106,0,0.7)] transition-all rounded-full px-7 sm:px-9 h-12 sm:h-13 text-sm sm:text-base font-semibold group relative overflow-hidden"
                    data-testid="button-hero-hire"
                    asChild
                  >
                    <a href="#contact">
                      {content.hero.ctaPrimary}
                      <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                    </a>
                  </Button>
                  <Button
                    size="lg"
                    variant="outline"
                    className="border-border/60 hover:border-primary/50 hover:bg-primary/8 text-foreground rounded-full px-7 sm:px-9 h-12 sm:h-13 text-sm sm:text-base font-semibold transition-all group"
                    data-testid="button-hero-cv"
                    onClick={handleCVDownload}
                  >
                    <Download className="mr-2 h-4 w-4 group-hover:-translate-y-0.5 transition-transform" />
                    {content.hero.ctaSecondary}
                  </Button>
                </motion.div>

                {/* Social + location row */}
                <motion.div variants={fadeUp} className="flex flex-wrap items-center justify-center md:justify-start gap-3 mb-3">
                  {[
                    { href: content.contact.github, icon: SiGithub, label: 'GitHub' },
                    { href: content.contact.linkedin, icon: Linkedin, label: 'LinkedIn' },
                    { href: `mailto:${content.contact.email}`, icon: Mail, label: 'Email' },
                  ].map(({ href, icon: Icon, label }) => (
                    <a
                      key={label}
                      href={href}
                      target={href.startsWith('http') ? '_blank' : undefined}
                      rel="noreferrer"
                      aria-label={label}
                      className="w-9 h-9 rounded-full border border-border/60 flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary/50 hover:bg-primary/8 transition-all"
                    >
                      <Icon className="h-4 w-4" />
                    </a>
                  ))}
                  <div className="h-px w-8 bg-border/50 hidden sm:block" />
                  <span className="hidden sm:flex items-center gap-1.5 text-[10px] text-muted-foreground/60 tracking-widest uppercase">
                    <MapPin className="h-3 w-3" /> {content.contact.location}
                  </span>
                </motion.div>

                {/* Skill pills */}
                <motion.div variants={fadeUp} className="flex flex-wrap justify-center md:justify-start gap-2">
                  {content.hero.skills.map(skill => (
                    <span
                      key={skill}
                      className="px-3 py-1.5 rounded-full text-[10px] sm:text-xs font-semibold bg-card border border-border/60 text-muted-foreground hover:border-primary/40 hover:text-primary transition-all cursor-default"
                    >
                      {skill}
                    </span>
                  ))}
                </motion.div>
              </motion.div>

              {/* ── Right: Avatar ── */}
              <motion.div
                initial={{ opacity: 0, scale: 0.88, y: 24 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.9, ease: 'easeOut', delay: 0.2 }}
                className="relative flex justify-center order-1 md:order-2 md:justify-end"
              >
                {/* Orbit rings */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none hidden sm:flex">
                  <div className="w-[290px] h-[290px] sm:w-[350px] sm:h-[350px] md:w-[370px] md:h-[370px] lg:w-[430px] lg:h-[430px] xl:w-[480px] xl:h-[480px] rounded-full border border-primary/12 absolute orbit" />
                  <div className="w-[240px] h-[240px] sm:w-[290px] sm:h-[290px] md:w-[305px] md:h-[305px] lg:w-[360px] lg:h-[360px] xl:w-[400px] xl:h-[400px] rounded-full border border-primary/18 absolute orbit-reverse" />
                  {/* Orbiting glowing dot */}
                  <div className="absolute w-3 h-3 rounded-full bg-primary shadow-[0_0_14px_rgba(255,106,0,1),0_0_30px_rgba(255,106,0,0.5)]"
                    style={{ top: '50%', left: '50%', transform: 'translate(-50%, -50%) translateY(-165px)' }}
                  />
                  {/* Second orbiting dot (dimmer) */}
                  <div className="absolute w-2 h-2 rounded-full bg-primary/60 shadow-[0_0_8px_rgba(255,106,0,0.6)]"
                    style={{ top: '50%', left: '50%', transform: 'translate(-50%, -50%) translateY(130px)' }}
                  />
                </div>

                {/* Deep glow blob */}
                <div className="absolute w-56 h-56 sm:w-72 sm:h-72 lg:w-96 lg:h-96 bg-primary/20 rounded-full blur-[80px] sm:blur-[100px] z-0" />

                {/* Avatar */}
                <div className="relative z-10 w-52 h-52 sm:w-64 sm:h-64 md:w-[280px] md:h-[280px] lg:w-[330px] lg:h-[330px] xl:w-[380px] xl:h-[380px] rounded-full overflow-hidden border-[3px] border-primary/40 glow-pulse">
                  <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-background/60 z-10" />
                  <img
                    src="/api/profile-photo"
                    alt={content.hero.name}
                    onError={event => { event.currentTarget.src = content.hero.profilePhoto || '/me.jpeg'; }}
                    className="w-full h-full object-cover object-top grayscale hover:grayscale-0 transition-all duration-700 scale-105 hover:scale-100"
                  />
                </div>

                {/* Badge — AI Powered */}
                <motion.div
                  initial={{ opacity: 0, x: 20, y: -10 }}
                  animate={{ opacity: 1, x: 0, y: 0 }}
                  transition={{ delay: 0.9 }}
                  className="absolute top-0 sm:-top-3 right-2 sm:right-0 md:-right-4 lg:-right-8 hidden sm:flex bg-card/90 backdrop-blur-sm border border-primary/20 rounded-2xl px-4 py-3 shadow-[0_8px_40px_rgba(0,0,0,0.5),0_0_0_1px_rgba(255,106,0,0.1)] items-center gap-3 float"
                >
                  <div className="w-9 h-9 rounded-xl bg-primary/15 flex items-center justify-center shrink-0 ring-1 ring-primary/20">
                    <Rocket className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-[10px] text-muted-foreground leading-none mb-0.5">{content.hero.aiBadgeTitle}</p>
                    <p className="text-sm font-bold text-foreground leading-none">{content.hero.aiBadgeValue}</p>
                  </div>
                </motion.div>

                {/* Badge — Projects */}
                <motion.div
                  initial={{ opacity: 0, x: -20, y: 10 }}
                  animate={{ opacity: 1, x: 0, y: 0 }}
                  transition={{ delay: 1.1 }}
                  className="absolute bottom-6 left-2 sm:bottom-4 sm:-left-4 md:-left-6 lg:-left-10 hidden sm:flex bg-card/90 backdrop-blur-sm border border-primary/20 rounded-2xl px-4 py-3 shadow-[0_8px_40px_rgba(0,0,0,0.5),0_0_0_1px_rgba(255,106,0,0.1)] items-center gap-3 float"
                  style={{ animationDelay: '1.5s' }}
                >
                  <div className="w-9 h-9 rounded-xl bg-primary/15 flex items-center justify-center shrink-0 ring-1 ring-primary/20">
                    <Zap className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-[10px] text-muted-foreground leading-none mb-0.5">{content.hero.projectBadgeTitle}</p>
                    <p className="text-sm font-bold text-foreground leading-none">{content.hero.projectBadgeValue}</p>
                  </div>
                </motion.div>
              </motion.div>
            </div>
          </div>

          {/* Scroll indicator */}
          <div className="absolute bottom-6 sm:bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 opacity-50">
            <span className="text-[9px] text-muted-foreground tracking-[0.3em] uppercase">Scroll</span>
            <motion.div
              animate={{ scaleY: [1, 1.4, 1], opacity: [0.4, 1, 0.4] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="w-px h-8 sm:h-10 bg-gradient-to-b from-primary to-transparent"
            />
          </div>
        </section>

        {/* ══ SKILLS TICKER ═══════════════════════════════ */}
        <SkillTicker skills={content.hero.tickerSkills} />

        {/* ══ STATS ═══════════════════════════════════════ */}
        <section className="py-14 sm:py-20 relative">
          <div className="absolute inset-0 bg-gradient-to-b from-card/30 via-card/10 to-transparent pointer-events-none" />
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-60px' }}
              variants={stagger}
              className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5 lg:gap-6"
            >
              <StatCard value={content.stats.projectsBuilt} suffix={content.stats.projectsSuffix} label={content.stats.projectsLabel} icon={Rocket} color="from-primary via-primary/50 to-transparent" />
              <StatCard value={content.stats.websitesDesigned} suffix={content.stats.websitesSuffix} label="Websites Designed" icon={Palette} color="from-primary via-primary/50 to-transparent" />
              <StatCard value={content.stats.aiWorkflow} suffix={content.stats.aiSuffix} label={content.stats.aiLabel} icon={Zap} color="from-primary via-primary/50 to-transparent" />
            </motion.div>
          </div>
        </section>

        <div className="divider-gradient max-w-5xl mx-auto" />

        {/* ══ SERVICES ════════════════════════════════════ */}
        <section id="services" className="py-16 sm:py-20 md:py-24 lg:py-32">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">

            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={stagger}
              className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 sm:gap-6 mb-10 sm:mb-14"
            >
              <div>
                <motion.div variants={fadeUp} className="section-label mb-2 sm:mb-3">
                  <div className="h-px w-5 bg-primary" /> What I Offer
                </motion.div>
                <motion.h2 variants={fadeUp} className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold leading-tight">
                  My <span className="text-gradient-orange">Services</span>
                </motion.h2>
              </div>
              <motion.p variants={fadeUp} className="text-muted-foreground max-w-xs sm:max-w-sm leading-relaxed text-sm sm:text-base">
                {content.servicesIntro}
              </motion.p>
            </motion.div>

            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={stagger}
              className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5"
            >
              {content.services.slice(0, 4).map((service, index) => {
                const ServiceIcon = SERVICE_ICONS[index % SERVICE_ICONS.length];
                return (
                <Link key={service.id} href={service.slug}>
                  <motion.div
                    variants={fadeUp}
                    whileHover={{ y: -7 }}
                    transition={{ type: 'spring', stiffness: 280 }}
                    className="relative p-6 lg:p-7 rounded-2xl bg-card border border-border/50 hover:border-primary/40 transition-all duration-300 group overflow-hidden cursor-pointer shimmer-on-hover block"
                  >
                    {/* Hover gradient fill */}
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/8 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    {/* Corner number */}
                    <div className="absolute top-4 right-4 text-[11px] font-black text-primary/20 font-mono tracking-wider group-hover:text-primary/40 transition-colors">{service.num}</div>
                    {/* Bottom glow line */}
                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-primary/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                    <div className="relative w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center mb-5 group-hover:bg-primary group-hover:shadow-[0_0_25px_rgba(255,106,0,0.5)] transition-all duration-300">
                      <ServiceIcon className="h-5 w-5 text-primary group-hover:text-white transition-colors" />
                    </div>

                    <span className="inline-block px-2 py-0.5 rounded-md text-[10px] font-bold tracking-wider bg-primary/12 text-primary mb-3 border border-primary/15">
                      {service.tag}
                    </span>

                    <h3 className="text-base sm:text-lg font-bold mb-2 text-foreground leading-tight">{service.title}</h3>
                    <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">{service.description}</p>

                    <div className="absolute bottom-5 right-5 w-8 h-8 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center opacity-0 group-hover:opacity-100 group-hover:bg-primary transition-all duration-300 scale-75 group-hover:scale-100">
                      <ArrowRight className="h-3.5 w-3.5 text-primary group-hover:text-white transition-colors" />
                    </div>
                  </motion.div>
                </Link>
              );
              })}
            </motion.div>
            {content.services.length > 4 && (
              <div className="mt-8 flex justify-center">
                <Link href="/services" className="inline-flex items-center gap-2 rounded-full border border-primary/30 px-6 py-3 text-sm font-semibold text-primary transition-colors hover:bg-primary/10">
                  View all services <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            )}
          </div>
        </section>

        <div className="divider-gradient max-w-5xl mx-auto" />

        {/* ══ ABOUT ═══════════════════════════════════════ */}
        <section id="about" className="py-16 sm:py-20 md:py-24 lg:py-32 relative overflow-hidden">
          {/* Background blob */}
          <div className="absolute -right-40 top-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-primary/4 rounded-full blur-[140px] pointer-events-none" />
          <div className="absolute -left-20 bottom-0 w-72 h-72 bg-primary/3 rounded-full blur-[100px] pointer-events-none" />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 relative">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-12 lg:gap-20 items-center">

              {/* Image side */}
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.75, ease: 'easeOut' }}
                className="relative order-2 md:order-1"
              >
                {/* Decorative corner lines */}
                <div className="absolute -top-3 -left-3 w-12 h-12 border-t-2 border-l-2 border-primary/50 rounded-tl-2xl pointer-events-none" />
                <div className="absolute -bottom-3 -right-3 w-12 h-12 border-b-2 border-r-2 border-primary/50 rounded-br-2xl pointer-events-none" />

                <div className="relative rounded-3xl overflow-hidden border border-border/50 aspect-[4/3] sm:aspect-[4/4] md:aspect-[4/5] group shadow-[0_30px_80px_rgba(0,0,0,0.4)]">
                  <img
                    src={content.about.image}
                    alt="About me"
                    className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700 scale-105 group-hover:scale-100"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-background/95 via-background/20 to-transparent" />
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/15 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 mix-blend-overlay" />
                </div>

                {/* Floating years card */}
                <div className="absolute bottom-4 right-4 sm:-bottom-6 sm:-right-6 bg-primary rounded-2xl p-4 sm:p-5 shadow-[0_0_40px_rgba(255,106,0,0.6),0_10px_40px_rgba(255,106,0,0.2)]">
                  <p className="text-3xl sm:text-4xl font-black text-white leading-none">{content.about.experience}</p>
                  <p className="text-[10px] sm:text-xs text-white/80 font-semibold mt-1 uppercase tracking-wider">Year Exp.</p>
                </div>
              </motion.div>

              {/* Text side */}
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={stagger}
                className="order-1 md:order-2"
              >
                <motion.div variants={fadeUp} className="section-label mb-3 sm:mb-4">
                  <div className="h-px w-5 bg-primary" /> {content.about.heading}
                </motion.div>
                <motion.h2 variants={fadeUp} className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold mb-5 sm:mb-6 leading-tight">
                  {content.about.heading}
                </motion.h2>
                <motion.p variants={fadeUp} className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-[15px]">{content.about.para1}</motion.p>
                <motion.p variants={fadeUp} className="text-muted-foreground leading-relaxed mb-7 text-sm sm:text-[15px]">{content.about.para2}</motion.p>

                {/* Skill grid */}
                <motion.div variants={fadeUp} className="flex flex-wrap gap-2 mb-8">
                  {content.about.skills.map(skill => (
                    <span
                      key={skill}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-card border border-border/60 text-muted-foreground hover:border-primary/50 hover:text-primary hover:bg-primary/5 transition-all cursor-default"
                    >
                      {skill}
                    </span>
                  ))}
                </motion.div>

                <motion.div variants={fadeUp} className="flex flex-wrap gap-3">
                  <Button
                    className="rounded-full px-6 bg-primary hover:bg-primary/90 text-white shadow-[0_0_25px_rgba(255,106,0,0.4)] hover:shadow-[0_0_45px_rgba(255,106,0,0.6)] transition-all font-semibold"
                    asChild
                  >
                    <a href="#contact">Let's Talk</a>
                  </Button>
                  <Button
                    variant="outline"
                    className="rounded-full px-6 border-border/60 hover:border-primary/40 text-muted-foreground hover:text-foreground transition-all"
                    onClick={handleCVDownload}
                  >
                    <Download className="mr-2 h-3.5 w-3.5" /> Resume
                  </Button>
                </motion.div>
              </motion.div>
            </div>
          </div>
        </section>

        <div className="divider-gradient max-w-5xl mx-auto" />

        {/* ══ FEATURED PROJECTS ══════════════════════════ */}
        <section id="featured-projects" className="py-16 sm:py-20 md:py-24 lg:py-28">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 mb-9 sm:mb-12">
              <div>
                <div className="section-label mb-2 sm:mb-3"><div className="h-px w-5 bg-primary" /> Featured work</div>
                <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold">A few <span className="text-gradient-orange">projects</span></h2>
              </div>
              <Link href="/projects" className="inline-flex items-center gap-2 text-sm font-bold text-primary hover:gap-3 transition-all w-fit">View all projects <ArrowRight className="h-4 w-4" /></Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
              {projects.filter(project => project.featured).slice(0, 3).map(project => (
                <motion.article key={project.id} whileHover={{ y: -5 }} className="group flex flex-col overflow-hidden rounded-2xl border border-border/50 bg-card transition-colors hover:border-primary/40">
                  <div className="relative aspect-video overflow-hidden bg-muted">
                    {project.image ? <img src={project.image} alt={project.title} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" /> : <div className="flex h-full items-center justify-center"><Briefcase className="h-10 w-10 text-primary/50" /></div>}
                    <div className="absolute inset-0 bg-gradient-to-t from-card via-card/10 to-transparent" />
                    <span className="absolute left-3 top-3 rounded-full border border-white/10 bg-black/70 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white">{project.category}</span>
                    <span className={`absolute bottom-3 left-3 rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${project.status === 'Completed' ? 'bg-emerald-950/80 text-emerald-300 border-emerald-400/20' : project.status === 'In Progress' ? 'bg-amber-950/80 text-amber-300 border-amber-400/20' : 'bg-sky-950/80 text-sky-300 border-sky-400/20'}`}>{project.status}</span>
                  </div>
                  <div className="flex flex-1 flex-col p-5 sm:p-6">
                    <div className="mb-3 flex flex-wrap gap-1.5">{project.tags.map(tag => <span key={tag} className="rounded-md border border-primary/15 bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">{tag}</span>)}</div>
                    <h3 className="mb-2 text-lg font-bold leading-snug transition-colors group-hover:text-primary sm:text-xl">{project.title}</h3>
                    <p className="mb-5 flex-1 text-sm leading-relaxed text-muted-foreground">{project.description}</p>
                    {project.link && <a href={project.link} target="_blank" rel="noreferrer" className="inline-flex w-fit items-center gap-2 text-sm font-bold text-primary transition-all hover:gap-3">View Project <ExternalLink className="h-4 w-4" /></a>}
                  </div>
                </motion.article>
              ))}
            </div>
          </div>
        </section>

        <div className="divider-gradient max-w-5xl mx-auto" />

        {/* ══ CONTACT ═════════════════════════════════════ */}
        <section id="contact" className="py-16 sm:py-20 md:py-24 lg:py-32 relative overflow-hidden">
          {/* Background */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_100%,rgba(255,106,0,0.06),transparent)] pointer-events-none" />
          <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-primary/4 rounded-full blur-[160px] pointer-events-none" />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 relative">

            {/* Header */}
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={stagger}
              className="text-center mb-12 sm:mb-16"
            >
              <motion.div variants={fadeUp} className="section-label justify-center mb-4">
                <div className="h-px w-8 bg-gradient-to-r from-transparent to-primary" />
                Get In Touch
                <div className="h-px w-8 bg-gradient-to-l from-transparent to-primary" />
              </motion.div>
              <motion.h2 variants={fadeUp} className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold mb-4">
                {content.contactTitle}
              </motion.h2>
              <motion.p variants={fadeUp} className="text-muted-foreground max-w-xl mx-auto leading-relaxed text-sm sm:text-base mb-5">
                {content.contactIntro}
              </motion.p>
              <motion.div variants={fadeUp} className="flex justify-center">
                <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-xs font-semibold text-primary">
                  <Clock className="h-3 w-3" /> {content.responseNote}
                </span>
              </motion.div>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 lg:gap-8 items-stretch">

              {/* Info */}
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={stagger}
                className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4 lg:h-full"
              >
                {[
                  { href: `mailto:${content.contact.email}`, Icon: Mail, label: 'Email Me', value: content.contact.email },
                  { href: `https://wa.me/${content.contact.phone.replace(/[^0-9]/g, '')}`, Icon: MessageCircle, label: 'WhatsApp', value: content.contact.phone },
                  { href: `tel:${content.contact.phone.replace(/\s/g, '')}`, Icon: Phone, label: 'Call Me', value: content.contact.phone },
                  { href: content.contact.linkedin, Icon: Linkedin, label: 'LinkedIn', value: content.hero.name },
                  { href: content.contact.github, Icon: SiGithub, label: 'GitHub', value: content.contact.github.split('/').filter(Boolean).pop() || 'GitHub' },
                ].map(({ href, Icon, label, value }) => (
                  <motion.a
                    key={label}
                    variants={fadeUp}
                    href={href}
                    target={href.startsWith('http') ? '_blank' : undefined}
                    rel="noreferrer"
                    className="flex items-center gap-4 p-4 sm:p-5 rounded-2xl bg-card border border-border/50 hover:border-primary/40 hover:bg-primary/4 transition-all duration-300 group shimmer-on-hover min-h-[88px]"
                  >
                    <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center shrink-0 group-hover:bg-primary group-hover:shadow-[0_0_20px_rgba(255,106,0,0.4)] transition-all">
                      <Icon className="h-5 w-5 text-primary group-hover:text-white transition-colors" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] text-muted-foreground mb-0.5 font-semibold uppercase tracking-wider">{label}</p>
                      <p className="text-sm font-bold text-foreground truncate">{value}</p>
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted-foreground/40 group-hover:text-primary group-hover:translate-x-0.5 transition-all shrink-0" />
                  </motion.a>
                ))}

                {/* Availability card */}
                <motion.div
                  variants={fadeUp}
                  className="hidden lg:flex flex-col gap-3 p-5 rounded-2xl bg-gradient-to-br from-primary/12 to-primary/4 border border-primary/25 min-h-[162px] justify-between"
                >
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-primary animate-pulse shadow-[0_0_8px_rgba(255,106,0,0.8)]" />
                    <span className="text-xs font-bold text-primary uppercase tracking-widest">Available Now</span>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Based in <span className="text-primary font-semibold">Odisha, India</span> — Available for freelance and full-time opportunities.
                  </p>
                  <div className="flex gap-1.5 mt-1">
                    {['Freelance', 'Full-time', 'Remote'].map(t => (
                      <span key={t} className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-primary/15 text-primary border border-primary/20">{t}</span>
                    ))}
                  </div>
                </motion.div>
              </motion.div>

              {/* Form */}
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, ease: 'easeOut', delay: 0.1 }}
                className="lg:col-span-3 h-full"
              >
                <div className="bg-card border border-border/50 rounded-3xl p-6 sm:p-8 lg:p-10 shadow-[0_30px_80px_rgba(0,0,0,0.4),0_0_0_1px_rgba(255,106,0,0.05)] h-full">
                  <div className="flex items-start gap-4 mb-7 pb-6 border-b border-border/30">
                    <div className="w-1 h-10 rounded-full bg-gradient-to-b from-primary to-primary/20 shrink-0 mt-0.5" />
                    <div>
                      <h3 className="text-lg sm:text-xl font-bold text-foreground leading-tight">Send me a message</h3>
                      <p className="text-xs text-muted-foreground mt-1">Fill in the form and I'll get back to you within 24 hours.</p>
                    </div>
                    <div className="ml-auto shrink-0 flex items-center gap-1.5 px-3 py-1 rounded-full bg-green-500/10 border border-green-500/20">
                      <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                      <span className="text-[10px] font-bold text-green-400 uppercase tracking-wider">Online</span>
                    </div>
                  </div>
                  <AnimatePresence mode="wait">
                    {formStatus === 'success' ? (
                      <motion.div
                        key="success"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        className="flex flex-col items-center justify-center gap-5 py-12 text-center"
                      >
                        <div className="w-16 h-16 rounded-full bg-green-500/15 border border-green-500/30 flex items-center justify-center">
                          <CheckCircle2 className="h-8 w-8 text-green-400" />
                        </div>
                        <div>
                          <h4 className="text-lg font-bold text-foreground mb-1">Message Sent!</h4>
                          <p className="text-sm text-muted-foreground max-w-xs">Thanks for reaching out. I'll get back to you within 24 hours.</p>
                        </div>
                        <Button variant="outline" onClick={resetForm} className="rounded-full border-border/60 hover:border-primary/40 text-sm">
                          Send another message
                        </Button>
                      </motion.div>
                    ) : (
                      <motion.form key="form" onSubmit={handleSubmit} className="space-y-4 sm:space-y-5" noValidate>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                          <div className="space-y-1.5">
                            <label htmlFor="name" className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Your Name *</label>
                            <Input
                              id="name" value={form.name} onChange={handleFormChange}
                              placeholder="John Doe"
                              className={`bg-background/60 border-border/50 focus-visible:ring-primary focus-visible:border-primary/60 h-11 rounded-xl text-sm transition-colors ${formErrors.name ? 'border-red-500/60 focus-visible:ring-red-500/40' : ''}`}
                              data-testid="input-contact-name"
                            />
                            {formErrors.name && <p className="text-xs text-red-400 flex items-center gap-1"><AlertCircle className="h-3 w-3" />{formErrors.name}</p>}
                          </div>
                          <div className="space-y-1.5">
                            <label htmlFor="email" className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Email Address *</label>
                            <Input
                              id="email" type="email" value={form.email} onChange={handleFormChange}
                              placeholder="john@example.com"
                              className={`bg-background/60 border-border/50 focus-visible:ring-primary focus-visible:border-primary/60 h-11 rounded-xl text-sm transition-colors ${formErrors.email ? 'border-red-500/60 focus-visible:ring-red-500/40' : ''}`}
                              data-testid="input-contact-email"
                            />
                            {formErrors.email && <p className="text-xs text-red-400 flex items-center gap-1"><AlertCircle className="h-3 w-3" />{formErrors.email}</p>}
                          </div>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                          <div className="space-y-1.5">
                            <label htmlFor="phone" className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Phone Number</label>
                            <Input id="phone" type="tel" value={form.phone} onChange={handleFormChange} placeholder="+91 98765 43210" className="bg-background/60 border-border/50 focus-visible:ring-primary focus-visible:border-primary/60 h-11 rounded-xl text-sm transition-colors" data-testid="input-contact-phone" />
                          </div>
                          <div className="space-y-1.5">
                            <label htmlFor="subject" className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Subject</label>
                            <Input id="subject" value={form.subject} onChange={handleFormChange} placeholder="Project Inquiry" className="bg-background/60 border-border/50 focus-visible:ring-primary focus-visible:border-primary/60 h-11 rounded-xl text-sm transition-colors" data-testid="input-contact-subject" />
                          </div>
                        </div>
                        <div className="space-y-1.5">
                          <label htmlFor="message" className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Message *</label>
                          <Textarea
                            id="message" value={form.message} onChange={handleFormChange}
                            placeholder="Tell me about your project, timeline, and goals..."
                            className={`bg-background/60 border-border/50 focus-visible:ring-primary focus-visible:border-primary/60 min-h-[130px] resize-none rounded-xl text-sm transition-colors ${formErrors.message ? 'border-red-500/60 focus-visible:ring-red-500/40' : ''}`}
                            data-testid="textarea-contact-message"
                          />
                          {formErrors.message && <p className="text-xs text-red-400 flex items-center gap-1"><AlertCircle className="h-3 w-3" />{formErrors.message}</p>}
                        </div>
                        <Button
                          type="submit"
                          disabled={formStatus === 'sending'}
                          className="w-full bg-primary hover:bg-primary/90 text-white h-12 rounded-xl font-bold shadow-[0_0_25px_rgba(255,106,0,0.4)] hover:shadow-[0_0_50px_rgba(255,106,0,0.65)] transition-all text-sm sm:text-base group disabled:opacity-70 disabled:cursor-not-allowed"
                          data-testid="button-contact-submit"
                        >
                          {formStatus === 'sending' ? (
                            <><Loader2 className="mr-2.5 h-4 w-4 animate-spin" /> Sending…</>
                          ) : (
                            <>Send Message <Send className="ml-2.5 h-4 w-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" /></>
                          )}
                        </Button>
                      </motion.form>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            </div>
          </div>
        </section>
      </main>

      {/* ══ FOOTER ══════════════════════════════════════ */}
      <footer className="border-t border-border/30 pt-10 pb-8 sm:pb-10 bg-card/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
          {/* Top row */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6 mb-8 pb-8 border-b border-border/20">
            <a href="#home" className="flex items-center gap-0.5 group">
              <span className="text-2xl font-black text-primary group-hover:text-glow transition-all">RKR</span>
              <span className="text-2xl font-black text-foreground">.</span>
            </a>
            <p className="text-xs text-muted-foreground/70 text-center max-w-xs leading-relaxed">
              {content.footerTagline}
            </p>
            <div className="flex items-center gap-2.5">
              {[
                { href: content.contact.github, icon: SiGithub, label: 'GitHub' },
                { href: content.contact.linkedin, icon: Linkedin, label: 'LinkedIn' },
                { href: `mailto:${content.contact.email}`, icon: Mail, label: 'Email' },
                { href: `tel:${content.contact.phone.replace(/\s/g, '')}`, icon: Phone, label: 'Phone' },
              ].map(({ href, icon: Icon, label }) => (
                <a
                  key={label}
                  href={href}
                  target={href.startsWith('http') ? '_blank' : undefined}
                  rel="noreferrer"
                  aria-label={label}
                  className="w-9 h-9 rounded-full border border-border/50 flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary/50 hover:bg-primary/8 transition-all"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Bottom row */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-xs text-muted-foreground/60 text-center">
              © {new Date().getFullYear()} {content.hero.name} · Crafted with precision & passion.
            </p>
            <div className="flex items-center flex-wrap justify-center gap-4 sm:gap-5">
              {NAV_LINKS.slice(1).map(link => (
                <a key={link.name} href={link.href} className="text-xs text-muted-foreground/60 hover:text-primary transition-colors">
                  {link.name}
                </a>
              ))}
            </div>
          </div>
        </div>
      </footer>

      {/* ══ BACK TO TOP ══════════════════════════════════ */}
      {showTop && (
        <motion.button
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="fixed bottom-6 right-6 z-50 w-11 h-11 rounded-full bg-primary/90 hover:bg-primary text-white flex items-center justify-center shadow-[0_0_20px_rgba(255,106,0,0.5)] hover:shadow-[0_0_35px_rgba(255,106,0,0.7)] transition-all backdrop-blur-sm"
          aria-label="Back to top"
        >
          <ArrowUp className="h-4 w-4" />
        </motion.button>
      )}
    </div>
  );
}
