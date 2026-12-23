import { useEffect, useState } from 'react';
import { ArrowRight, Code2, FileSpreadsheet, MonitorSmartphone, Palette } from 'lucide-react';
import { Link } from 'wouter';
import SiteNavbar from '@/components/site-navbar';
import { fetchSharedPortfolioContent, PORTFOLIO_CONTENT_UPDATED_EVENT, readPortfolioContent, type PortfolioContent } from '@/lib/portfolio-content';

const SERVICE_ICONS = [Code2, Palette, MonitorSmartphone, FileSpreadsheet];

export default function ServicesIndex() {
  const [content, setContent] = useState<PortfolioContent>(readPortfolioContent);

  useEffect(() => {
    let mounted = true;
    const refresh = async () => {
      try {
        const shared = await fetchSharedPortfolioContent();
        if (mounted && shared) setContent(shared);
      } catch { /* Keep the local portfolio content if the API is unavailable. */ }
    };
    void refresh();
    window.addEventListener(PORTFOLIO_CONTENT_UPDATED_EVENT, refresh);
    window.scrollTo(0, 0);
    return () => {
      mounted = false;
      window.removeEventListener(PORTFOLIO_CONTENT_UPDATED_EVENT, refresh);
    };
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteNavbar />
      <main className="mx-auto max-w-7xl px-4 pb-24 pt-32 sm:px-6 lg:px-10">
        <div className="mb-12 max-w-2xl">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-primary">What I Offer</p>
          <h1 className="mb-4 text-4xl font-black sm:text-5xl">All <span className="bg-gradient-to-r from-primary to-orange-400 bg-clip-text text-transparent">Services</span></h1>
          <p className="leading-relaxed text-muted-foreground">{content.servicesIntro}</p>
        </div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {content.services.map((service, index) => {
            const Icon = SERVICE_ICONS[index % SERVICE_ICONS.length];
            return (
              <Link key={service.id} href={service.slug} className="group relative overflow-hidden rounded-2xl border border-border/50 bg-card p-6 transition-all hover:-translate-y-1 hover:border-primary/40 sm:p-7">
                {service.image && <img src={service.image} alt="" className="absolute inset-0 h-full w-full object-cover opacity-10 transition-opacity group-hover:opacity-20" />}
                <div className="relative">
                  <div className="mb-6 flex items-start justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-white"><Icon className="h-5 w-5" /></div>
                    <span className="font-mono text-xs font-bold text-primary/50">{service.num}</span>
                  </div>
                  <span className="mb-3 inline-block rounded-md border border-primary/15 bg-primary/10 px-2 py-0.5 text-[10px] font-bold tracking-wider text-primary">{service.tag}</span>
                  <h2 className="mb-2 text-xl font-bold">{service.title}</h2>
                  <p className="min-h-12 text-sm leading-relaxed text-muted-foreground">{service.description}</p>
                  <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary">Explore service <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></span>
                </div>
              </Link>
            );
          })}
        </div>
      </main>
    </div>
  );
}
