// resources/js/Pages/Admin/About.jsx — EN / AR preview toggle

import React, { useState } from 'react';
import { usePage, router } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';

// shadcn/ui primitives ---------------------------------
import { Card, CardContent }            from '@/components/ui/card';
import { Button }                       from '@/components/ui/button';
import { Input }                        from '@/components/ui/input';
import { Textarea }                     from '@/components/ui/textarea';
import { Separator }                    from '@/components/ui/separator';
import {
  Select, SelectTrigger, SelectContent, SelectItem, SelectValue,
} from '@/components/ui/select';
import {
  Dialog, DialogHeader, DialogTitle, DialogContent,
} from '@/components/ui/dialog';
import { Plus, Trash2, Edit } from 'lucide-react';

/* ───────────────── helpers ───────────────── */
const EMPTY = {
  id: null,
  type: '',
  content_en: [''],
  content_ar: [''],
};

const MEMBERSHIP = [
  { value: 'membership_active',    label: 'Membership — Active' },
  { value: 'membership_associate', label: 'Membership — Associate' },
  { value: 'membership_honorary',  label: 'Membership — Honorary' },
];

export default function AboutAdmin() {
  const { sections = {}, errors = {}, locale } = usePage().props;
  const [previewLang, setPreviewLang] = useState(locale);   // EN / AR list preview
  const [filter,      setFilter]      = useState('');       // quick filter by type keyword

  /* modal state */
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);

  /* ───────── modal helpers ───────── */
  const openNew  = () => { setForm(EMPTY); setOpen(true); };
  const openEdit = (sec) => {
    setForm({
      id: sec.id,
      type: sec.type,
      content_en: sec.content?.en?.length ? sec.content.en : [''],
      content_ar: sec.content?.ar?.length ? sec.content.ar : [''],
    });
    setOpen(true);
  };
  const close = () => { setOpen(false); setForm(EMPTY); };

  /* ───────── CRUD ───────── */
  const submit = (e) => {
    e.preventDefault();
    const payload = { type: form.type, content: { en: form.content_en, ar: form.content_ar } };
    const url     = form.id ? `/admin/about/${form.id}` : '/admin/about';
    (form.id ? router.put : router.post)(url, payload, { onSuccess: close });
  };
  const destroy = (id) => confirm('Delete?') && router.delete(`/admin/about/${id}`);

  /* ───────── form line helpers ───────── */
  const updateLine = (lg, i, v) => setForm((p)=>{ const arr=[...p[`content_${lg}`]]; arr[i]=v; return { ...p, [`content_${lg}`]: arr }; });
  const addLine    = () => setForm((p)=>({ ...p, content_en:[...p.content_en,''], content_ar:[...p.content_ar,''] }));
  const removeLine = (i) => setForm((p)=>{ const en=[...p.content_en], ar=[...p.content_ar]; en.splice(i,1); ar.splice(i,1); return { ...p, content_en:en, content_ar:ar }; });

  /* filter list on keyword */
  const filtered = Object.entries(sections).filter(([t]) => t.includes(filter));

  return (
    <AdminLayout title="About Sections">
      {/* ——— Top controls & list ——— */}
      <Card>
        <CardContent className="p-6 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex items-center gap-2 flex-wrap">
              {['en','ar'].map((lg)=>(
                <Button
                  key={lg}
                  size="sm"
                  variant={previewLang===lg?undefined:'outline'}
                  onClick={()=>setPreviewLang(lg)}
                >
                  {lg.toUpperCase()}
                </Button>
              ))}
              <Input
                placeholder="Filter type…"
                value={filter}
                onChange={(e)=>setFilter(e.target.value)}
                className="w-48"
              />
            </div>
            <Button size="sm" className="gap-1" onClick={openNew}><Plus className="w-4 h-4"/>Add</Button>
          </div>

          {filtered.length === 0 ? (
            <p className="text-muted-foreground py-10 text-center">No sections.</p>
          ) : (
            filtered.map(([type, items]) => (
              <div key={type} className="space-y-3">
                <h2 className="font-semibold capitalize">{type.replace(/_/g,' ')}</h2>
                {items.map((sec)=>(
                  <div key={sec.id} className="border rounded-lg p-4 bg-white flex justify-between gap-4 hover:shadow-sm">
                    <div className="space-y-1 w-full" dir={previewLang==='ar'?'rtl':'ltr'}>
                      {(sec.content?.[previewLang] || []).map((ln,i)=>(<p key={i}>• {ln}</p>))}
                    </div>
                    <div className="flex flex-col gap-2 shrink-0">
                      <Button size="icon" variant="ghost"       onClick={()=>openEdit(sec)} ><Edit   className="w-4 h-4"/></Button>
                      <Button size="icon" variant="destructive" onClick={()=>destroy(sec.id)}><Trash2 className="w-4 h-4"/></Button>
                    </div>
                  </div>
                ))}
              </div>
            ))
          )}
        </CardContent>
      </Card>

      {/* ——— Dialog ——— */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-3xl max-h-[92vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{form.id ? 'Edit Section' : 'Add Section'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={submit} className="space-y-6">
            {/* type */}
            <Select value={form.type} onValueChange={(v)=>setForm((p)=>({...p,type:v}))} disabled={!!form.id} required>
              <SelectTrigger><SelectValue placeholder="Select type"/></SelectTrigger>
              <SelectContent>
                <SelectItem value="objectives">Objectives</SelectItem>
                <SelectItem value="application">Application Requirements</SelectItem>
                {MEMBERSHIP.map((m)=>(<SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>))}
              </SelectContent>
            </Select>
            <Separator />

            {form.content_en.map((_,idx)=>(
              <div key={idx} className="grid md:grid-cols-2 gap-4 items-start">
                <Textarea rows={2} placeholder="English" value={form.content_en[idx]} onChange={(e)=>updateLine('en',idx,e.target.value)} required/>
                <Textarea rows={2} placeholder="Arabic" dir="rtl" value={form.content_ar[idx]} onChange={(e)=>updateLine('ar',idx,e.target.value)} required/>
                <Button size="icon" variant="ghost" type="button" onClick={()=>removeLine(idx)} className="mt-1 md:col-span-2"><Trash2 className="w-4 h-4"/></Button>
              </div>
            ))}

            <Button type="button" variant="outline" onClick={addLine} className="gap-1"><Plus className="w-4 h-4"/>Add line</Button>
            <div className="flex justify-end pt-4"><Button type="submit">{form.id?'Update':'Create'}</Button></div>
          </form>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
