import { useEffect, useState } from 'react';
import { Link, useParams } from 'wouter';
import { motion, type Variants } from 'framer-motion';
import {
  ArrowRight, CheckCircle2, Code2, Layers3, MessageCircle, MousePointer2,
  Palette, Sparkles, Target, Zap,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import SiteNavbar from '@/components/site-navbar';
import NotFound from '@/pages/not-found';
import { fetchSharedPortfolioContent, PORTFOLIO_CONTENT_UPDATED_EVENT, readPortfolioContent, type PortfolioContent } from '@/lib/portfolio-content';

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
};
const stagger: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
};

const FEATURES = [
  { icon: Target, title: 'Built Around Your Goals', desc: 'A focused scope shaped around your audience, priorities, and the result you want.' },
  { icon: Palette, title: 'Thoughtful Design', desc: 'A polished visual direction that feels consistent with your brand and easy to use.' },
  { icon: Layers3, title: 'Responsive by Design', desc: 'A considered experience for phones, tablets, and desktop screens.' },
  { icon: CheckCircle2, title: 'Quality Checked', desc: 'Careful reviews of the details, interactions, and final presentation.' },
  { icon: Sparkles, title: 'Made to Stand Out', desc: 'Clear messaging and visual details that help your service or product feel memorable.' },
  { icon: MessageCircle, title: 'Collaborative Delivery', desc: 'A straightforward review process with room for your feedback along the way.' },
];

const PROCESS = [
  { title: 'Discovery & Brief', desc: 'We define your goals, audience, and the most important requirements for the project.' },
  { title: 'Plan & Direction', desc: 'I shape the structure and visual approach so we have a clear path before building.' },
  { title: 'Create & Review', desc: 'I develop the work in focused steps and share progress for your feedback.' },
  { title: 'Polish & Handoff', desc: 'We refine the final details, check the result, and prepare everything for delivery.' },
];

const DELIVERABLES = ['A clear project scope', 'Responsive final result', 'Review and refinement', 'Ready-to-use delivery'];

export default function ServiceDetail() {
  const { slug = '' } = useParams<{ slug: string }>();
  const [content, setContent] = useState<PortfolioContent>(readPortfolioContent);
  const [failedServicePhoto, setFailedServicePhoto] = useState('');

  useEffect(() => {
    let mounted = true;
    const refresh = async () => {
      try {
        const shared = await fetchSharedPortfolioContent();
        if (mounted && shared) setContent(shared);
      } catch { /* Keep the cached content when the API is unavailable. */ }
    };
    void refresh();
    window.addEventListener(PORTFOLIO_CONTENT_UPDATED_EVENT, refresh);
    window.scrollTo(0, 0);
    return () => {
      mounted = false;
      window.removeEventListener(PORTFOLIO_CONTENT_UPDATED_EVENT, refresh);
    };
  }, []);

  const service = content.services.find(item => item.slug.replace(/\/$/, '').split('/').pop() === slug);
  if (!service) return <NotFound />;
  const servicePhotoLoaded = Boolean(service.image && failedServicePhoto !== service.image);

  const titleWords = service.title.trim().split(/\s+/);
  const accentTitle = titleWords.pop() ?? service.title;
  const leadTitle = titleWords.join(' ');

  return (
    <div className="min-h-screen overflow-x-hidden bg-background text-foreground selection:bg-primary/30 selection:text-primary">
      <SiteNavbar />
      <main className="pt-24">
        {/* Hero */}
        <section className="relative overflow-hidden py-20 sm:py-28">
          <div className="pointer-events-none absolute inset-0 dot-grid opacity-[0.03]" />
          <div className="pointer-events-none absolute -left-20 -top-20 h-[500px] w-[500px] bg-[radial-gradient(ellipse_at_center,rgba(255,106,0,0.12)_0%,transparent_70%)]" />
          <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-10">
            <motion.div initial="hidden" animate="visible" variants={stagger}>
              <motion.div variants={fadeUp} className="mb-6 flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-primary/20 bg-primary/15"><Code2 className="h-5 w-5 text-primary" /></div>
                <span className="text-xs font-bold uppercase tracking-[0.25em] text-primary">Service {service.num}</span>
              </motion.div>
              <motion.span variants={fadeUp} className="mb-5 inline-flex rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-bold text-primary">{service.tag}</motion.span>
              <motion.h1 variants={fadeUp} className="mb-6 text-4xl font-black leading-[1.05] sm:text-5xl md:text-6xl">
                {leadTitle && <>{leadTitle}{' '}</>}
                <span className="bg-gradient-to-r from-primary to-orange-400 bg-clip-text text-transparent">{accentTitle}</span>
              </motion.h1>
              <motion.p variants={fadeUp} className="mb-10 max-w-2xl border-l-2 border-primary/40 pl-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
                {service.description}
              </motion.p>
              <motion.div variants={fadeUp} className="flex flex-wrap gap-3">
                <Button asChild className="h-12 rounded-full bg-primary px-8 font-semibold text-white shadow-[0_0_30px_rgba(255,106,0,0.35)] transition-all hover:bg-primary/90">
                  <Link href="/#contact">Hire Me <ArrowRight className="ml-2 inline h-4 w-4" /></Link>
                </Button>
                <Button asChild variant="outline" className="h-12 rounded-full border-border/60 px-8 text-muted-foreground transition-all hover:border-primary/40 hover:bg-primary/5 hover:text-foreground">
                  <Link href="/projects">View My Work</Link>
                </Button>
              </motion.div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30, scale: 0.96 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
              className="relative w-full lg:justify-self-end"
            >
              <div className="absolute inset-0 rounded-3xl bg-primary/20 blur-[60px]" />
              <div className="relative ml-auto flex aspect-[4/3] w-full max-w-[560px] items-center justify-center overflow-hidden rounded-3xl border border-primary/20 bg-card shadow-[0_30px_80px_rgba(0,0,0,0.5)]">
                {servicePhotoLoaded && <img src={service.image} alt={service.title} onError={() => setFailedServicePhoto(service.image ?? '')} className="absolute inset-0 z-10 h-full w-full object-cover" />}
                {servicePhotoLoaded && <div className="absolute inset-0 z-20 bg-gradient-to-t from-black/60 via-transparent to-black/10" />}
                <div className={`absolute inset-0 bg-[radial-gradient(ellipse_at_65%_35%,rgba(255,106,0,0.2),transparent_55%)] ${servicePhotoLoaded ? 'hidden' : ''}`} />
                <div className={`absolute inset-5 rounded-2xl border border-white/[0.06] ${servicePhotoLoaded ? 'hidden' : ''}`} />
                <div className={`absolute left-8 top-8 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.25em] text-white/40 ${servicePhotoLoaded ? 'hidden' : ''}`}><span className="h-2 w-2 rounded-full bg-primary" /> Project overview</div>
                <div className={`relative px-8 text-center ${servicePhotoLoaded ? 'hidden' : ''}`}>
                  <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-3xl border border-primary/25 bg-primary/10 shadow-[0_0_45px_rgba(255,106,0,0.16)]"><MousePointer2 className="h-9 w-9 text-primary" /></div>
                  <p className="mb-2 font-mono text-xs font-bold uppercase tracking-[0.3em] text-primary">{service.num} / {service.tag}</p>
                  <p className="max-w-sm text-2xl font-black text-foreground sm:text-3xl">{service.title}</p>
                  <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">A thoughtful, tailored solution from first idea to final delivery.</p>
                </div>
                <div className={`absolute bottom-7 right-7 rounded-xl border border-primary/20 bg-background/80 px-4 py-3 backdrop-blur-sm ${servicePhotoLoaded ? 'hidden' : ''}`}>
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Made for</p>
                  <p className="mt-1 text-sm font-bold text-foreground">Your next big idea</p>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Features */}
        <section className="py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
              <motion.div variants={fadeUp} className="mb-3 flex items-center gap-2"><div className="h-px w-5 bg-primary" /><span className="text-xs font-bold uppercase tracking-[0.2em] text-primary">What You Get</span></motion.div>
              <motion.h2 variants={fadeUp} className="mb-10 text-2xl font-bold sm:mb-14 sm:text-3xl md:text-4xl">Everything You <span className="bg-gradient-to-r from-primary to-orange-400 bg-clip-text text-transparent">Need</span></motion.h2>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {FEATURES.map(({ icon: Icon, title, desc }) => (
                  <motion.div key={title} variants={fadeUp} className="group rounded-2xl border border-border/50 bg-card p-6 transition-all duration-300 hover:border-primary/40 hover:bg-primary/3">
                    <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 transition-all duration-300 group-hover:bg-primary group-hover:shadow-[0_0_20px_rgba(255,106,0,0.4)]"><Icon className="h-5 w-5 text-primary transition-colors group-hover:text-white" /></div>
                    <h3 className="mb-1.5 font-bold text-foreground">{title}</h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">{desc}</p>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </section>

        {/* Process */}
        <section className="bg-card/20 py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
              <motion.div variants={fadeUp} className="mb-3 flex items-center gap-2"><div className="h-px w-5 bg-primary" /><span className="text-xs font-bold uppercase tracking-[0.2em] text-primary">How It Works</span></motion.div>
              <motion.h2 variants={fadeUp} className="mb-10 text-2xl font-bold sm:mb-14 sm:text-3xl md:text-4xl">My <span className="bg-gradient-to-r from-primary to-orange-400 bg-clip-text text-transparent">Process</span></motion.h2>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                {PROCESS.map((step, index) => (
                  <motion.div key={step.title} variants={fadeUp} className="group relative overflow-hidden rounded-2xl border border-border/50 bg-card p-6 transition-all duration-300 hover:border-primary/30 sm:p-8">
                    <div className="absolute right-5 top-4 font-mono text-5xl font-black text-primary/8 transition-colors group-hover:text-primary/15">{String(index + 1).padStart(2, '0')}</div>
                    <div className="mb-3 flex items-center gap-3"><CheckCircle2 className="h-4 w-4 shrink-0 text-primary" /><h3 className="font-bold text-foreground">{step.title}</h3></div>
                    <p className="pl-7 text-sm leading-relaxed text-muted-foreground">{step.desc}</p>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </section>

        {/* Deliverables */}
        <section className="py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
              <motion.div variants={fadeUp} className="mb-3 flex items-center gap-2"><div className="h-px w-5 bg-primary" /><span className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Deliverables</span></motion.div>
              <motion.h2 variants={fadeUp} className="mb-8 text-2xl font-bold sm:text-3xl md:text-4xl">What You'll <span className="bg-gradient-to-r from-primary to-orange-400 bg-clip-text text-transparent">Receive</span></motion.h2>
              <motion.div variants={fadeUp} className="flex flex-wrap gap-3">
                {DELIVERABLES.map(item => <span key={item} className="inline-flex items-center gap-1.5 rounded-full border border-border/60 bg-card px-4 py-2 text-sm font-semibold text-muted-foreground transition-all hover:border-primary/50 hover:bg-primary/5 hover:text-primary"><CheckCircle2 className="h-3.5 w-3.5 text-primary" />{item}</span>)}
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* CTA */}
        <section className="relative overflow-hidden py-20 sm:py-28">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_100%,rgba(255,106,0,0.1),transparent)]" />
          <div className="relative mx-auto max-w-3xl px-4 text-center sm:px-6">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
              <motion.div variants={fadeUp} className="mb-4 flex justify-center"><span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-primary"><Zap className="h-3 w-3" /> Available Now</span></motion.div>
              <motion.h2 variants={fadeUp} className="mb-5 text-3xl font-black leading-tight sm:text-4xl md:text-5xl">Ready to start your <span className="bg-gradient-to-r from-primary to-orange-400 bg-clip-text text-transparent">next project?</span></motion.h2>
              <motion.p variants={fadeUp} className="mb-8 text-base leading-relaxed text-muted-foreground sm:text-lg">Let's talk about {service.title.toLowerCase()} and build something that fits your goals.</motion.p>
              <motion.div variants={fadeUp}><Button asChild className="h-12 rounded-full bg-primary px-10 font-semibold text-white shadow-[0_0_30px_rgba(255,106,0,0.5)] transition-all hover:bg-primary/90"><Link href="/#contact">Get In Touch <ArrowRight className="ml-2 inline h-4 w-4" /></Link></Button></motion.div>
            </motion.div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border/30 bg-card/20 py-6">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 sm:flex-row sm:px-6 lg:px-10">
          <p className="text-xs text-muted-foreground/60">© {new Date().getFullYear()} {content.hero.name}</p>
          <Link href="/#services" className="text-xs text-muted-foreground/60 transition-colors hover:text-primary">← All Services</Link>
        </div>
      </footer>
    </div>
  );
}
