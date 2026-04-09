// resources/js/Pages/Admin/BoardMembers.jsx
// Requirements: shadcn primitives (button, input, textarea, card, dialog, table, badge)
// Feel free to tweak column ordering / styling in your own project.

import React, { useState, useRef } from 'react';
import { router, usePage } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import {
  Dialog, DialogHeader, DialogTitle, DialogContent,
} from '@/components/ui/dialog';
import { Trash2, Edit, Plus, Upload } from 'lucide-react';
import AdminLayout from '@/Layouts/AdminLayout';

/* ───────── helpers ───────── */
const BLANK = {
  id: null,
  name_en: '', name_ar: '',
  title_en: '', title_ar: '',
  bio_en: '', bio_ar: '',
  image: null,
  linkedin: '', x: '', instagram: '', facebook: '', tiktok: '',
};

export default function BoardMembers() {
  const { members = [], errors = {}, locale } = usePage().props;
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(BLANK);
  const fileRef = useRef();
  const [previewLang, setPreviewLang] = useState(locale);
  const [filter, setFilter] = useState('');

  /* ───────── modal helpers ───────── */
  const newMember   = () => { setForm(BLANK); setOpen(true); };
  const editMember  = (m) => {
    setForm({
      id: m.id,
      name_en: m.name?.en || '',
      name_ar: m.name?.ar || '',
      title_en: m.title?.en || '',
      title_ar: m.title?.ar || '',
      bio_en: m.bio?.en || '',
      bio_ar: m.bio?.ar || '',
      image: null,
      linkedin: m.linkedin || '',
      x: m.x || '', instagram: m.instagram || '',
      facebook: m.facebook || '', tiktok: m.tiktok || '',
    });
    setOpen(true);
  };
  const closeModal  = () => { setOpen(false); setForm(BLANK); fileRef.current && (fileRef.current.value = ''); };

  /* ───────── CRUD ───────── */
  const submit = (e) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append('name',  JSON.stringify({ en: form.name_en,  ar: form.name_ar  }));
    fd.append('title', JSON.stringify({ en: form.title_en, ar: form.title_ar }));
    fd.append('bio',   JSON.stringify({ en: form.bio_en,  ar: form.bio_ar   }));
    if (form.image) fd.append('image', form.image);
    ['linkedin','x','instagram','facebook','tiktok'].forEach((f) => form[f] && fd.append(f, form[f]));

    const url = form.id ? `/admin/members/${form.id}` : '/admin/members';
    router.post(url, fd, {
      forceFormData: true,
      method: form.id ? 'post' : undefined,
      onSuccess: closeModal,
    });
  };
  const destroy = (id) => {
    if (confirm('Delete this member?')) router.delete(`/admin/members/${id}`);
  };

  /* ───────── render ───────── */
  const filtered = members.filter((m) =>
    (m.name?.[previewLang] || '').toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <AdminLayout title="Board Members">
      <Card>
        <CardContent className="p-6 space-y-6">
          {/* header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-2">
              {['en','ar'].map((lg) => (
                <Button key={lg} size="sm" variant={previewLang===lg? 'default':'outline'}
                        onClick={() => setPreviewLang(lg)}>
                  {lg.toUpperCase()}
                </Button>
              ))}
              <Input placeholder="Search…" value={filter}
                     onChange={(e) => setFilter(e.target.value)} className="w-40" />
            </div>
            <Button size="sm" onClick={newMember} className="gap-1"><Plus className="w-4 h-4"/>Add</Button>
          </div>

          {/* table */}
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-3 py-2 text-left font-semibold">Name</th>
                  <th className="px-3 py-2 text-left font-semibold">Title</th>
                  <th className="px-3 py-2 text-left font-semibold hidden md:table-cell">Bio</th>
                  <th className="px-3 py-2 text-left font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-3 py-6 text-center text-muted-foreground">
                      No members
                    </td>
                  </tr>
                ) : (
                  filtered.map((m) => (
                    <tr key={m.id} className="hover:bg-gray-50">
                      <td className="px-3 py-2 flex items-center gap-3">
                        {m.image && (
                          <img src={`/${m.image}`} alt="avatar" className="w-10 h-10 rounded-full object-cover" />
                        )}
                        {m.name?.[previewLang]}
                      </td>
                      <td className="px-3 py-2">{m.title?.[previewLang]}</td>
                      <td className="px-3 py-2 hidden md:table-cell w-[45%]">
                        <p className="line-clamp-2 whitespace-pre-wrap text-muted-foreground">
                          {m.bio?.[previewLang]}
                        </p>
                      </td>
                      <td className="px-3 py-2 flex gap-2">
                        <Button size="icon" variant="ghost" onClick={() => editMember(m)}>
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button size="icon" variant="destructive" onClick={() => destroy(m.id)}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* modal */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-3xl overflow-y-auto max-h-[92vh]">
          <DialogHeader><DialogTitle>{form.id ? 'Edit Member' : 'Add Member'}</DialogTitle></DialogHeader>

          <form onSubmit={submit} className="space-y-5">
            {/* names & titles */}
            <div className="grid md:grid-cols-2 gap-4">
              <Input placeholder="Name (EN)" value={form.name_en} onChange={(e)=>setForm({...form,name_en:e.target.value})} required />
              <Input placeholder="الاسم (AR)" dir="rtl" value={form.name_ar} onChange={(e)=>setForm({...form,name_ar:e.target.value})} required />
              <Input placeholder="Title (EN)" value={form.title_en} onChange={(e)=>setForm({...form,title_en:e.target.value})} required />
              <Input placeholder="المسمى الوظيفي (AR)" dir="rtl" value={form.title_ar} onChange={(e)=>setForm({...form,title_ar:e.target.value})} required />
            </div>

            {/* bios */}
            <div className="grid md:grid-cols-2 gap-4">
              <Textarea rows={4} placeholder="Bio (EN)" value={form.bio_en} onChange={(e)=>setForm({...form,bio_en:e.target.value})} required />
              <Textarea rows={4} placeholder="السيرة الذاتية (AR)" dir="rtl" value={form.bio_ar} onChange={(e)=>setForm({...form,bio_ar:e.target.value})} required />
            </div>

            {/* image */}
            <Input type="file" accept="image/*" ref={fileRef} onChange={(e)=>setForm({...form,image:e.target.files[0]})} />

            {/* socials */}
            <div className="grid sm:grid-cols-2 gap-4">
              {['linkedin','x','instagram','facebook','tiktok'].map((s)=>(
                <Input key={s} placeholder={`${s==='x'?'Twitter (X)':'URL to '+s}`} value={form[s]} onChange={(e)=>setForm({...form,[s]:e.target.value})} />
              ))}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              {form.id && <Button variant="destructive" type="button" onClick={()=>destroy(form.id)}>Delete</Button>}
              <Button type="submit">{form.id ? 'Update':'Create'}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
