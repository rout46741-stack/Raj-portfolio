import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Home, Wrench, User, Mail, LayoutDashboard, LogOut,
  Plus, Trash2, Edit3, Save, X, Check, Bell, Search,
  Eye, TrendingUp, MessageSquare, Briefcase, ChevronRight,
  Menu, Code2, MonitorSmartphone, FileSpreadsheet, Palette,
  Github, Linkedin, Globe, ArrowUpRight, AlertCircle
} from 'lucide-react';
import { useLocation } from 'wouter';
import { fetchSharedProjects, readProjects, saveProjects, type Project, type ProjectStatus } from '@/lib/projects';
import { fetchSharedPortfolioContent, readPortfolioContent, savePortfolioContent, type PortfolioContent } from '@/lib/portfolio-content';
import type { InboxMessage } from '@/lib/admin-inbox';

/* ─── Types ──────────────────────────────────────────── */
type HeroData = PortfolioContent['hero'];
type Service = PortfolioContent['services'][number];
type AboutData = PortfolioContent['about'];
type ContactData = PortfolioContent['contact'];

const ADMIN_API_KEY_STORAGE_KEY = 'raj-portfolio-admin-api-key';
function readAdminApiKey() {
  try {
    const storedKey = localStorage.getItem(ADMIN_API_KEY_STORAGE_KEY);
    if (storedKey) return storedKey;
    const previousSessionKey = sessionStorage.getItem(ADMIN_API_KEY_STORAGE_KEY);
    if (previousSessionKey) {
      localStorage.setItem(ADMIN_API_KEY_STORAGE_KEY, previousSessionKey);
      sessionStorage.removeItem(ADMIN_API_KEY_STORAGE_KEY);
      return previousSessionKey;
    }
  } catch {
    try { return sessionStorage.getItem(ADMIN_API_KEY_STORAGE_KEY) ?? ''; }
    catch { return ''; }
  }
  return '';
}

/* ─── Sidebar Nav Items ──────────────────────────────── */
const NAV = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'home', label: 'Home Section', icon: Home },
  { id: 'services', label: 'Services', icon: Wrench },
  { id: 'projects', label: 'Projects', icon: Briefcase },
  { id: 'about', label: 'About Me', icon: User },
  { id: 'contact', label: 'Contact Info', icon: Mail },
  { id: 'messages', label: 'Messages', icon: MessageSquare },
];

/* ─── Reusable Section Card ─────────────────────────── */
function SectionCard({ title, children, className = '' }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`bg-[#111] border border-white/[0.07] rounded-2xl p-6 ${className}`}>
      <h3 className="text-sm font-semibold text-white/50 uppercase tracking-widest mb-5">{title}</h3>
      {children}
    </div>
  );
}

/* ─── Save Toast ─────────────────────────────────────── */
function SaveToast({ show, message }: { show: boolean; message: string }) {
  const failed = message !== 'Changes saved successfully';
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 10, scale: 0.95 }}
          className="fixed bottom-6 right-6 z-50 flex items-center gap-3 bg-[#111] border border-[#ff6a00]/40 rounded-xl px-5 py-3 shadow-[0_0_30px_rgba(255,106,0,0.2)]"
        >
          <div className={`w-6 h-6 rounded-full flex items-center justify-center ${failed ? 'bg-red-500' : 'bg-[#ff6a00]'}`}>
            {failed ? <AlertCircle className="h-3.5 w-3.5 text-white" /> : <Check className="h-3.5 w-3.5 text-white" />}
          </div>
          <span className="text-sm font-semibold text-white">{message}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ─── Dashboard Overview ────────────────────────────── */
function DashboardOverview({ messages, services, availableForWork, onNavigate, inboxConnected }: { messages: InboxMessage[]; services: Service[]; availableForWork: boolean; onNavigate: (tab: string) => void; inboxConnected: boolean }) {
  const unread = messages.filter(m => !m.read).length;
  const stats = [
    { label: 'Total Sections', value: '5', icon: LayoutDashboard, change: 'Home, Services, Projects, About, Contact', color: 'from-[#ff6a00]/20 to-[#ff6a00]/5' },
    { label: 'Total Messages', value: inboxConnected ? messages.length.toString() : '—', icon: MessageSquare, change: inboxConnected ? `${unread} unread` : 'Connect inbox to view', color: 'from-blue-500/20 to-blue-500/5' },
    { label: 'Services Listed', value: String(services.length), icon: Briefcase, change: 'Active services', color: 'from-purple-500/20 to-purple-500/5' },
    { label: 'Portfolio Status', value: 'Live', icon: Globe, change: availableForWork ? 'Available for work' : 'Not available for work', color: 'from-green-500/20 to-green-500/5' },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((s, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07 }}
            className={`bg-gradient-to-br ${s.color} border border-white/[0.07] rounded-2xl p-5`}
          >
            <div className="flex items-start justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/[0.08] flex items-center justify-center">
                <s.icon className="h-5 w-5 text-[#ff6a00]" />
              </div>
              <ArrowUpRight className="h-4 w-4 text-white/20" />
            </div>
            <p className="text-3xl font-black text-white mb-1">{s.value}</p>
            <p className="text-xs font-semibold text-white/60 mb-0.5">{s.label}</p>
            <p className="text-[10px] text-white/30">{s.change}</p>
          </motion.div>
        ))}
      </div>

      {/* Quick Links */}
      <SectionCard title="Quick Edit Sections">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {NAV.slice(1).filter(item => item.id !== 'messages').map(item => (
            <button key={item.id} onClick={() => onNavigate(item.id)} className="w-full text-left flex items-center gap-3 p-4 rounded-xl bg-white/[0.03] border border-white/[0.05] hover:border-[#ff6a00]/30 transition-all group">
              <div className="w-9 h-9 rounded-lg bg-[#ff6a00]/10 flex items-center justify-center">
                <item.icon className="h-4 w-4 text-[#ff6a00]" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-white">{item.label}</p>
                <p className="text-[11px] text-white/40">Click to edit</p>
              </div>
              <ChevronRight className="h-4 w-4 text-white/20 group-hover:text-[#ff6a00] transition-colors" />
            </button>
          ))}
        </div>
      </SectionCard>

      {/* Recent Messages */}
      <SectionCard title="Recent Messages">
        <div className="space-y-3">
          {!inboxConnected && <p className="text-sm text-white/35">Connect the secure inbox to view server messages.</p>}
          {inboxConnected && messages.length === 0 && <p className="text-sm text-white/35">No messages have been received yet.</p>}
          {messages.slice(0, 3).map(msg => (
            <div key={msg.id} className={`flex items-start gap-4 p-4 rounded-xl border transition-all ${!msg.read ? 'bg-[#ff6a00]/5 border-[#ff6a00]/20' : 'bg-white/[0.02] border-white/[0.05]'}`}>
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#ff6a00]/30 to-[#ff6a00]/10 flex items-center justify-center shrink-0 font-bold text-sm text-[#ff6a00]">
                {msg.name[0]}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <p className="text-sm font-semibold text-white truncate">{msg.name}</p>
                  {!msg.read && <span className="w-1.5 h-1.5 rounded-full bg-[#ff6a00] shrink-0" />}
                </div>
                <p className="text-xs text-white/50 truncate">{msg.subject}</p>
              </div>
              <p className="text-[10px] text-white/30 shrink-0">{msg.date}</p>
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}

/* ─── Home Section Editor ────────────────────────────── */
async function compressProfilePhoto(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1000 / bitmap.width, 1000 / bitmap.height);
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL('image/jpeg', 0.84);
}

function HomeEditor({ data, onChange, stats, onStatsChange }: {
  data: HeroData;
  onChange: (d: HeroData) => void;
  stats: PortfolioContent['stats'];
  onStatsChange: (stats: PortfolioContent['stats']) => void;
}) {
  const [roleInput, setRoleInput] = useState('');
  const [skillInput, setSkillInput] = useState('');
  const [photoError, setPhotoError] = useState('');
  const [cvError, setCvError] = useState('');

  const uploadCv = (file?: File) => {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.pdf') && file.type !== 'application/pdf') {
      setCvError('Please select a PDF file.');
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      setCvError('Please choose a PDF smaller than 3 MB.');
      return;
    }
    setCvError('');
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') onChange({ ...data, cvUrl: reader.result });
      else setCvError('Could not read this PDF. Please try again.');
    };
    reader.onerror = () => setCvError('Could not read this PDF. Please try again.');
    reader.readAsDataURL(file);
  };

  const addRole = () => {
    if (roleInput.trim()) {
      onChange({ ...data, roles: [...data.roles, roleInput.trim()] });
      setRoleInput('');
    }
  };
  const removeRole = (i: number) => onChange({ ...data, roles: data.roles.filter((_, idx) => idx !== i) });

  const addSkill = () => {
    if (skillInput.trim()) {
      onChange({ ...data, skills: [...data.skills, skillInput.trim()] });
      setSkillInput('');
    }
  };
  const removeSkill = (i: number) => onChange({ ...data, skills: data.skills.filter((_, idx) => idx !== i) });

  return (
    <div className="space-y-5">
      <SectionCard title="Basic Info">
        <div className="space-y-4">
          <div>
            <label className="text-[11px] font-semibold text-white/40 uppercase tracking-wider block mb-1.5">Greeting Text</label>
            <Input value={data.greeting} onChange={e => onChange({ ...data, greeting: e.target.value })}
              className="bg-white/[0.04] border-white/[0.08] text-white focus-visible:ring-[#ff6a00] h-10 rounded-xl" />
          </div>
          <div>
            <label className="text-[11px] font-semibold text-white/40 uppercase tracking-wider block mb-1.5">Full Name</label>
            <Input value={data.name} onChange={e => onChange({ ...data, name: e.target.value })}
              className="bg-white/[0.04] border-white/[0.08] text-white focus-visible:ring-[#ff6a00] h-10 rounded-xl" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-[120px_1fr] gap-4 items-center">
            <div className="w-28 h-28 rounded-2xl overflow-hidden border border-white/10 bg-white/5">
              <img src={data.profilePhoto} alt="Profile preview" className="h-full w-full object-cover" />
            </div>
            <div className="space-y-3">
              <label className="text-[11px] font-semibold text-white/40 uppercase tracking-wider block">Profile photo URL or path
                <Input value={data.profilePhoto.startsWith('data:') ? '' : data.profilePhoto} onChange={e => onChange({ ...data, profilePhoto: e.target.value })} placeholder="/me.jpeg or https://…" className="mt-1.5 bg-white/[0.04] border-white/[0.08] text-white focus-visible:ring-[#ff6a00] h-10 rounded-xl normal-case" />
              </label>
              <label className="block text-[11px] font-semibold text-white/40 uppercase tracking-wider">Or upload a photo
                <input type="file" accept="image/*" onChange={async e => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  try { setPhotoError(''); onChange({ ...data, profilePhoto: await compressProfilePhoto(file) }); }
                  catch { setPhotoError('Could not read this image. Try another file or use an image URL.'); }
                }} className="mt-1.5 block w-full text-xs text-white/55 file:mr-3 file:rounded-lg file:border-0 file:bg-[#ff6a00]/15 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-[#ff6a00]" />
              </label>
              {photoError && <p className="text-xs text-red-400">{photoError}</p>}
              <p className="text-[10px] text-white/30">Uploaded images are resized before saving. Connect your admin key in Messages, then save to publish the photo across both sites.</p>
            </div>
          </div>
          <div>
            <label className="text-[11px] font-semibold text-white/40 uppercase tracking-wider block mb-1.5">Description</label>
            <Textarea value={data.description} onChange={e => onChange({ ...data, description: e.target.value })}
              className="bg-white/[0.04] border-white/[0.08] text-white focus-visible:ring-[#ff6a00] rounded-xl min-h-[90px] resize-none" />
          </div>
          <div className="space-y-3 rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
            <label className="text-[11px] font-semibold text-white/40 uppercase tracking-wider block">Resume / CV PDF</label>
            <p className="text-xs text-white/45">{data.cvUrl.startsWith('data:application/pdf') ? 'A custom CV PDF is selected. Save Changes to apply it.' : `Current file or URL: ${data.cvUrl || 'none'}`}</p>
            <input type="file" accept="application/pdf,.pdf" onChange={e => uploadCv(e.target.files?.[0])} className="block w-full text-xs text-white/55 file:mr-3 file:rounded-lg file:border-0 file:bg-[#ff6a00]/15 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-[#ff6a00]" />
            {cvError && <p role="alert" className="text-xs text-red-400">{cvError}</p>}
            <label className="block text-[10px] font-semibold text-white/35 uppercase tracking-wider">Or enter a public CV URL/path
              <Input value={data.cvUrl.startsWith('data:') ? '' : data.cvUrl} onChange={e => onChange({ ...data, cvUrl: e.target.value })} placeholder="/Raj_Kishore_Rout_CV.pdf or https://…" className="mt-1.5 bg-white/[0.04] border-white/[0.08] text-white focus-visible:ring-[#ff6a00] h-10 rounded-xl normal-case" />
            </label>
          </div>
          <div>
            <label className="text-[11px] font-semibold text-white/40 uppercase tracking-wider block mb-1.5">CTA Button Labels</label>
            <div className="grid grid-cols-2 gap-3">
              <Input value={data.ctaPrimary} onChange={e => onChange({ ...data, ctaPrimary: e.target.value })}
                placeholder="Primary CTA"
                className="bg-white/[0.04] border-white/[0.08] text-white focus-visible:ring-[#ff6a00] h-10 rounded-xl" />
              <Input value={data.ctaSecondary} onChange={e => onChange({ ...data, ctaSecondary: e.target.value })}
                placeholder="Secondary CTA"
                className="bg-white/[0.04] border-white/[0.08] text-white focus-visible:ring-[#ff6a00] h-10 rounded-xl" />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => onChange({ ...data, availableForWork: !data.availableForWork })}
              className={`relative w-11 h-6 rounded-full transition-colors duration-300 ${data.availableForWork ? 'bg-[#ff6a00]' : 'bg-white/10'}`}
            >
              <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all duration-300 ${data.availableForWork ? 'left-[22px]' : 'left-0.5'}`} />
            </button>
            <span className="text-sm text-white/70 font-medium">Available for Work badge</span>
          </div>
        </div>
      </SectionCard>

      <SectionCard title="Animated Roles (Typewriter)">
        <div className="flex flex-wrap gap-2 mb-3">
          {data.roles.map((role, i) => (
            <div key={i} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#ff6a00]/10 border border-[#ff6a00]/20 text-sm text-[#ff6a00] font-medium">
              {role}
              <button onClick={() => removeRole(i)} className="ml-1 opacity-60 hover:opacity-100 transition-opacity">
                <X size={12} />
              </button>
            </div>
          ))}
        </div>
        <div className="flex gap-2">
          <Input value={roleInput} onChange={e => setRoleInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && addRole()}
            placeholder="Add role e.g. React Developer"
            className="bg-white/[0.04] border-white/[0.08] text-white focus-visible:ring-[#ff6a00] h-9 rounded-xl flex-1" />
          <Button onClick={addRole} size="sm" className="bg-[#ff6a00] hover:bg-[#ff6a00]/90 text-white rounded-xl h-9 px-4 shrink-0">
            <Plus size={15} />
          </Button>
        </div>
      </SectionCard>

      <SectionCard title="Skill Pills">
        <div className="flex flex-wrap gap-2 mb-3">
          {data.skills.map((skill, i) => (
            <div key={i} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.05] border border-white/[0.08] text-sm text-white/70 font-medium">
              {skill}
              <button onClick={() => removeSkill(i)} className="ml-1 opacity-50 hover:opacity-100 transition-opacity">
                <X size={12} />
              </button>
            </div>
          ))}
        </div>
        <div className="flex gap-2">
          <Input value={skillInput} onChange={e => setSkillInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && addSkill()}
            placeholder="Add skill e.g. TypeScript"
            className="bg-white/[0.04] border-white/[0.08] text-white focus-visible:ring-[#ff6a00] h-9 rounded-xl flex-1" />
          <Button onClick={addSkill} size="sm" className="bg-[#ff6a00] hover:bg-[#ff6a00]/90 text-white rounded-xl h-9 px-4 shrink-0">
            <Plus size={15} />
          </Button>
        </div>
      </SectionCard>

      <SectionCard title="Scrolling Skills Banner">
        <label className="text-[11px] font-semibold text-white/40 uppercase tracking-wider block mb-1.5">Skills (comma separated)</label>
        <Textarea value={data.tickerSkills.join(', ')} onChange={e => onChange({ ...data, tickerSkills: e.target.value.split(',').map(skill => skill.trim()).filter(Boolean) })} className="bg-white/[0.04] border-white/[0.08] text-white focus-visible:ring-[#ff6a00] rounded-xl min-h-[90px] resize-y" />
      </SectionCard>

      <SectionCard title="Homepage Counters and Badges">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="text-[11px] font-semibold text-white/40 uppercase tracking-wider">Projects built<Input type="number" min="0" value={stats.projectsBuilt} onChange={e => onStatsChange({ ...stats, projectsBuilt: Number(e.target.value) })} className="mt-1.5 bg-white/[0.04] border-white/[0.08] text-white h-10 rounded-xl" /></label>
          <label className="text-[11px] font-semibold text-white/40 uppercase tracking-wider">Projects label<Input value={stats.projectsLabel} onChange={e => onStatsChange({ ...stats, projectsLabel: e.target.value })} className="mt-1.5 bg-white/[0.04] border-white/[0.08] text-white h-10 rounded-xl" /></label>
          <label className="text-[11px] font-semibold text-white/40 uppercase tracking-wider">Websites designed<Input type="number" min="0" value={stats.websitesDesigned} onChange={e => onStatsChange({ ...stats, websitesDesigned: Number(e.target.value) })} className="mt-1.5 bg-white/[0.04] border-white/[0.08] text-white h-10 rounded-xl" /></label>
          <label className="text-[11px] font-semibold text-white/40 uppercase tracking-wider">AI workflow percent<Input type="number" min="0" max="100" value={stats.aiWorkflow} onChange={e => onStatsChange({ ...stats, aiWorkflow: Number(e.target.value) })} className="mt-1.5 bg-white/[0.04] border-white/[0.08] text-white h-10 rounded-xl" /></label>
          <label className="text-[11px] font-semibold text-white/40 uppercase tracking-wider">AI statistic label<Input value={stats.aiLabel} onChange={e => onStatsChange({ ...stats, aiLabel: e.target.value })} className="mt-1.5 bg-white/[0.04] border-white/[0.08] text-white h-10 rounded-xl" /></label>
          <label className="text-[11px] font-semibold text-white/40 uppercase tracking-wider">AI badge title<Input value={data.aiBadgeTitle} onChange={e => onChange({ ...data, aiBadgeTitle: e.target.value })} className="mt-1.5 bg-white/[0.04] border-white/[0.08] text-white h-10 rounded-xl" /></label>
          <label className="text-[11px] font-semibold text-white/40 uppercase tracking-wider">AI badge text<Input value={data.aiBadgeValue} onChange={e => onChange({ ...data, aiBadgeValue: e.target.value })} className="mt-1.5 bg-white/[0.04] border-white/[0.08] text-white h-10 rounded-xl" /></label>
          <label className="text-[11px] font-semibold text-white/40 uppercase tracking-wider">Project badge title<Input value={data.projectBadgeTitle} onChange={e => onChange({ ...data, projectBadgeTitle: e.target.value })} className="mt-1.5 bg-white/[0.04] border-white/[0.08] text-white h-10 rounded-xl" /></label>
          <label className="text-[11px] font-semibold text-white/40 uppercase tracking-wider">Project badge text<Input value={data.projectBadgeValue} onChange={e => onChange({ ...data, projectBadgeValue: e.target.value })} className="mt-1.5 bg-white/[0.04] border-white/[0.08] text-white h-10 rounded-xl" /></label>
        </div>
      </SectionCard>
    </div>
  );
}

/* ─── Services Editor ────────────────────────────────── */
function ServicesEditor({ services, onChange, intro, onIntroChange }: { services: Service[]; onChange: (s: Service[]) => void; intro: string; onIntroChange: (value: string) => void }) {
  const [editing, setEditing] = useState<number | null>(null);
  const [draft, setDraft] = useState<Service | null>(null);
  const [photoError, setPhotoError] = useState('');

  const uniqueServicePath = (title: string, id: number) => {
    const slug = title.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'service';
    return `/services/${slug}-${id}`;
  };

  const startEdit = (s: Service) => { setEditing(s.id); setDraft({ ...s }); setPhotoError(''); };
  const cancelEdit = () => { setEditing(null); setDraft(null); };
  const saveEdit = () => {
    if (!draft) return;
    const slug = draft.slug.trim().startsWith('/') ? draft.slug.trim() : `/services/${draft.slug.trim()}`;
    const duplicate = services.some(service => service.id !== draft.id && service.slug.replace(/\/$/, '') === slug.replace(/\/$/, ''));
    const updatedDraft = { ...draft, slug: duplicate ? uniqueServicePath(draft.title, draft.id) : slug };
    onChange(services.map(s => s.id === draft.id ? updatedDraft : s));
    setEditing(null); setDraft(null);
  };
  const deleteService = (id: number) => onChange(services.filter(s => s.id !== id));
  const addService = () => {
    const newId = Math.max(0, ...services.map(s => s.id)) + 1;
    const newNum = String(newId).padStart(2, '0');
    const newService: Service = { id: newId, title: 'New Service', description: 'Service description here.', tag: 'New', num: newNum, slug: uniqueServicePath('New Service', newId) };
    onChange([...services, newService]);
    setEditing(newId);
    setDraft(newService);
    setPhotoError('');
  };

  return (
    <div className="space-y-4">
      <SectionCard title="Services section introduction"><Textarea value={intro} onChange={e => onIntroChange(e.target.value)} className="bg-white/[0.04] border-white/[0.08] text-white focus-visible:ring-[#ff6a00] rounded-xl min-h-[72px] resize-y" /></SectionCard>
      {services.map(s => (
        <div key={s.id} className="bg-[#111] border border-white/[0.07] rounded-2xl overflow-hidden">
          {editing === s.id && draft ? (
            <div className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-white/40 uppercase tracking-wider block mb-1.5">Title</label>
                  <Input value={draft.title} onChange={e => setDraft({ ...draft, title: e.target.value })}
                    className="bg-white/[0.04] border-white/[0.08] text-white focus-visible:ring-[#ff6a00] h-10 rounded-xl" />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-white/40 uppercase tracking-wider block mb-1.5">Tag</label>
                  <Input value={draft.tag} onChange={e => setDraft({ ...draft, tag: e.target.value })}
                    className="bg-white/[0.04] border-white/[0.08] text-white focus-visible:ring-[#ff6a00] h-10 rounded-xl" />
                </div>
                <div className="col-span-2">
                  <label className="text-[11px] font-semibold text-white/40 uppercase tracking-wider block mb-1.5">Service page path</label>
                  <Input value={draft.slug} onChange={e => setDraft({ ...draft, slug: e.target.value })} placeholder="/services/website-development" className="bg-white/[0.04] border-white/[0.08] text-white focus-visible:ring-[#ff6a00] h-10 rounded-xl" />
                </div>
              </div>
              <div>
                <label className="text-[11px] font-semibold text-white/40 uppercase tracking-wider block mb-1.5">Description</label>
                <Textarea value={draft.description} onChange={e => setDraft({ ...draft, description: e.target.value })}
                  className="bg-white/[0.04] border-white/[0.08] text-white focus-visible:ring-[#ff6a00] rounded-xl min-h-[80px] resize-none" />
              </div>
              <div className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-4">
                <label className="text-[11px] font-semibold text-white/40 uppercase tracking-wider block mb-3">Service photo (optional)</label>
                {draft.image && <img src={draft.image} alt={`${draft.title} preview`} className="mb-3 h-40 w-full rounded-lg object-cover" />}
                <input type="file" accept="image/*" onChange={async e => {
                  const input = e.currentTarget;
                  const file = input.files?.[0];
                  if (!file) return;
                  try { setPhotoError(''); setDraft({ ...draft, image: await compressProfilePhoto(file) }); }
                  catch { setPhotoError('Could not read this image. Try a JPEG, PNG, or WebP photo.'); }
                  input.value = '';
                }} className="block w-full text-sm text-white/60 file:mr-3 file:rounded-lg file:border-0 file:bg-[#ff6a00]/15 file:px-4 file:py-2 file:font-semibold file:text-[#ff6a00] hover:file:bg-[#ff6a00]/25" />
                {photoError && <p className="mt-2 text-xs text-red-400">{photoError}</p>}
                {draft.image && <button type="button" onClick={() => setDraft({ ...draft, image: '' })} className="mt-2 text-xs text-white/45 hover:text-red-400">Remove photo</button>}
                <p className="mt-2 text-xs text-white/35">Add a photo for the right side of the service page. Leave this empty to keep the default design. It publishes when you select Save Changes.</p>
              </div>
              <div className="flex gap-2 pt-1">
                <Button onClick={saveEdit} size="sm" className="bg-[#ff6a00] hover:bg-[#ff6a00]/90 text-white rounded-xl h-9 px-5">
                  <Save size={14} className="mr-1.5" /> Save
                </Button>
                <Button onClick={cancelEdit} size="sm" variant="outline" className="border-white/10 text-white/60 hover:text-white rounded-xl h-9 px-4">
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <div className="p-5 flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-[#ff6a00]/10 flex items-center justify-center shrink-0">
                <span className="text-[#ff6a00] font-black text-xs font-mono">{s.num}</span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h4 className="font-bold text-white text-sm truncate">{s.title}</h4>
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-[#ff6a00]/10 text-[#ff6a00] shrink-0">{s.tag}</span>
                </div>
                <p className="text-xs text-white/50 leading-relaxed line-clamp-2">{s.description}</p>
              </div>
              <div className="flex gap-1.5 shrink-0">
                <button onClick={() => startEdit(s)} className="w-8 h-8 rounded-lg bg-white/[0.04] border border-white/[0.07] flex items-center justify-center hover:border-[#ff6a00]/40 hover:text-[#ff6a00] transition-all text-white/50">
                  <Edit3 size={14} />
                </button>
                <button onClick={() => deleteService(s.id)} className="w-8 h-8 rounded-lg bg-white/[0.04] border border-white/[0.07] flex items-center justify-center hover:border-red-500/40 hover:text-red-400 transition-all text-white/50">
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          )}
        </div>
      ))}
      <button
        onClick={addService}
        className="w-full p-4 rounded-2xl border-2 border-dashed border-white/10 hover:border-[#ff6a00]/40 text-white/40 hover:text-[#ff6a00] transition-all flex items-center justify-center gap-2 font-semibold text-sm"
      >
        <Plus size={16} /> Add New Service
      </button>
    </div>
  );
}

function ProjectsEditor({ projects, onChange }: { projects: Project[]; onChange: (projects: Project[]) => void }) {
  const emptyDraft = (): Project => ({ id: '', title: '', category: '', tags: [], description: '', image: '', link: '', color: 'from-orange-500/20', status: 'Upcoming', featured: false });
  const [draft, setDraft] = useState<Project>(emptyDraft);
  const [editingId, setEditingId] = useState<string | null>(null);
  const cancelEdit = () => { setDraft(emptyDraft()); setEditingId(null); };
  const startEdit = (project: Project) => { setDraft({ ...project, tags: [...project.tags] }); setEditingId(project.id); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const saveProject = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const project = { ...draft, id: editingId ?? `project-${Date.now()}`, title: draft.title.trim(), category: draft.category.trim() || 'Project', description: draft.description.trim(), tags: draft.tags.map(tag => tag.trim()).filter(Boolean), image: draft.image.trim(), link: draft.link.trim() };
    onChange(editingId ? projects.map(item => item.id === editingId ? project : item) : [project, ...projects]);
    cancelEdit();
  };
  const statusClass = (status: ProjectStatus) => status === 'Completed' ? 'bg-emerald-500/10 text-emerald-300' : status === 'In Progress' ? 'bg-amber-500/10 text-amber-300' : 'bg-sky-500/10 text-sky-300';
  const featuredSlotsUsed = projects.filter(project => project.featured && project.id !== editingId).length;
  const canFeature = featuredSlotsUsed < 3;

  return <div className="space-y-5">
    <SectionCard title={editingId ? 'Edit project' : 'Add a project'}>
      <form onSubmit={saveProject} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="text-[11px] font-semibold text-white/40 uppercase tracking-wider">Project name<Input required value={draft.title} onChange={e => setDraft({ ...draft, title: e.target.value })} placeholder="e.g. My New App" className="mt-1.5 bg-white/[0.04] border-white/[0.08] text-white focus-visible:ring-[#ff6a00] h-10 rounded-xl normal-case" /></label>
          <label className="text-[11px] font-semibold text-white/40 uppercase tracking-wider">Category<Input value={draft.category} onChange={e => setDraft({ ...draft, category: e.target.value })} placeholder="Website, App, Dashboard…" className="mt-1.5 bg-white/[0.04] border-white/[0.08] text-white focus-visible:ring-[#ff6a00] h-10 rounded-xl normal-case" /></label>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="text-[11px] font-semibold text-white/40 uppercase tracking-wider">Status<select value={draft.status} onChange={e => setDraft({ ...draft, status: e.target.value as ProjectStatus })} className="mt-1.5 w-full h-10 rounded-xl bg-[#171717] border border-white/[0.08] px-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#ff6a00]"><option>Completed</option><option>In Progress</option><option>Upcoming</option></select></label>
          <label className="text-[11px] font-semibold text-white/40 uppercase tracking-wider">Tags (comma separated)<Input value={draft.tags.join(', ')} onChange={e => setDraft({ ...draft, tags: e.target.value.split(',') })} placeholder="React, UI/UX, AI" className="mt-1.5 bg-white/[0.04] border-white/[0.08] text-white focus-visible:ring-[#ff6a00] h-10 rounded-xl normal-case" /></label>
        </div>
        <label className={`flex items-start gap-3 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3 ${!canFeature && !draft.featured ? 'opacity-50' : 'cursor-pointer'}`}>
          <input type="checkbox" checked={draft.featured} disabled={!canFeature && !draft.featured} onChange={e => setDraft({ ...draft, featured: e.target.checked })} className="mt-0.5 h-4 w-4 accent-[#ff6a00]" />
          <span><span className="block text-sm font-semibold text-white">Show on home page</span><span className="mt-0.5 block text-xs text-white/40">Choose up to 3 featured projects. {canFeature ? `${featuredSlotsUsed} of 3 slots used.` : 'All 3 home page slots are in use.'}</span></span>
        </label>
        <label className="block text-[11px] font-semibold text-white/40 uppercase tracking-wider">Description<Textarea value={draft.description} onChange={e => setDraft({ ...draft, description: e.target.value })} placeholder="What does this project do?" className="mt-1.5 bg-white/[0.04] border-white/[0.08] text-white focus-visible:ring-[#ff6a00] rounded-xl min-h-[80px] resize-y normal-case" /></label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="text-[11px] font-semibold text-white/40 uppercase tracking-wider">Image URL<Input value={draft.image} onChange={e => setDraft({ ...draft, image: e.target.value })} placeholder="https://…" className="mt-1.5 bg-white/[0.04] border-white/[0.08] text-white focus-visible:ring-[#ff6a00] h-10 rounded-xl normal-case" /></label>
          <label className="text-[11px] font-semibold text-white/40 uppercase tracking-wider">Project link<Input value={draft.link} onChange={e => setDraft({ ...draft, link: e.target.value })} placeholder="https://…" className="mt-1.5 bg-white/[0.04] border-white/[0.08] text-white focus-visible:ring-[#ff6a00] h-10 rounded-xl normal-case" /></label>
        </div>
        <div className="flex gap-2"><Button type="submit" className="bg-[#ff6a00] hover:bg-[#ff6a00]/90 text-white rounded-xl h-9 px-5"><Save size={14} className="mr-1.5" />{editingId ? 'Update project' : 'Add project'}</Button>{editingId && <Button type="button" onClick={cancelEdit} variant="outline" className="border-white/10 text-white/60 hover:text-white rounded-xl h-9 px-4">Cancel</Button>}</div>
      </form>
    </SectionCard>
    <SectionCard title={`Your projects (${projects.length})`}>
      {projects.length === 0 ? <p className="text-sm text-white/40">No projects yet. Add one using the form above.</p> : <div className="space-y-3">{projects.map(project => <div key={project.id} className="flex items-start gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
        {project.image ? <img src={project.image} alt="" className="w-16 h-16 rounded-lg object-cover bg-white/5" /> : <div className="w-16 h-16 rounded-lg bg-[#ff6a00]/10 flex items-center justify-center"><Briefcase size={20} className="text-[#ff6a00]" /></div>}
        <div className="flex-1 min-w-0"><div className="flex flex-wrap items-center gap-2 mb-1"><h4 className="font-bold text-white text-sm">{project.title}</h4><span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${statusClass(project.status)}`}>{project.status}</span>{project.featured && <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-[#ff6a00]/10 text-[#ff6a00]">On home</span>}</div><p className="text-xs text-white/45">{project.category}{project.tags.length ? ` · ${project.tags.join(', ')}` : ''}</p><p className="text-xs text-white/35 mt-1 line-clamp-2">{project.description}</p></div>
        <div className="flex gap-1.5 shrink-0"><button type="button" onClick={() => startEdit(project)} aria-label={`Edit ${project.title}`} className="w-8 h-8 rounded-lg bg-white/[0.04] border border-white/[0.07] flex items-center justify-center hover:border-[#ff6a00]/40 hover:text-[#ff6a00] transition-all text-white/50"><Edit3 size={14} /></button><button type="button" onClick={() => onChange(projects.filter(item => item.id !== project.id))} aria-label={`Delete ${project.title}`} className="w-8 h-8 rounded-lg bg-white/[0.04] border border-white/[0.07] flex items-center justify-center hover:border-red-500/40 hover:text-red-400 transition-all text-white/50"><Trash2 size={14} /></button></div>
      </div>)}</div>}
    </SectionCard>
  </div>;
}

/* ─── About Editor ───────────────────────────────────── */
function AboutEditor({ data, onChange }: { data: AboutData; onChange: (d: AboutData) => void }) {
  const [skillInput, setSkillInput] = useState('');
  const addSkill = () => {
    if (skillInput.trim()) { onChange({ ...data, skills: [...data.skills, skillInput.trim()] }); setSkillInput(''); }
  };
  const removeSkill = (i: number) => onChange({ ...data, skills: data.skills.filter((_, idx) => idx !== i) });

  return (
    <div className="space-y-5">
      <SectionCard title="Section Content">
        <div className="space-y-4">
          <div>
            <label className="text-[11px] font-semibold text-white/40 uppercase tracking-wider block mb-1.5">Section Heading</label>
            <Input value={data.heading} onChange={e => onChange({ ...data, heading: e.target.value })}
              className="bg-white/[0.04] border-white/[0.08] text-white focus-visible:ring-[#ff6a00] h-10 rounded-xl" />
          </div>
          <div>
            <label className="text-[11px] font-semibold text-white/40 uppercase tracking-wider block mb-1.5">Paragraph 1</label>
            <Textarea value={data.para1} onChange={e => onChange({ ...data, para1: e.target.value })}
              className="bg-white/[0.04] border-white/[0.08] text-white focus-visible:ring-[#ff6a00] rounded-xl min-h-[90px] resize-none" />
          </div>
          <div>
            <label className="text-[11px] font-semibold text-white/40 uppercase tracking-wider block mb-1.5">Paragraph 2</label>
            <Textarea value={data.para2} onChange={e => onChange({ ...data, para2: e.target.value })}
              className="bg-white/[0.04] border-white/[0.08] text-white focus-visible:ring-[#ff6a00] rounded-xl min-h-[90px] resize-none" />
          </div>
          <div>
            <label className="text-[11px] font-semibold text-white/40 uppercase tracking-wider block mb-1.5">About section image URL</label>
            <Input value={data.image} onChange={e => onChange({ ...data, image: e.target.value })} placeholder="https://… or /image.jpg" className="bg-white/[0.04] border-white/[0.08] text-white focus-visible:ring-[#ff6a00] h-10 rounded-xl" />
          </div>
          <div>
            <label className="text-[11px] font-semibold text-white/40 uppercase tracking-wider block mb-1.5">Years of Experience Badge</label>
            <Input value={data.experience} onChange={e => onChange({ ...data, experience: e.target.value })}
              placeholder="e.g. 1+"
              className="bg-white/[0.04] border-white/[0.08] text-white focus-visible:ring-[#ff6a00] h-10 rounded-xl w-32" />
          </div>
        </div>
      </SectionCard>

      <SectionCard title="Skills">
        <div className="flex flex-wrap gap-2 mb-3">
          {data.skills.map((skill, i) => (
            <div key={i} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.05] border border-white/[0.08] text-sm text-white/70 font-medium">
              {skill}
              <button onClick={() => removeSkill(i)} className="opacity-50 hover:opacity-100 transition-opacity">
                <X size={12} />
              </button>
            </div>
          ))}
        </div>
        <div className="flex gap-2">
          <Input value={skillInput} onChange={e => setSkillInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && addSkill()}
            placeholder="Add skill"
            className="bg-white/[0.04] border-white/[0.08] text-white focus-visible:ring-[#ff6a00] h-9 rounded-xl flex-1" />
          <Button onClick={addSkill} size="sm" className="bg-[#ff6a00] hover:bg-[#ff6a00]/90 text-white rounded-xl h-9 px-4 shrink-0">
            <Plus size={15} />
          </Button>
        </div>
      </SectionCard>
    </div>
  );
}

/* ─── Contact Editor ─────────────────────────────────── */
function ContactEditor({ data, onChange, pageSettings, onPageSettingsChange }: { data: ContactData; onChange: (d: ContactData) => void; pageSettings: Pick<PortfolioContent, 'contactTitle' | 'contactIntro' | 'responseNote' | 'footerTagline'>; onPageSettingsChange: (settings: typeof pageSettings) => void }) {
  return (
    <>
    <SectionCard title="Contact Information">
      <div className="space-y-4">
        <div>
          <label className="text-[11px] font-semibold text-white/40 uppercase tracking-wider block mb-1.5">Phone / WhatsApp</label>
          <Input value={data.phone} onChange={e => onChange({ ...data, phone: e.target.value })} className="bg-white/[0.04] border-white/[0.08] text-white focus-visible:ring-[#ff6a00] h-10 rounded-xl" />
        </div>
        <div>
          <label className="text-[11px] font-semibold text-white/40 uppercase tracking-wider block mb-1.5">Location</label>
          <Input value={data.location} onChange={e => onChange({ ...data, location: e.target.value })} className="bg-white/[0.04] border-white/[0.08] text-white focus-visible:ring-[#ff6a00] h-10 rounded-xl" />
        </div>
        <div>
          <label className="text-[11px] font-semibold text-white/40 uppercase tracking-wider block mb-1.5">Email Address</label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/30" />
            <Input value={data.email} onChange={e => onChange({ ...data, email: e.target.value })}
              className="bg-white/[0.04] border-white/[0.08] text-white focus-visible:ring-[#ff6a00] h-10 rounded-xl pl-10" />
          </div>
        </div>
        <div>
          <label className="text-[11px] font-semibold text-white/40 uppercase tracking-wider block mb-1.5">GitHub URL</label>
          <div className="relative">
            <Github className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/30" />
            <Input value={data.github} onChange={e => onChange({ ...data, github: e.target.value })}
              className="bg-white/[0.04] border-white/[0.08] text-white focus-visible:ring-[#ff6a00] h-10 rounded-xl pl-10" />
          </div>
        </div>
        <div>
          <label className="text-[11px] font-semibold text-white/40 uppercase tracking-wider block mb-1.5">LinkedIn URL</label>
          <div className="relative">
            <Linkedin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/30" />
            <Input value={data.linkedin} onChange={e => onChange({ ...data, linkedin: e.target.value })}
              className="bg-white/[0.04] border-white/[0.08] text-white focus-visible:ring-[#ff6a00] h-10 rounded-xl pl-10" />
          </div>
        </div>
        <div>
          <label className="text-[11px] font-semibold text-white/40 uppercase tracking-wider block mb-1.5">Availability Message</label>
          <Textarea value={data.availability} onChange={e => onChange({ ...data, availability: e.target.value })}
            className="bg-white/[0.04] border-white/[0.08] text-white focus-visible:ring-[#ff6a00] rounded-xl min-h-[80px] resize-none" />
        </div>
      </div>
    </SectionCard>
    <SectionCard title="Contact section and footer text">
      <div className="space-y-4">
        <label className="block text-[11px] font-semibold text-white/40 uppercase tracking-wider">Contact heading<Input value={pageSettings.contactTitle} onChange={e => onPageSettingsChange({ ...pageSettings, contactTitle: e.target.value })} className="mt-1.5 bg-white/[0.04] border-white/[0.08] text-white h-10 rounded-xl" /></label>
        <label className="block text-[11px] font-semibold text-white/40 uppercase tracking-wider">Contact introduction<Textarea value={pageSettings.contactIntro} onChange={e => onPageSettingsChange({ ...pageSettings, contactIntro: e.target.value })} className="mt-1.5 bg-white/[0.04] border-white/[0.08] text-white rounded-xl min-h-[70px]" /></label>
        <label className="block text-[11px] font-semibold text-white/40 uppercase tracking-wider">Response time note<Input value={pageSettings.responseNote} onChange={e => onPageSettingsChange({ ...pageSettings, responseNote: e.target.value })} className="mt-1.5 bg-white/[0.04] border-white/[0.08] text-white h-10 rounded-xl" /></label>
        <label className="block text-[11px] font-semibold text-white/40 uppercase tracking-wider">Footer tagline<Input value={pageSettings.footerTagline} onChange={e => onPageSettingsChange({ ...pageSettings, footerTagline: e.target.value })} className="mt-1.5 bg-white/[0.04] border-white/[0.08] text-white h-10 rounded-xl" /></label>
      </div>
    </SectionCard>
    </>
  );
}

/* ─── Messages Inbox ─────────────────────────────────── */
function MessagesInbox({ messages, onMarkRead, onDelete, openMessageId, loading, error, adminKey, onConnect, onDisconnect }: {
  messages: InboxMessage[];
  onMarkRead: (id: number) => void;
  onDelete: (id: number) => void;
  openMessageId: number | null;
  loading: boolean;
  error: string;
  adminKey: string;
  onConnect: (key: string) => void;
  onDisconnect: () => void;
}) {
  const [selected, setSelected] = useState<InboxMessage | null>(null);
  const [keyDraft, setKeyDraft] = useState('');

  useEffect(() => {
    if (!openMessageId) return;
    const message = messages.find(item => item.id === openMessageId);
    if (message) openMsg(message);
  }, [openMessageId]);

  const deleteMsg = (id: number) => {
    onDelete(id);
    if (selected?.id === id) setSelected(null);
  };
  const openMsg = (m: InboxMessage) => { setSelected({ ...m, read: true }); if (!m.read) onMarkRead(m.id); };

  const unread = messages.filter(m => !m.read).length;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-5 h-full">
      {!adminKey && <div className="lg:col-span-5"><SectionCard title="Connect the secure server inbox">
        <form onSubmit={event => { event.preventDefault(); if (keyDraft.trim()) onConnect(keyDraft.trim()); }} className="max-w-xl space-y-3">
          <p className="text-sm leading-relaxed text-white/50">Enter the admin key configured on the API server. Messages are stored on the server; this key is saved in this browser so you can use Admin across tabs and visits. Select Disconnect key to remove it.</p>
          <div className="flex gap-2"><Input type="password" value={keyDraft} onChange={event => setKeyDraft(event.target.value)} autoComplete="current-password" placeholder="Admin API key" className="bg-white/[0.04] border-white/[0.08] text-white" /><Button type="submit" className="bg-[#ff6a00] hover:bg-[#ff6a00]/90 text-white">Connect</Button></div>
          {error && <p role="alert" className="text-xs text-red-400">{error}</p>}
        </form>
      </SectionCard></div>}
      {adminKey && error && <div className="lg:col-span-5 rounded-xl border border-red-500/20 bg-red-500/5 p-4 text-sm text-red-300" role="alert">{error}<button onClick={onDisconnect} className="ml-3 underline underline-offset-2">Disconnect key</button></div>}
      {adminKey && loading && <div className="lg:col-span-5 text-xs text-white/40">Loading messages from the server…</div>}
      {adminKey && <>
      {/* List */}
      <div className="lg:col-span-2 space-y-3">
        <div className="flex items-center justify-between mb-1">
          <h3 className="text-sm font-semibold text-white/50 uppercase tracking-widest">Inbox</h3>
          {unread > 0 && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#ff6a00] text-white">{unread} new</span>
          )}
        </div>
        {messages.length === 0 && (
          <div className="text-center py-12 text-white/30 text-sm">No messages yet</div>
        )}
          {messages.map(m => (
          <button
            key={m.id}
            onClick={() => openMsg(m)}
            className={`w-full text-left p-4 rounded-xl border transition-all ${
              selected?.id === m.id
                ? 'bg-[#ff6a00]/10 border-[#ff6a00]/30'
                : !m.read
                  ? 'bg-[#ff6a00]/5 border-[#ff6a00]/15 hover:border-[#ff6a00]/30'
                  : 'bg-white/[0.02] border-white/[0.06] hover:border-white/[0.12]'
            }`}
          >
            <div className="flex items-center gap-3 mb-1">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#ff6a00]/30 to-[#ff6a00]/10 flex items-center justify-center font-bold text-xs text-[#ff6a00] shrink-0">
                {m.name[0]}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <p className="text-xs font-bold text-white truncate">{m.name}</p>
                  {!m.read && <span className="w-1.5 h-1.5 rounded-full bg-[#ff6a00] shrink-0" />}
                </div>
                <p className="text-[10px] text-white/40 truncate">{m.subject}</p>
              </div>
              <p className="text-[10px] text-white/25 shrink-0">{new Date(m.date).toLocaleDateString()}</p>
            </div>
            <p className="text-[11px] text-white/40 line-clamp-1 pl-11">{m.message}</p>
          </button>
        ))}
      </div>

      {/* Detail */}
      <div className="lg:col-span-3">
        {selected ? (
          <div className="bg-[#111] border border-white/[0.07] rounded-2xl p-6 h-full">
            <div className="flex items-start justify-between mb-5">
              <div>
                <h4 className="font-bold text-white text-base mb-1">{selected.subject}</h4>
                <p className="text-xs text-white/40">{selected.name} · {selected.email}</p>
                <p className="text-[10px] text-white/25 mt-0.5">{new Date(selected.date).toLocaleString()}</p>
              </div>
              <button
                onClick={() => deleteMsg(selected.id)}
                className="w-8 h-8 rounded-lg bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400 hover:bg-red-500/20 transition-colors"
              >
                <Trash2 size={14} />
              </button>
            </div>
            <div className="bg-white/[0.03] rounded-xl p-5 border border-white/[0.06]">
              <p className="text-sm text-white/70 leading-relaxed">{selected.message}</p>
            </div>
            <div className="mt-5 pt-4 border-t border-white/[0.06]">
              <a
                href={`mailto:${selected.email}?subject=Re: ${selected.subject}`}
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#ff6a00] hover:text-[#ff6a00]/80 transition-colors"
              >
                <Mail size={14} /> Reply via email
              </a>
            </div>
          </div>
        ) : (
          <div className="bg-[#111] border border-white/[0.07] rounded-2xl flex items-center justify-center h-48 lg:h-full">
            <div className="text-center">
              <MessageSquare className="h-8 w-8 text-white/15 mx-auto mb-2" />
              <p className="text-sm text-white/30">Select a message to read</p>
            </div>
          </div>
        )}
      </div>
      <div className="lg:col-span-5 flex items-center justify-between text-xs text-white/35"><span>Inbox connected to the portfolio database</span><button onClick={onDisconnect} className="hover:text-white">Disconnect</button></div>
      </>}
    </div>
  );
}

/* ─── Main Admin Component ───────────────────────────── */
export default function Admin() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('Changes saved successfully');
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [openMessageId, setOpenMessageId] = useState<number | null>(null);
  const [, navigate] = useLocation();

  const [content, setContent] = useState<PortfolioContent>(readPortfolioContent);
  const [adminKey, setAdminKey] = useState(readAdminApiKey);
  const [messages, setMessages] = useState<InboxMessage[]>([]);
  const [inboxLoading, setInboxLoading] = useState(false);
  const [inboxError, setInboxError] = useState('');
  const [projects, setProjects] = useState<Project[]>(readProjects);
  const messageIds = useRef<Set<number> | null>(null);

  useEffect(() => {
    const syncAdminKey = (event: StorageEvent) => {
      if (event.key !== ADMIN_API_KEY_STORAGE_KEY) return;
      messageIds.current = null;
      setInboxError('');
      setAdminKey(event.newValue ?? '');
    };
    window.addEventListener('storage', syncAdminKey);
    return () => window.removeEventListener('storage', syncAdminKey);
  }, []);

  useEffect(() => {
    let mounted = true;
    void Promise.all([fetchSharedPortfolioContent(), fetchSharedProjects()]).then(([sharedContent, sharedProjects]) => {
      if (!mounted) return;
      if (sharedContent) setContent(sharedContent);
      if (sharedProjects) setProjects(sharedProjects);
    }).catch(() => { /* Keep local/default values until shared data is available. */ });
    return () => { mounted = false; };
  }, []);

  const refreshInbox = useCallback(async (notify = false) => {
    if (!adminKey) { setMessages([]); setInboxLoading(false); return; }
    if (messageIds.current === null) setInboxLoading(true);
    try {
      const response = await fetch('/api/admin/messages', { headers: { Authorization: `Bearer ${adminKey}` } });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || `Inbox request failed (${response.status}).`);
      const updated = result as InboxMessage[];
      const previousIds = messageIds.current;
      messageIds.current = new Set(updated.map(message => message.id));
      setMessages(updated);
      setInboxError('');
      if (notify && previousIds && 'Notification' in window && Notification.permission === 'granted') {
        updated.filter(message => !message.read && !previousIds.has(message.id)).forEach(message => new Notification(`New portfolio message from ${message.name}`, { body: message.subject }));
      }
    } catch (error) {
      setMessages([]);
      setInboxError(error instanceof Error ? error.message : 'Could not connect to the server inbox.');
    } finally {
      setInboxLoading(false);
    }
  }, [adminKey]);

  useEffect(() => {
    messageIds.current = null;
    if (!adminKey) { setMessages([]); setInboxError(''); return; }
    void refreshInbox(false);
    const poll = window.setInterval(() => void refreshInbox(true), 10000);
    return () => window.clearInterval(poll);
  }, [adminKey, refreshInbox]);

  const connectAdminKey = (key: string) => {
    let savedAcrossTabs = false;
    try {
      localStorage.setItem(ADMIN_API_KEY_STORAGE_KEY, key);
      savedAcrossTabs = true;
    } catch {
      sessionStorage.setItem(ADMIN_API_KEY_STORAGE_KEY, key);
    }
    if (savedAcrossTabs) sessionStorage.removeItem(ADMIN_API_KEY_STORAGE_KEY);
    messageIds.current = null;
    setInboxError('');
    setAdminKey(key);
  };

  const disconnectAdminKey = () => {
    localStorage.removeItem(ADMIN_API_KEY_STORAGE_KEY);
    sessionStorage.removeItem(ADMIN_API_KEY_STORAGE_KEY);
    messageIds.current = null;
    setAdminKey('');
    setMessages([]);
  };

  const markMessageRead = async (id: number) => {
    try {
      const response = await fetch(`/api/admin/messages/${id}/read`, { method: 'PATCH', headers: { Authorization: `Bearer ${adminKey}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ read: true }) });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || 'Could not mark message as read.');
      await refreshInbox(false);
    } catch (error) { setInboxError(error instanceof Error ? error.message : 'Could not update the message.'); }
  };

  const deleteMessage = async (id: number) => {
    try {
      const response = await fetch(`/api/admin/messages/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${adminKey}` } });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || 'Could not delete message.');
      setMessages(current => current.filter(message => message.id !== id));
      if (openMessageId === id) setOpenMessageId(null);
    } catch (error) { setInboxError(error instanceof Error ? error.message : 'Could not delete the message.'); }
  };

  const unreadCount = adminKey && !inboxError ? messages.filter(m => !m.read).length : 0;

  const triggerSave = async () => {
    try {
      if (!adminKey) throw new Error('Connect your admin key in Messages before saving shared portfolio changes.');
      if (activeTab === 'projects') {
        const response = await fetch('/api/admin/portfolio/projects', {
          method: 'PUT',
          headers: { Authorization: `Bearer ${adminKey}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ projects }),
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(result.error || 'Could not save projects.');
        saveProjects(projects);
      } else {
        let contentToSave = content;
        if (activeTab === 'services') {
          const services = [];
          for (const service of content.services) {
            if (service.image?.startsWith('data:image/')) {
              const response = await fetch(`/api/admin/service-images/${service.id}`, {
                method: 'PUT',
                headers: { Authorization: `Bearer ${adminKey}`, 'Content-Type': 'application/json' },
                body: JSON.stringify({ image: service.image }),
              });
              const result = await response.json().catch(() => ({}));
              if (!response.ok) throw new Error(result.error || `Could not save the photo for ${service.title}.`);
              services.push({ ...service, image: result.imageUrl || `/api/service-images/${service.id}` });
            } else services.push(service);
          }
          contentToSave = { ...content, services };
          setContent(contentToSave);
        }
        if (activeTab === 'home' && content.hero.profilePhoto.startsWith('data:image/')) {
          const response = await fetch('/api/admin/profile-photo', {
            method: 'PUT',
            headers: { Authorization: `Bearer ${adminKey}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({ image: content.hero.profilePhoto }),
          });
          const result = await response.json().catch(() => ({}));
          if (!response.ok) throw new Error(result.error || 'Could not save the profile photo.');
          contentToSave = { ...content, hero: { ...content.hero, profilePhoto: result.photoUrl || '/api/profile-photo' } };
          setContent(contentToSave);
        }
        const response = await fetch('/api/admin/portfolio/content', {
          method: 'PUT',
          headers: { Authorization: `Bearer ${adminKey}`, 'Content-Type': 'application/json' },
          body: JSON.stringify(contentToSave),
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(result.error || 'Could not save portfolio content.');
        savePortfolioContent(contentToSave);
      }
      setToastMessage('Changes saved successfully');
    } catch (error) {
      console.error('Could not save admin changes.', error);
      setToastMessage(error instanceof Error ? error.message : 'Could not save. Check browser storage and try again.');
    }
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const activeNav = NAV.find(n => n.id === activeTab);

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <DashboardOverview messages={messages} services={content.services} availableForWork={content.hero.availableForWork} onNavigate={setActiveTab} inboxConnected={Boolean(adminKey) && !inboxError} />;
      case 'home': return <HomeEditor data={content.hero} onChange={hero => setContent(prev => ({ ...prev, hero }))} stats={content.stats} onStatsChange={stats => setContent(prev => ({ ...prev, stats }))} />;
      case 'services': return <ServicesEditor services={content.services} onChange={services => setContent(prev => ({ ...prev, services }))} intro={content.servicesIntro} onIntroChange={servicesIntro => setContent(prev => ({ ...prev, servicesIntro }))} />;
      case 'projects': return <ProjectsEditor projects={projects} onChange={setProjects} />;
      case 'about': return <AboutEditor data={content.about} onChange={about => setContent(prev => ({ ...prev, about }))} />;
      case 'contact': return <ContactEditor data={content.contact} onChange={contact => setContent(prev => ({ ...prev, contact }))} pageSettings={{ contactTitle: content.contactTitle, contactIntro: content.contactIntro, responseNote: content.responseNote, footerTagline: content.footerTagline }} onPageSettingsChange={settings => setContent(prev => ({ ...prev, ...settings }))} />;
      case 'messages': return <MessagesInbox messages={messages} onMarkRead={markMessageRead} onDelete={deleteMessage} openMessageId={openMessageId} loading={inboxLoading} error={inboxError} adminKey={adminKey} onConnect={connectAdminKey} onDisconnect={disconnectAdminKey} />;
      default: return null;
    }
  };

  return (
    <div className="min-h-screen bg-[#0d0d0d] text-white flex overflow-hidden" style={{ fontFamily: 'Inter, sans-serif' }}>

      {/* ── Sidebar overlay (mobile) ── */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/60 z-30 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* ── Sidebar ── */}
      <aside
        className={`fixed lg:relative top-0 left-0 h-full lg:h-screen w-64 bg-[#0a0a0a] border-r border-white/[0.06] flex flex-col z-40 transition-transform duration-300 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Logo */}
        <div className="p-6 border-b border-white/[0.06]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#ff6a00] flex items-center justify-center font-black text-white text-sm">
              RKR
            </div>
            <div>
              <p className="text-sm font-black text-white">Admin Panel</p>
              <p className="text-[10px] text-white/35">Portfolio Manager</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {NAV.map(item => (
            <button
              key={item.id}
              onClick={() => { setActiveTab(item.id); setSidebarOpen(false); }}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all relative ${
                activeTab === item.id
                  ? 'bg-[#ff6a00]/15 text-[#ff6a00] border border-[#ff6a00]/20'
                  : 'text-white/50 hover:text-white hover:bg-white/[0.04]'
              }`}
            >
              <item.icon size={16} />
              {item.label}
              {item.id === 'messages' && unreadCount > 0 && (
                <span className="ml-auto w-5 h-5 rounded-full bg-[#ff6a00] flex items-center justify-center text-[10px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </button>
          ))}
        </nav>

        {/* Footer */}
        <div className="p-3 border-t border-white/[0.06] space-y-1">
          <a
            href="/"
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-white/50 hover:text-white hover:bg-white/[0.04] transition-all"
          >
            <Eye size={16} /> View Portfolio
          </a>
          <button onClick={() => { disconnectAdminKey(); navigate('/'); }} className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-white/30 hover:text-white hover:bg-white/[0.04] transition-all">
            <LogOut size={16} /> Exit Admin
          </button>
        </div>
      </aside>

      {/* ── Main ── */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">

        {/* Topbar */}
        <header className="h-14 sm:h-16 border-b border-white/[0.06] flex items-center px-4 sm:px-6 gap-4 bg-[#0d0d0d] shrink-0">
          <button
            className="lg:hidden w-8 h-8 rounded-lg bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-white/60 hover:text-white transition-colors"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            <Menu size={16} />
          </button>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 text-xs text-white/30">
              <span>Admin</span>
              <ChevronRight size={12} />
              <span className="text-white/70 font-medium">{activeNav?.label}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {activeTab !== 'dashboard' && activeTab !== 'messages' && (
              <Button
                onClick={triggerSave}
                size="sm"
                className="bg-[#ff6a00] hover:bg-[#ff6a00]/90 text-white rounded-xl h-8 sm:h-9 px-3 sm:px-5 text-xs sm:text-sm font-semibold shadow-[0_0_15px_rgba(255,106,0,0.3)]"
              >
                <Save size={14} className="mr-1.5" /> Save Changes
              </Button>
            )}
            <div className="relative">
              <button aria-label="Notifications" aria-expanded={notificationOpen} onClick={() => setNotificationOpen(open => !open)} className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-white/50 hover:text-white transition-colors">
                <Bell size={15} />
              </button>
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#ff6a00] text-[9px] font-black text-white flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
              {notificationOpen && <div className="absolute right-0 top-11 z-50 w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-white/10 bg-[#111] p-4 shadow-2xl">
                <div className="mb-3 flex items-center justify-between"><p className="text-sm font-bold text-white">Notifications</p><span className="text-xs text-white/40">{unreadCount} unread</span></div>
                {!adminKey ? <p className="py-3 text-xs text-white/40">Connect the secure inbox from Messages to receive server notifications.</p> : inboxError ? <p className="py-3 text-xs text-red-300">{inboxError}</p> : messages.filter(message => !message.read).slice(0, 5).length === 0 ? <p className="py-3 text-xs text-white/40">You’re all caught up. New server messages will appear here.</p> : <div className="max-h-64 space-y-2 overflow-y-auto">{messages.filter(message => !message.read).slice(0, 5).map(message => <button key={message.id} onClick={() => { setOpenMessageId(message.id); setActiveTab('messages'); setNotificationOpen(false); }} className="w-full rounded-xl border border-white/[0.06] bg-white/[0.03] p-3 text-left hover:border-[#ff6a00]/30"><span className="block truncate text-xs font-semibold text-white">{message.name}</span><span className="mt-1 block truncate text-[11px] text-white/45">{message.subject}</span><span className="mt-1 block text-[10px] text-white/30">{new Date(message.date).toLocaleString()}</span></button>)}</div>}
                {adminKey && !inboxError && 'Notification' in window && <button onClick={async () => { try { const permission = await Notification.requestPermission(); setToastMessage(permission === 'granted' ? 'Desktop notifications enabled' : 'Desktop notifications were not enabled'); } catch { setToastMessage('Desktop notifications are not supported here'); } setShowToast(true); window.setTimeout(() => setShowToast(false), 3000); setNotificationOpen(false); }} className="mt-3 w-full rounded-lg border border-white/[0.08] px-3 py-2 text-left text-[11px] font-medium text-white/50 hover:text-white">Enable desktop notifications</button>}
              </div>}
            </div>
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-[#ff6a00]/40 to-[#ff6a00]/10 border border-[#ff6a00]/20 flex items-center justify-center font-black text-[#ff6a00] text-xs sm:text-sm">
              R
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
          >
            {/* Page heading */}
            <div className="mb-6">
              <h1 className="text-xl sm:text-2xl font-black text-white" style={{ fontFamily: 'Poppins, sans-serif' }}>
                {activeNav?.label}
              </h1>
              <p className="text-xs sm:text-sm text-white/40 mt-0.5">
                {activeTab === 'dashboard' && 'Overview of your portfolio content and activity'}
                {activeTab === 'home' && 'Edit your hero section content, roles, and CTA buttons'}
                {activeTab === 'services' && 'Manage the services you offer on your portfolio'}
                {activeTab === 'projects' && 'Add, edit, and organize projects by their current status'}
                {activeTab === 'about' && 'Update your bio, skills, and experience details'}
                {activeTab === 'contact' && 'Edit your contact information and social links'}
                {activeTab === 'messages' && 'View and manage messages sent through your portfolio'}
              </p>
            </div>

            {renderContent()}
          </motion.div>
        </main>
      </div>

      <SaveToast show={showToast} message={toastMessage} />
    </div>
  );
}
