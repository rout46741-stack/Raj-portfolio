import { useEffect } from 'react';
import SiteNavbar from '@/components/site-navbar';
import { motion, type Variants } from 'framer-motion';
import { Link } from 'wouter';
import {
  FileSpreadsheet, CheckCircle2, ArrowRight, Zap,
  BarChart3, PieChart, TrendingUp, Presentation, Table2, Sparkles, FileText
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
  { icon: Presentation, title: 'Slide Design', desc: 'Visually stunning presentation decks that make your content impossible to ignore.' },
  { icon: BarChart3, title: 'Data Visualisation', desc: 'Complex data transformed into clear, compelling charts and infographics.' },
  { icon: Table2, title: 'Excel Dashboards', desc: 'Dynamic, interactive dashboards with formulas, pivot tables, and conditional formatting.' },
  { icon: PieChart, title: 'Custom Charts', desc: 'Branded charts that look great and communicate insights instantly.' },
  { icon: TrendingUp, title: 'Business Reports', desc: 'Monthly, quarterly, or annual reports formatted for executive audiences.' },
  { icon: FileText, title: 'Templates', desc: 'Reusable templates so your whole team stays on-brand, every time.' },
];

const PROCESS = [
  { num: '01', title: 'Data & Brief', desc: 'You share your content, data, and goals. I understand your audience and the story to tell.' },
  { num: '02', title: 'Structure & Layout', desc: 'Planning the slide flow or dashboard layout so information is logically presented.' },
  { num: '03', title: 'Design & Build', desc: 'Applying your brand — colours, fonts, icons — to create a polished, professional output.' },
  { num: '04', title: 'Review & Deliver', desc: 'A round of revisions based on your feedback, then final delivery in your preferred format.' },
];

const FORMATS = ['PowerPoint (.pptx)', 'Google Slides', 'Keynote', 'Excel (.xlsx)', 'Google Sheets', 'PDF Export', 'Editable Templates', 'Print-Ready'];

export default function PptExcel() {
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
                    <FileSpreadsheet className="h-5 w-5 text-primary" />
                  </div>
                  <span className="text-xs font-bold text-primary uppercase tracking-[0.25em]">Service</span>
                </motion.div>

                <motion.h1 variants={fadeUp} className="text-4xl sm:text-5xl md:text-6xl font-black leading-[1.05] mb-6">
                  PPT &{' '}
                  <span className="bg-gradient-to-r from-primary to-orange-400 bg-clip-text text-transparent">Excel Dashboards</span>
                </motion.h1>

                <motion.p variants={fadeUp} className="text-base sm:text-lg text-muted-foreground leading-relaxed mb-10 border-l-2 border-primary/40 pl-4">
                  Professional presentations and data-rich Excel dashboards that tell compelling stories. Whether you need to pitch an idea, report results, or visualise data — I make it look exceptional.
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
                    src="https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=900&auto=format&fit=crop"
                    alt="PPT & Excel Dashboards"
                    className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700 scale-105 group-hover:scale-100"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-background/20 to-transparent" />
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/15 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                </div>
                <div className="absolute -bottom-4 -right-4 z-20 bg-primary rounded-2xl px-5 py-3 shadow-[0_0_30px_rgba(255,106,0,0.5)]">
                  <p className="text-white font-black text-lg leading-none">Data</p>
                  <p className="text-white/80 text-xs font-semibold mt-0.5">Storytelling</p>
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
                Presentations That <span className="bg-gradient-to-r from-primary to-orange-400 bg-clip-text text-transparent">Impress</span>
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
                From Data to <span className="bg-gradient-to-r from-primary to-orange-400 bg-clip-text text-transparent">Insight</span>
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

        {/* Formats */}
        <section className="py-16 sm:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
              <motion.div variants={fadeUp} className="flex items-center gap-2 mb-3">
                <div className="h-px w-5 bg-primary" />
                <span className="text-xs font-bold text-primary uppercase tracking-[0.2em]">Formats</span>
              </motion.div>
              <motion.h2 variants={fadeUp} className="text-2xl sm:text-3xl md:text-4xl font-bold mb-8">
                Delivered in Your <span className="bg-gradient-to-r from-primary to-orange-400 bg-clip-text text-transparent">Preferred Format</span>
              </motion.h2>
              <motion.div variants={fadeUp} className="flex flex-wrap gap-3">
                {FORMATS.map(f => (
                  <span key={f} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold bg-card border border-border/60 text-muted-foreground hover:border-primary/50 hover:text-primary hover:bg-primary/5 transition-all cursor-default">
                    <Sparkles className="h-3.5 w-3.5 text-primary" />{f}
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
                Let's make your data{' '}
                <span className="bg-gradient-to-r from-primary to-orange-400 bg-clip-text text-transparent">speak for itself.</span>
              </motion.h2>
              <motion.p variants={fadeUp} className="text-muted-foreground mb-8 text-base sm:text-lg leading-relaxed">
                Share your data or slide content — I'll handle the design and deliver something that truly stands out.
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
