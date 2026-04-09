// resources/js/Pages/Admin/Resources.jsx
import React, { useState } from 'react';
import { usePage } from '@inertiajs/react';
import { Inertia } from '@inertiajs/inertia';
import AdminLayout from '@/Layouts/AdminLayout';

// shadcn/ui
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogHeader,
  DialogTitle,
  DialogContent,
  DialogDescription,
} from '@/components/ui/dialog';
import { Plus, Edit, Trash2, ExternalLink, Tag } from 'lucide-react';

const EMPTY = {
  id: null,
  title_en: '', title_ar: '',
  desc_en:  '', desc_ar:  '',
  link: '',
  source: '',
  category: '',
  tags_csv: '',
  is_featured: false,
  is_active:   true,
  sort_order:  0,
  published_at: '',
  thumbnail: null,
};

export default function Resources() {
  const { resources = [], errors = {}, locale } = usePage().props;
  const isArUI = locale === 'ar';

  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [lang, setLang] = useState(locale); // preview language

  const reset = () => { setOpen(false); setForm(EMPTY); };

  const submit = (e) => {
    e.preventDefault();

    const fd = new FormData();
    fd.append('title[en]', form.title_en);
    fd.append('title[ar]', form.title_ar);
    if (form.desc_en) fd.append('description[en]', form.desc_en);
    if (form.desc_ar) fd.append('description[ar]', form.desc_ar);
    fd.append('link', form.link);
    if (form.source)   fd.append('source', form.source);
    if (form.category) fd.append('category', form.category);
    if (form.tags_csv) {
      // server expects array; نرسلها كسلسلة JSON أو كحقول متكررة — نستخدم JSON أبسط
      try {
        const arr = form.tags_csv.split(',').map(t=>t.trim()).filter(Boolean);
        fd.append('tags[]', ''); // لضمان مصفوفة حتى لو فاضية ببعض الإصدارات
        arr.forEach((t)=> fd.append('tags[]', t));
      } catch {}
    }
    fd.append('is_featured', form.is_featured ? '1' : '0');
    fd.append('is_active',   form.is_active ? '1' : '0');
    fd.append('sort_order',  String(form.sort_order ?? 0));
    if (form.published_at) fd.append('published_at', form.published_at);
    if (form.thumbnail)    fd.append('thumbnail', form.thumbnail);

    const url = form.id ? `/admin/resources/${form.id}` : '/admin/resources';
    Inertia.post(url, fd, {
      forceFormData: true,
      onSuccess: reset,
    });
  };

  const edit = (r) => {
    const tags_csv = Array.isArray(r.tags) ? r.tags.join(', ') : '';
    setForm({
      id: r.id,
      title_en: r.title?.[ 'en'] ?? '',
      title_ar: r.title?.[ 'ar'] ?? '',
      desc_en:  r.description?.['en'] ?? '',
      desc_ar:  r.description?.['ar'] ?? '',
      link: r.link ?? '',
      source: r.source ?? '',
      category: r.category ?? '',
      tags_csv,
      is_featured: !!r.is_featured,
      is_active:   r.is_active !== false,
      sort_order:  r.sort_order ?? 0,
      published_at: r.published_at ? r.published_at.slice(0,16) : '',
      thumbnail: null,
    });
    setOpen(true);
  };

  const del = (id) => {
    if (confirm(isArUI ? 'حذف هذا المصدر؟' : 'Delete this resource?')) {
      Inertia.delete(`/admin/resources/${id}`);
    }
  };

  return (
    <AdminLayout title="Resources">
      <Card>
        <CardContent className="p-6 space-y-6">
          {/* header */}
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-semibold">{isArUI ? 'المصادر' : 'Resources'}</h1>
            <Button size="sm" className="gap-1" onClick={()=>setOpen(true)}>
              <Plus className="w-4 h-4"/> {isArUI ? 'إضافة' : 'Add'}
            </Button>
          </div>

          {/* list language toggle */}
          <div className="flex gap-2">
            {['en','ar'].map((lg)=>(
              <Button key={lg} size="sm" variant={lang===lg?'default':'outline'} onClick={()=>setLang(lg)}>
                {lg.toUpperCase()}
              </Button>
            ))}
          </div>

          <Separator />

          {resources.length === 0 ? (
            <p className="text-muted-foreground py-10 text-center">
              {isArUI ? 'لا توجد مصادر.' : 'No resources.'}
            </p>
          ) : (
            <ul className="space-y-3">
              {resources.map((r)=>(
                <li key={r.id} className="border rounded-lg p-4 bg-white flex justify-between gap-4 hover:shadow-sm">
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      {r.category && (
                        <span className="text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-700">{r.category}</span>
                      )}
                      {r.source && (
                        <span className="text-xs px-2 py-0.5 rounded bg-amber-50 text-amber-700">{r.source}</span>
                      )}
                      {Array.isArray(r.tags) && r.tags.length>0 && (
                        <span className="text-xs text-slate-500 inline-flex items-center gap-1">
                          <Tag className="w-3 h-3" /> {r.tags.slice(0,3).join(', ')}{r.tags.length>3?'…':''}
                        </span>
                      )}
                    </div>
                    <p className="font-semibold truncate">{r.title?.[lang]}</p>
                    {r.description?.[lang] && (
                      <p className="text-sm text-muted-foreground whitespace-pre-wrap line-clamp-2">{r.description[lang]}</p>
                    )}
                    <a href={r.link} target="_blank" rel="noopener" className="text-blue-600 text-sm flex items-center gap-1 break-all">
                      <ExternalLink className="w-3 h-3"/> {r.link}
                    </a>
                    {r.published_at && (
                      <p className="text-xs text-slate-500">
                        {new Date(r.published_at).toLocaleString()}
                      </p>
                    )}
                  </div>
                  <div className="flex flex-col gap-2 shrink-0">
                    <Button size="icon" variant="ghost" onClick={()=>edit(r)}><Edit className="w-4 h-4"/></Button>
                    <Button size="icon" variant="destructive" onClick={()=>del(r.id)}><Trash2 className="w-4 h-4"/></Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      {/* dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        {/* a11y: either provide description or remove aria-describedby */}
        <DialogContent className="max-w-xl" aria-describedby={undefined}>
          <DialogHeader>
            <DialogTitle>{form.id ? (isArUI ? 'تعديل مصدر' : 'Edit Resource') : (isArUI ? 'مصدر جديد' : 'Add Resource')}</DialogTitle>
            <DialogDescription className="sr-only">
              {isArUI ? 'نموذج إدارة المصادر' : 'Resource editor form'}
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

            {/* link + meta */}
            <Input type="url" placeholder="Link https://…" value={form.link} onChange={(e)=>setForm({...form, link:e.target.value})} required />
            {errors.link && <p className="text-xs text-red-600">{errors.link}</p>}

            <div className="grid md:grid-cols-3 gap-3">
              <Input placeholder="Source (e.g. WAM)" value={form.source} onChange={(e)=>setForm({...form, source:e.target.value})} />
              <Input placeholder="Category (e.g. Guide)" value={form.category} onChange={(e)=>setForm({...form, category:e.target.value})} />
              <Input type="datetime-local" placeholder="Published at" value={form.published_at} onChange={(e)=>setForm({...form, published_at:e.target.value})} />
            </div>

            <div>
              <label className="text-sm font-medium">Tags (comma separated)</label>
              <Input placeholder="ai, cyber, education" value={form.tags_csv} onChange={(e)=>setForm({...form, tags_csv:e.target.value})} />
            </div>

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
                <Input type="number" value={form.sort_order} onChange={(e)=>setForm({...form, sort_order:Number(e.target.value)})} />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium">Thumbnail (image)</label>
              <Input type="file" accept="image/*" onChange={(e)=>setForm({...form, thumbnail: e.target.files?.[0] || null})} />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" type="button" onClick={reset}>{isArUI ? 'إلغاء' : 'Cancel'}</Button>
              <Button type="submit">{form.id ? (isArUI ? 'حفظ' : 'Update') : (isArUI ? 'إضافة' : 'Add')}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
