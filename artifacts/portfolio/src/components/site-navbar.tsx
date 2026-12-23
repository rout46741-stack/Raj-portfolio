import { useEffect, useState } from 'react';
import { Menu, X, ChevronRight } from 'lucide-react';
import { Link, useLocation } from 'wouter';
import { Button } from '@/components/ui/button';

const NAV_LINKS = [
  { name: 'Home', section: 'home' },
  { name: 'Services', section: 'services' },
  { name: 'About Me', section: 'about' },
  { name: 'Projects', section: 'projects' },
  { name: 'Contact Me', section: 'contact' },
];

export default function SiteNavbar() {
  const [location] = useLocation();
  const isHome = location === '/';
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 30);
    onScroll();
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!isHome) return;
    const sections = ['home', 'services', 'about', 'contact'];
    const observers: IntersectionObserver[] = [];
    sections.forEach(id => {
      const element = document.getElementById(id);
      if (!element) return;
      const observer = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) setActiveSection(id);
      }, { threshold: 0.3 });
      observer.observe(element);
      observers.push(observer);
    });
    return () => observers.forEach(observer => observer.disconnect());
  }, [isHome]);

  const hrefFor = (section: string) => {
    if (section === 'projects') return '/projects';
    if (section === 'services') return '/services';
    return isHome ? `#${section}` : `/#${section}`;
  };

  const isActive = (section: string) => {
    if (section === 'projects') return location === '/projects';
    if (section === 'services' && location.startsWith('/services')) return true;
    return isHome && activeSection === section;
  };

  const linkClass = (section: string) => `relative rounded-lg px-3.5 py-2 text-sm font-medium transition-all ${
    isActive(section) ? 'text-primary bg-primary/8' : 'text-muted-foreground hover:text-foreground hover:bg-white/5'
  }`;

  const renderLink = (item: typeof NAV_LINKS[number], mobile = false) => {
    const href = hrefFor(item.section);
    const className = mobile
      ? 'flex items-center justify-between rounded-xl px-4 py-3 text-sm font-medium text-muted-foreground transition-all hover:bg-white/5 hover:text-foreground'
      : linkClass(item.section);
    const content = <>{item.name}{mobile ? <ChevronRight size={14} className="opacity-40" /> : isActive(item.section) ? <span className="absolute bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-primary" /> : null}</>;
    const onClick = mobile ? () => setMobileOpen(false) : undefined;

    return href.startsWith('/')
      ? <Link key={item.name} href={href} onClick={onClick} className={className}>{content}</Link>
      : <a key={item.name} href={href} onClick={onClick} className={className}>{content}</a>;
  };

  const homeHref = isHome ? '#home' : '/';
  const contactHref = isHome ? '#contact' : '/#contact';

  return (
    <header className={`fixed left-0 right-0 top-0 z-50 transition-all duration-500 ${isScrolled ? 'border-b border-border/40 bg-background/85 py-2.5 shadow-[0_4px_40px_rgba(0,0,0,0.6)] backdrop-blur-2xl sm:py-3' : 'bg-transparent py-4 sm:py-5'}`}>
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-10">
        {homeHref === '#home' ? (
          <a href={homeHref} className="group flex shrink-0 items-center gap-0.5" data-testid="link-home-logo"><span className="text-xl font-black tracking-tight text-primary transition-all group-hover:text-glow sm:text-2xl">RKR</span><span className="text-xl font-black text-foreground sm:text-2xl">.</span></a>
        ) : (
          <Link href={homeHref} className="group flex shrink-0 items-center gap-0.5" data-testid="link-home-logo"><span className="text-xl font-black tracking-tight text-primary transition-all group-hover:text-glow sm:text-2xl">RKR</span><span className="text-xl font-black text-foreground sm:text-2xl">.</span></Link>
        )}

        <div className="flex items-center gap-1 sm:gap-2">
          <nav className="mr-2 hidden items-center gap-0.5 lg:flex">{NAV_LINKS.map(item => renderLink(item))}</nav>
          <Button className="hidden h-9 rounded-full bg-primary px-5 text-sm font-semibold text-white shadow-[0_0_20px_rgba(255,106,0,0.4)] transition-all hover:bg-primary/90 hover:shadow-[0_0_40px_rgba(255,106,0,0.65)] md:flex sm:h-10 sm:px-6" data-testid="button-nav-hire" asChild>
            {contactHref.startsWith('/') ? <Link href={contactHref}>Hire Me</Link> : <a href={contactHref}>Hire Me</a>}
          </Button>
          <button className="flex h-9 w-9 items-center justify-center rounded-xl border border-border/60 bg-card text-foreground transition-colors hover:border-primary/40 lg:hidden" onClick={() => setMobileOpen(!mobileOpen)} aria-label={mobileOpen ? 'Close menu' : 'Open menu'} data-testid="button-mobile-menu">
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="mx-3 mt-2 rounded-2xl border border-border/60 bg-card/95 p-3 shadow-2xl backdrop-blur-xl sm:mx-4 lg:hidden">
          {NAV_LINKS.map(item => renderLink(item, true))}
          <div className="mt-2 border-t border-border/40 pt-3">
            <Button className="h-11 w-full rounded-xl bg-primary font-semibold text-white shadow-[0_0_20px_rgba(255,106,0,0.3)]" asChild>
              {contactHref.startsWith('/') ? <Link href={contactHref} onClick={() => setMobileOpen(false)}>Hire Me</Link> : <a href={contactHref} onClick={() => setMobileOpen(false)}>Hire Me</a>}
            </Button>
          </div>
        </div>
      )}
    </header>
  );
}
