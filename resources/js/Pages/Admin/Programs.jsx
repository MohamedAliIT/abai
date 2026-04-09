// resources/js/Pages/Admin/Programs.jsx
import React, { useState } from 'react';
import { usePage } from '@inertiajs/react';
import { Inertia } from '@inertiajs/inertia';
import AdminLayout from '@/Layouts/AdminLayout';

// shadcn/ui
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import {
  Dialog,
  DialogHeader,
  DialogTitle,
  DialogContent,
  DialogDescription,
} from '@/components/ui/dialog';
import { Plus, Edit, Trash2, ExternalLink } from 'lucide-react';

const BLANK = {
  id: null,
  // i18n
  title_en: '', title_ar: '',
  desc_en:  '', desc_ar:  '',

  // meta
  status: 'draft',        // draft|published|archived
  starts_at: '',          // datetime-local
  ends_at:   '',
  mode: 'onsite',         // online|onsite|mixed
  platform: 'zoom',       // zoom|teams|meet|webex|custom
  join_url: '',
  venue: '',
  city:  '',
  apply_url: '',
  contact_email: '',
  contact_phone: '',
  is_featured: false,
  is_active:   true,
  sort_order:  0,

  // files
  thumbnail: null,
  brochure:  null,
};

const MODES = [
  { key: 'online', label: 'Online' },
  { key: 'onsite', label: 'On-site' },
  { key: 'mixed',  label: 'Hybrid' },
];
const PLATFORMS = [
  { key: 'zoom',  label: 'Zoom' },
  { key: 'teams', label: 'Microsoft Teams' },
  { key: 'meet',  label: 'Google Meet' },
  { key: 'webex', label: 'Webex' },
  { key: 'custom',label: 'Custom' },
];

export default function Programs() {
  const { programs = [], errors = {}, locale } = usePage().props;
  const isArUI = locale === 'ar';

  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(BLANK);
  const [prev, setPrev] = useState(locale); // preview language

  const resetDialog = () => { setOpen(false); setForm(BLANK); };

  const submit = (e) => {
    e.preventDefault();

    const fd = new FormData();
    // i18n
    fd.append('title[en]', form.title_en);
    fd.append('title[ar]', form.title_ar);
    fd.append('description[en]', form.desc_en);
    fd.append('description[ar]', form.desc_ar);

    // meta
    if (form.status)     fd.append('status', form.status);
    if (form.starts_at)  fd.append('starts_at', form.starts_at);
    if (form.ends_at)    fd.append('ends_at', form.ends_at);
    if (form.mode)       fd.append('mode', form.mode);
    if (form.mode !== 'onsite') {
      if (form.platform) fd.append('platform', form.platform);
      if (form.join_url) fd.append('join_url', form.join_url);
    }
    if (form.mode !== 'online') {
      if (form.venue)    fd.append('venue', form.venue);
      if (form.city)     fd.append('city', form.city);
    }
    if (form.apply_url)     fd.append('apply_url', form.apply_url);
    if (form.contact_email) fd.append('contact_email', form.contact_email);
    if (form.contact_phone) fd.append('contact_phone', form.contact_phone);
    fd.append('is_featured', form.is_featured ? '1' : '0');
    fd.append('is_active',   form.is_active ? '1' : '0');
    fd.append('sort_order',  String(form.sort_order ?? 0));

    // files
    if (form.thumbnail) fd.append('thumbnail', form.thumbnail);
    if (form.brochure)  fd.append('brochure',  form.brochure);

    const url = form.id ? `/admin/programs/${form.id}` : '/admin/programs';
    Inertia.post(url, fd, {
      forceFormData: true,
      onSuccess: resetDialog,
    });
  };

  const edit = (p) => {
    setForm({
      id: p.id,
      title_en: p.title?.en ?? '',
      title_ar: p.title?.ar ?? '',
      desc_en:  p.description?.en ?? '',
      desc_ar:  p.description?.ar ?? '',

      status: p.status ?? 'draft',
      starts_at: p.starts_at ? p.starts_at.slice(0,16) : '',
      ends_at:   p.ends_at   ? p.ends_at.slice(0,16)   : '',
      mode: p.mode ?? 'onsite',
      platform: p.platform ?? 'zoom',
      join_url: p.join_url ?? '',
      venue: p.venue ?? '',
      city:  p.city  ?? '',
      apply_url: p.apply_url ?? '',
      contact_email: p.contact_email ?? '',
      contact_phone: p.contact_phone ?? '',
      is_featured: !!p.is_featured,
      is_active:   p.is_active !== false,
      sort_order:  p.sort_order ?? 0,

      thumbnail: null,
      brochure:  null,
    });
    setOpen(true);
  };

  const del = (id) => {
    if (confirm(isArUI ? 'حذف هذا البرنامج؟' : 'Delete this program?')) {
      Inertia.delete(`/admin/programs/${id}`);
    }
  };

  const isOnline = form.mode === 'online' || form.mode === 'mixed';
  const isOnsite = form.mode === 'onsite' || form.mode === 'mixed';

  return (
    <AdminLayout title="Programs">
      <Card>
        <CardContent className="p-6 space-y-6">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-semibold">{isArUI ? 'البرامج' : 'Programs'}</h1>
            <Button size="sm" onClick={()=>setOpen(true)} className="gap-1">
              <Plus className="w-4 h-4" /> {isArUI ? 'إضافة' : 'Add'}
            </Button>
          </div>

          {/* language toggle for list preview */}
          <div className="flex gap-2">
            {['en','ar'].map((lg)=>(
              <Button
                key={lg}
                size="sm"
                variant={prev===lg?'default':'outline'}
                onClick={()=>setPrev(lg)}
              >
                {lg.toUpperCase()}
              </Button>
            ))}
          </div>

          <Separator />

          {programs.length === 0 ? (
            <p className="text-muted-foreground">No programs.</p>
          ) : (
            <ul className="space-y-3">
              {programs.map((p)=>(
                <li key={p.id} className="border rounded-lg p-4 bg-white flex justify-between gap-4 hover:shadow-sm">
                  <div className="space-y-1 w-full">
                    <div className="flex items-center gap-2">
                      {p.apply_url && (
                        <a href={p.apply_url} target="_blank" rel="noopener" className="inline-flex items-center text-blue-600 text-xs">
                          <ExternalLink className="w-3 h-3 mr-1" /> Apply
                        </a>
                      )}
                      {p.mode && (
                        <span className="text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                          {p.mode}
                        </span>
                      )}
                      {p.city && (
                        <span className="text-xs px-2 py-0.5 rounded bg-indigo-50 text-indigo-700">
                          {p.city}
                        </span>
                      )}
                    </div>
                    <h2 className="font-bold text-blue-700">{p.title?.[prev]}</h2>
                    {p.starts_at && (
                      <p className="text-xs text-muted-foreground">
                        {new Date(p.starts_at).toLocaleString()}
                        {p.ends_at ? ` → ${new Date(p.ends_at).toLocaleString()}` : ''}
                      </p>
                    )}
                    <p className="text-sm text-muted-foreground whitespace-pre-wrap">{p.description?.[prev]}</p>
                  </div>
                  <div className="flex flex-col gap-2 shrink-0">
                    <Button size="icon" variant="ghost" onClick={()=>edit(p)}><Edit className="w-4 h-4" /></Button>
                    <Button size="icon" variant="destructive" onClick={()=>del(p.id)}><Trash2 className="w-4 h-4" /></Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      {/* dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl" aria-describedby={undefined}>
          <DialogHeader>
            <DialogTitle>
              {form.id ? (isArUI?'تعديل برنامج':'Edit Program') : (isArUI?'برنامج جديد':'Add Program')}
            </DialogTitle>
            <DialogDescription className="sr-only">
              {isArUI ? 'نموذج إدارة البرامج' : 'Programs editor form'}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={submit} className="space-y-4">
            {/* titles */}
            <div className="grid md:grid-cols-2 gap-3">
              <Input placeholder="Title (EN)" value={form.title_en} onChange={(e)=>setForm({...form, title_en:e.target.value})} required />
              <Input dir="rtl" placeholder="العنوان (AR)" value={form.title_ar} onChange={(e)=>setForm({...form, title_ar:e.target.value})} required />
            </div>
            {errors['title.en'] && <p className="text-xs text-red-600">{errors['title.en']}</p>}
            {errors['title.ar'] && <p className="text-xs text-red-600">{errors['title.ar']}</p>}

            {/* descriptions */}
            <div className="grid md:grid-cols-2 gap-3">
              <Textarea rows={3} placeholder="Description (EN)" value={form.desc_en} onChange={(e)=>setForm({...form, desc_en:e.target.value})} />
              <Textarea rows={3} dir="rtl" placeholder="الوصف (AR)" value={form.desc_ar} onChange={(e)=>setForm({...form, desc_ar:e.target.value})} />
            </div>

            {/* schedule */}
            <div className="grid md:grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-medium">Starts at</label>
                <Input type="datetime-local" value={form.starts_at} onChange={(e)=>setForm({...form, starts_at:e.target.value})} />
              </div>
              <div>
                <label className="text-sm font-medium">Ends at</label>
                <Input type="datetime-local" value={form.ends_at} onChange={(e)=>setForm({...form, ends_at:e.target.value})} />
              </div>
            </div>

            {/* mode / platform */}
            <div className="grid md:grid-cols-3 gap-3">
              <div>
                <label className="text-sm font-medium">Mode</label>
                <select className="w-full border rounded-md h-10 px-3" value={form.mode} onChange={(e)=>setForm({...form, mode:e.target.value})}>
                  {MODES.map(m => <option key={m.key} value={m.key}>{m.label}</option>)}
                </select>
              </div>
              <div>
                <label className="text-sm font-medium">Platform</label>
                <select className="w-full border rounded-md h-10 px-3" value={form.platform} onChange={(e)=>setForm({...form, platform:e.target.value})} disabled={!isOnline}>
                  {PLATFORMS.map(p => <option key={p.key} value={p.key}>{p.label}</option>)}
                </select>
              </div>
              <div>
                <label className="text-sm font-medium">Join URL</label>
                <Input type="url" placeholder="https://…" value={form.join_url} onChange={(e)=>setForm({...form, join_url:e.target.value})} disabled={!isOnline} />
              </div>
            </div>

            {/* onsite */}
            <div className="grid md:grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-medium">Venue</label>
                <Input placeholder="Hall / Building / Address" value={form.venue} onChange={(e)=>setForm({...form, venue:e.target.value})} disabled={!isOnsite} />
              </div>
              <div>
                <label className="text-sm font-medium">City</label>
                <Input placeholder="Abu Dhabi, Dubai …" value={form.city} onChange={(e)=>setForm({...form, city:e.target.value})} disabled={!isOnsite} />
              </div>
            </div>

            {/* links & contacts */}
            <div className="grid md:grid-cols-3 gap-3">
              <div>
                <label className="text-sm font-medium">Apply URL</label>
                <Input type="url" placeholder="https://…" value={form.apply_url} onChange={(e)=>setForm({...form, apply_url:e.target.value})} />
              </div>
              <div>
                <label className="text-sm font-medium">Contact Email</label>
                <Input type="email" placeholder="name@example.com" value={form.contact_email} onChange={(e)=>setForm({...form, contact_email:e.target.value})} />
              </div>
              <div>
                <label className="text-sm font-medium">Contact Phone</label>
                <Input placeholder="+971…" value={form.contact_phone} onChange={(e)=>setForm({...form, contact_phone:e.target.value})} />
              </div>
            </div>

            {/* flags */}
            <div className="grid md:grid-cols-3 gap-3">
              <div className="flex items-center gap-2">
                <input id="featured" type="checkbox" className="h-4 w-4" checked={form.is_featured} onChange={(e)=>setForm({...form, is_featured:e.target.checked})} />
                <label htmlFor="featured" className="text-sm">Featured</label>
              </div>
              <div className="flex items-center gap-2">
                <input id="active" type="checkbox" className="h-4 w-4" checked={form.is_active} onChange={(e)=>setForm({...form, is_active:e.target.checked})} />
                <label htmlFor="active" className="text-sm">Active</label>
              </div>
              <div>
                <label className="text-sm font-medium">Sort Order</label>
                <Input type="number" value={form.sort_order} onChange={(e)=>setForm({...form, sort_order: Number(e.target.value)})} />
              </div>
            </div>

            {/* files */}
            <div className="grid md:grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-medium">Thumbnail (image)</label>
                <Input type="file" accept="image/*" onChange={(e)=>setForm({...form, thumbnail: e.target.files?.[0] || null})} />
              </div>
              <div>
                <label className="text-sm font-medium">Brochure (PDF/DOC)</label>
                <Input type="file" accept=".pdf,.doc,.docx" onChange={(e)=>setForm({...form, brochure: e.target.files?.[0] || null})} />
              </div>
            </div>

            {/* server errors (key examples) */}
            <div className="space-y-1">
              {errors['join_url'] && <p className="text-xs text-red-600">{errors['join_url']}</p>}
              {errors['venue'] && <p className="text-xs text-red-600">{errors['venue']}</p>}
              {errors['city'] && <p className="text-xs text-red-600">{errors['city']}</p>}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" type="button" onClick={resetDialog}>{isArUI?'إلغاء':'Cancel'}</Button>
              <Button type="submit">{form.id ? (isArUI?'حفظ':'Update') : (isArUI?'إضافة':'Add')}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
