import { useEffect } from 'react';
import SiteNavbar from '@/components/site-navbar';
import { motion, type Variants } from 'framer-motion';
import { Link } from 'wouter';
import {
  Code2, CheckCircle2, ArrowRight, Zap, Shield, Smartphone,
  Globe, Layers, GitBranch, Terminal, Gauge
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
  { icon: Smartphone, title: 'Fully Responsive', desc: 'Pixel-perfect on every device — mobile, tablet, and desktop.' },
  { icon: Gauge, title: 'Performance First', desc: 'Optimised for speed with best-in-class Lighthouse scores.' },
  { icon: Shield, title: 'Secure & Reliable', desc: 'Clean, secure code with no vulnerabilities or bloated dependencies.' },
  { icon: Globe, title: 'SEO Ready', desc: 'Semantic HTML, meta tags, and Open Graph setup out of the box.' },
  { icon: Layers, title: 'Modern Stack', desc: 'React, Vite, TailwindCSS, and AI-assisted tooling for rapid delivery.' },
  { icon: GitBranch, title: 'Version Controlled', desc: 'Every project is tracked with Git for clean collaboration and rollback.' },
];

const PROCESS = [
  { num: '01', title: 'Discovery & Planning', desc: 'We discuss your goals, audience, and vision. I map out the site structure and tech choices.' },
  { num: '02', title: 'Design & Prototype', desc: 'Wireframes and visual mockups in Figma — you see exactly what you\'re getting before a line of code is written.' },
  { num: '03', title: 'Development', desc: 'Clean, component-driven code built with React or vanilla HTML/CSS/JS depending on your needs.' },
  { num: '04', title: 'Testing & Launch', desc: 'Cross-browser testing, performance checks, and a smooth handoff or deployment.' },
];

const STACK = ['HTML5', 'CSS3', 'JavaScript', 'React', 'Vite', 'TailwindCSS', 'PHP', 'MySQL', 'Figma', 'AI Tools'];

export default function WebsiteDevelopment() {
  useEffect(() => { window.scrollTo(0, 0); }, []);
  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden selection:bg-primary/30 selection:text-primary">

      <SiteNavbar />

      <main className="pt-24">

        {/* Hero */}
        <section className="relative py-20 sm:py-28 overflow-hidden">
          <div className="absolute inset-0 dot-grid opacity-[0.03] pointer-events-none" />
          <div className="absolute -top-20 -left-20 w-[500px] h-[500px] bg-[radial-gradient(ellipse_at_center,rgba(255,106,0,0.12)_0%,transparent_70%)] pointer-events-none" />
          <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-[radial-gradient(ellipse_at_center,rgba(255,106,0,0.06)_0%,transparent_70%)] pointer-events-none" />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 relative">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
              <motion.div initial="hidden" animate="visible" variants={stagger}>
                <motion.div variants={fadeUp} className="flex items-center gap-2.5 mb-6">
                  <div className="w-10 h-10 rounded-xl bg-primary/15 flex items-center justify-center border border-primary/20">
                    <Code2 className="h-5 w-5 text-primary" />
                  </div>
                  <span className="text-xs font-bold text-primary uppercase tracking-[0.25em]">Service</span>
                </motion.div>

                <motion.h1 variants={fadeUp} className="text-4xl sm:text-5xl md:text-6xl font-black leading-[1.05] mb-6">
                  Website{' '}
                  <span className="bg-gradient-to-r from-primary to-orange-400 bg-clip-text text-transparent">Development</span>
                </motion.h1>

                <motion.p variants={fadeUp} className="text-base sm:text-lg text-muted-foreground leading-relaxed mb-10 border-l-2 border-primary/40 pl-4">
                  High-performance, visually stunning websites built with modern technologies and AI-powered workflows. From landing pages to full-stack web apps — delivered fast, without cutting corners.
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
                className="relative block lg:justify-self-end"
              >
                <div className="absolute inset-0 bg-primary/20 rounded-3xl blur-[60px] z-0" />
                <div className="relative z-10 rounded-3xl overflow-hidden border border-primary/20 shadow-[0_30px_80px_rgba(0,0,0,0.5)] aspect-[4/3] sm:aspect-[16/10] lg:aspect-[4/3] group">
                  <img
                    src="https://images.unsplash.com/photo-1461749280684-dccba630e2f6?q=80&w=900&auto=format&fit=crop"
                    alt="Website Development"
                    className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700 scale-105 group-hover:scale-100"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-background/20 to-transparent" />
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/15 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                </div>
                <div className="absolute -bottom-4 -right-4 z-20 bg-primary rounded-2xl px-5 py-3 shadow-[0_0_30px_rgba(255,106,0,0.5)]">
                  <p className="text-white font-black text-lg leading-none">100%</p>
                  <p className="text-white/80 text-xs font-semibold mt-0.5">AI-Powered</p>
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
                Everything You <span className="bg-gradient-to-r from-primary to-orange-400 bg-clip-text text-transparent">Need</span>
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
                My <span className="bg-gradient-to-r from-primary to-orange-400 bg-clip-text text-transparent">Process</span>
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

        {/* Tech Stack */}
        <section className="py-16 sm:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
              <motion.div variants={fadeUp} className="flex items-center gap-2 mb-3">
                <div className="h-px w-5 bg-primary" />
                <span className="text-xs font-bold text-primary uppercase tracking-[0.2em]">Tech Stack</span>
              </motion.div>
              <motion.h2 variants={fadeUp} className="text-2xl sm:text-3xl md:text-4xl font-bold mb-8">
                Tools I <span className="bg-gradient-to-r from-primary to-orange-400 bg-clip-text text-transparent">Work With</span>
              </motion.h2>
              <motion.div variants={fadeUp} className="flex flex-wrap gap-3">
                {STACK.map(tech => (
                  <span key={tech} className="px-4 py-2 rounded-full text-sm font-semibold bg-card border border-border/60 text-muted-foreground hover:border-primary/50 hover:text-primary hover:bg-primary/5 transition-all cursor-default">
                    <Terminal className="h-3 w-3 inline mr-1.5 text-primary" />{tech}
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
                Ready to build your{' '}
                <span className="bg-gradient-to-r from-primary to-orange-400 bg-clip-text text-transparent">dream website?</span>
              </motion.h2>
              <motion.p variants={fadeUp} className="text-muted-foreground mb-8 text-base sm:text-lg leading-relaxed">
                Let's turn your idea into a fast, beautiful, professional website. I'll handle everything — from concept to launch.
              </motion.p>
              <motion.div variants={fadeUp}>
                <Button className="bg-primary hover:bg-primary/90 text-white rounded-full px-10 h-12 font-semibold shadow-[0_0_30px_rgba(255,106,0,0.5)] hover:shadow-[0_0_55px_rgba(255,106,0,0.7)] transition-all" asChild>
                  <Link href="/#contact">Get In Touch <ArrowRight className="ml-2 h-4 w-4 inline" /></Link>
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
