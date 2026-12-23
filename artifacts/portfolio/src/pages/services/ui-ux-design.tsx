import { useEffect } from 'react';
import SiteNavbar from '@/components/site-navbar';
import { motion, type Variants } from 'framer-motion';
import { Link } from 'wouter';
import {
  Palette, CheckCircle2, ArrowRight, Zap,
  Eye, MousePointer2, Layout, Layers, Wand2, Users
} from 'lucide-react';
import { Button } from '@/components/ui/button';

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
};
const stagger: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
};

const FEATURES = [
  { icon: Eye, title: 'User-Centred Design', desc: 'Every decision is rooted in how real users think, feel, and navigate.' },
  { icon: Layout, title: 'Wireframes & Flows', desc: 'Clear, structured layouts planned before any visual work begins.' },
  { icon: Wand2, title: 'Visual UI Design', desc: 'Polished high-fidelity screens with consistent design systems.' },
  { icon: MousePointer2, title: 'Micro-interactions', desc: 'Subtle animations and hover states that delight users.' },
  { icon: Layers, title: 'Figma Deliverables', desc: 'Fully organised Figma files — components, auto-layout, and all.' },
  { icon: Users, title: 'Collaborative Process', desc: 'Your feedback shapes every iteration. Transparent and responsive.' },
];

const PROCESS = [
  { num: '01', title: 'Research & Discovery', desc: 'Understanding your users, competitors, and brand to define the design direction.' },
  { num: '02', title: 'Wireframing', desc: 'Low-fidelity layouts that map user journeys and establish information hierarchy.' },
  { num: '03', title: 'Visual Design', desc: 'High-fidelity screens with typography, colour, and spacing that match your brand.' },
  { num: '04', title: 'Handoff', desc: 'Developer-ready Figma files with annotations, components, and style guides.' },
];

const DELIVERABLES = [
  'Figma Design File', 'Component Library', 'Style Guide', 'Wireframes', 'User Flow Diagrams',
  'Responsive Layouts', 'Dark/Light Mode Variants', 'Interactive Prototype',
];

export default function UiUxDesign() {
  useEffect(() => { window.scrollTo(0, 0); }, []);
  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden selection:bg-primary/30 selection:text-primary">

      <SiteNavbar />

      <main className="pt-24">

        {/* Hero */}
        <section className="relative py-20 sm:py-28 overflow-hidden">
          <div className="absolute inset-0 dot-grid opacity-[0.03] pointer-events-none" />
          <div className="absolute -top-20 -right-20 w-[500px] h-[500px] bg-[radial-gradient(ellipse_at_center,rgba(255,106,0,0.10)_0%,transparent_70%)] pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-[radial-gradient(ellipse_at_center,rgba(255,106,0,0.05)_0%,transparent_70%)] pointer-events-none" />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 relative">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
              <motion.div initial="hidden" animate="visible" variants={stagger}>
                <motion.div variants={fadeUp} className="flex items-center gap-2.5 mb-6">
                  <div className="w-10 h-10 rounded-xl bg-primary/15 flex items-center justify-center border border-primary/20">
                    <Palette className="h-5 w-5 text-primary" />
                  </div>
                  <span className="text-xs font-bold text-primary uppercase tracking-[0.25em]">Service</span>
                </motion.div>

                <motion.h1 variants={fadeUp} className="text-4xl sm:text-5xl md:text-6xl font-black leading-[1.05] mb-6">
                  UI/UX{' '}
                  <span className="bg-gradient-to-r from-primary to-orange-400 bg-clip-text text-transparent">Design</span>
                </motion.h1>

                <motion.p variants={fadeUp} className="text-base sm:text-lg text-muted-foreground leading-relaxed mb-10 border-l-2 border-primary/40 pl-4">
                  Intuitive, pixel-perfect interfaces that users love. I design digital experiences that are not just beautiful — they're strategic, purposeful, and built to convert.
                </motion.p>

                <motion.div variants={fadeUp} className="flex flex-wrap gap-3">
                  <Button className="bg-primary hover:bg-primary/90 text-white rounded-full px-8 h-12 font-semibold shadow-[0_0_30px_rgba(255,106,0,0.5)] hover:shadow-[0_0_55px_rgba(255,106,0,0.7)] transition-all" asChild>
                    <Link href="/#contact">Hire Me <ArrowRight className="ml-2 h-4 w-4 inline" /></Link>
                  </Button>
                  <Button variant="outline" className="rounded-full px-8 h-12 border-border/60 hover:border-primary/40 hover:bg-primary/5 text-muted-foreground hover:text-foreground transition-all" asChild>
                    <Link href="/#portfolio">View My Work</Link>
                  </Button>
                </motion.div>
              </motion.div>

              {/* Hero image */}
              <motion.div
                initial={{ opacity: 0, x: 30, scale: 0.96 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
                className="relative hidden lg:block"
              >
                <div className="absolute inset-0 bg-primary/20 rounded-3xl blur-[60px] z-0" />
                <div className="relative z-10 rounded-3xl overflow-hidden border border-primary/20 shadow-[0_30px_80px_rgba(0,0,0,0.5)] aspect-[4/3] group">
                  <img
                    src="https://images.unsplash.com/photo-1561070791-2526d30994b5?q=80&w=900&auto=format&fit=crop"
                    alt="UI/UX Design"
                    className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700 scale-105 group-hover:scale-100"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-background/20 to-transparent" />
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/15 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                </div>
                <div className="absolute -bottom-4 -right-4 z-20 bg-primary rounded-2xl px-5 py-3 shadow-[0_0_30px_rgba(255,106,0,0.5)]">
                  <p className="text-white font-black text-lg leading-none">Pixel</p>
                  <p className="text-white/80 text-xs font-semibold mt-0.5">Perfect</p>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="py-16 sm:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
              <motion.div variants={fadeUp} className="flex items-center gap-2 mb-3">
                <div className="h-px w-5 bg-primary" />
                <span className="text-xs font-bold text-primary uppercase tracking-[0.2em]">What You Get</span>
              </motion.div>
              <motion.h2 variants={fadeUp} className="text-2xl sm:text-3xl md:text-4xl font-bold mb-10 sm:mb-14">
                Design That <span className="bg-gradient-to-r from-primary to-orange-400 bg-clip-text text-transparent">Converts</span>
              </motion.h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {FEATURES.map((f, i) => (
                  <motion.div key={i} variants={fadeUp} className="p-6 rounded-2xl bg-card border border-border/50 hover:border-primary/40 hover:bg-primary/3 transition-all duration-300 group">
                    <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary group-hover:shadow-[0_0_20px_rgba(255,106,0,0.4)] transition-all duration-300">
                      <f.icon className="h-5 w-5 text-primary group-hover:text-white transition-colors" />
                    </div>
                    <h3 className="font-bold text-foreground mb-1.5">{f.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </section>

        {/* Process */}
        <section className="py-16 sm:py-20 bg-card/20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
              <motion.div variants={fadeUp} className="flex items-center gap-2 mb-3">
                <div className="h-px w-5 bg-primary" />
                <span className="text-xs font-bold text-primary uppercase tracking-[0.2em]">How It Works</span>
              </motion.div>
              <motion.h2 variants={fadeUp} className="text-2xl sm:text-3xl md:text-4xl font-bold mb-10 sm:mb-14">
                My Design <span className="bg-gradient-to-r from-primary to-orange-400 bg-clip-text text-transparent">Process</span>
              </motion.h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {PROCESS.map((p, i) => (
                  <motion.div key={i} variants={fadeUp} className="relative p-6 sm:p-8 rounded-2xl bg-card border border-border/50 hover:border-primary/30 transition-all duration-300 overflow-hidden group">
                    <div className="absolute top-4 right-5 text-5xl font-black text-primary/8 group-hover:text-primary/15 transition-colors font-mono">{p.num}</div>
                    <div className="flex items-center gap-3 mb-3">
                      <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
                      <h3 className="font-bold text-foreground">{p.title}</h3>
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed pl-7">{p.desc}</p>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </section>

        {/* Deliverables */}
        <section className="py-16 sm:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
              <motion.div variants={fadeUp} className="flex items-center gap-2 mb-3">
                <div className="h-px w-5 bg-primary" />
                <span className="text-xs font-bold text-primary uppercase tracking-[0.2em]">Deliverables</span>
              </motion.div>
              <motion.h2 variants={fadeUp} className="text-2xl sm:text-3xl md:text-4xl font-bold mb-8">
                What You'll <span className="bg-gradient-to-r from-primary to-orange-400 bg-clip-text text-transparent">Receive</span>
              </motion.h2>
              <motion.div variants={fadeUp} className="flex flex-wrap gap-3">
                {DELIVERABLES.map(d => (
                  <span key={d} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold bg-card border border-border/60 text-muted-foreground hover:border-primary/50 hover:text-primary hover:bg-primary/5 transition-all cursor-default">
                    <CheckCircle2 className="h-3.5 w-3.5 text-primary" />{d}
                  </span>
                ))}
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-20 sm:py-28 relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_100%,rgba(255,106,0,0.1),transparent)] pointer-events-none" />
          <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center relative">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
              <motion.div variants={fadeUp} className="flex justify-center mb-4">
                <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-xs font-bold text-primary uppercase tracking-widest">
                  <Zap className="h-3 w-3" /> Available Now
                </span>
              </motion.div>
              <motion.h2 variants={fadeUp} className="text-3xl sm:text-4xl md:text-5xl font-black mb-5 leading-tight">
                Let's design something{' '}
                <span className="bg-gradient-to-r from-primary to-orange-400 bg-clip-text text-transparent">users love.</span>
              </motion.h2>
              <motion.p variants={fadeUp} className="text-muted-foreground mb-8 text-base sm:text-lg leading-relaxed">
                Great design is not decoration — it's strategy. Let's build an interface your users won't forget.
              </motion.p>
              <motion.div variants={fadeUp}>
                <Button className="bg-primary hover:bg-primary/90 text-white rounded-full px-10 h-12 font-semibold shadow-[0_0_30px_rgba(255,106,0,0.5)] hover:shadow-[0_0_55px_rgba(255,106,0,0.7)] transition-all" asChild>
                  <Link href="/#contact">Start a Project <ArrowRight className="ml-2 h-4 w-4 inline" /></Link>
                </Button>
              </motion.div>
            </motion.div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border/30 py-6 bg-card/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground/60">© {new Date().getFullYear()} Raj Kishore Rout</p>
          <Link href="/#services" className="text-xs text-muted-foreground/60 hover:text-primary transition-colors">← All Services</Link>
        </div>
      </footer>
    </div>
  );
}
