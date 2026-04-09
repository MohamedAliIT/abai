// resources/js/Pages/Admin/Policies.jsx
import React, { useState } from "react";
import { usePage, useForm } from "@inertiajs/react";
import AdminLayout from "@/Layouts/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  Dialog, DialogHeader, DialogTitle, DialogDescription, DialogContent,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit, Trash2 } from "lucide-react";
import { Editor } from "@tinymce/tinymce-react";

const EMPTY = {
  id: null,
  slug: "",
  title_en: "",
  title_ar: "",
  body_en: "",
  body_ar: "",
  status: "draft",
};

export default function Policies() {
  const { policies = [], locale } = usePage().props;
  const [open, setOpen] = useState(false);
  const [preview, setPreview] = useState(locale === "ar" ? "ar" : "en");

  const {
    data, setData, post, put, delete: destroyReq,
    processing, reset, errors, transform,
  } = useForm({ ...EMPTY });

  const newRow = () => {
    reset();
    Object.entries(EMPTY).forEach(([k, v]) => setData(k, v));
    setOpen(true);
  };

  const editRow = (p) => {
    setData("id", p.id ?? null);
    setData("slug", p.slug ?? "");
    setData("title_en", p.title?.en ?? "");
    setData("title_ar", p.title?.ar ?? "");
    // body قادم من الكنترولر index
    setData("body_en", p.body?.en ?? "");
    setData("body_ar", p.body?.ar ?? "");
    setData("status", p.status ?? "draft");
    setOpen(true);
  };

  const destroy = (id) => {
    if (!confirm("Delete this policy?")) return;
    destroyReq(`/admin/policies/${id}`);
  };

  const submit = (e) => {
    e.preventDefault();
    transform((d) => ({
      slug: d.slug || undefined,
      title: { en: d.title_en, ar: d.title_ar },
      body: { en: d.body_en, ar: d.body_ar },
      status: d.status,
    }));
    if (data.id) {
      put(`/admin/policies/${data.id}`, {
        onSuccess: () => { setOpen(false); reset(); Object.entries(EMPTY).forEach(([k, v]) => setData(k, v)); },
      });
    } else {
      post(`/admin/policies`, {
        onSuccess: () => { setOpen(false); reset(); Object.entries(EMPTY).forEach(([k, v]) => setData(k, v)); },
      });
    }
  };

  const basePlugins = "link lists table code directionality preview fullscreen paste";
  const baseToolbar =
    "undo redo | styles | bold italic underline | alignleft aligncenter alignright alignjustify | bullist numlist outdent indent | link table | ltr rtl | removeformat | preview fullscreen";
  const contentStyle = `
    body { font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, 'Noto Sans', 'Helvetica Neue', Arial; color:#0f172a }
    p { line-height: 1.7; } a { color:#1f49a8; text-decoration: underline; }
    table { border-collapse: collapse; width: 100%; }
    table, th, td { border: 1px solid #e5e7eb; } th, td { padding: 8px; }
  `;
  const apiKey = import.meta.env.VITE_TINYMCE_API_KEY || "no-api-key";
  const scriptSrc = `https://cdn.tiny.cloud/1/${apiKey}/tinymce/6/tinymce.min.js`;

  return (
    <AdminLayout title="Policies">
      <Card>
        <CardContent className="p-6 space-y-6">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-semibold">Policies</h1>
            <Button size="sm" onClick={newRow} className="gap-1">
              <Plus className="w-4 h-4" /> New Policy
            </Button>
          </div>

          <div className="flex gap-2">
            {["en","ar"].map((lg)=>(
              <Button key={lg} size="sm" variant={preview===lg?"default":"outline"} onClick={()=>setPreview(lg)}>
                {lg.toUpperCase()}
              </Button>
            ))}
          </div>

          <Separator />

          <div className="overflow-x-auto">
            <table className="min-w-full text-sm divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-3 py-2 text-left">Title</th>
                  <th className="px-3 py-2 text-left">Slug</th>
                  <th className="px-3 py-2 text-left">Status</th>
                  <th className="px-3 py-2 text-left">Published</th>
                  <th className="px-3 py-2 text-left">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {policies.length===0 ? (
                  <tr><td colSpan={5} className="px-3 py-6 text-center text-muted-foreground">No policies yet</td></tr>
                ) : policies.map((p)=>(
                  <tr key={p.id} className="hover:bg-gray-50">
                    <td className="px-3 py-2">{p.title?.[preview] ?? ""}</td>
                    <td className="px-3 py-2">{p.slug}</td>
                    <td className="px-3 py-2">{p.status==="published" ? <Badge>Published</Badge> : <Badge variant="secondary">Draft</Badge>}</td>
                    <td className="px-3 py-2">{p.published_at ?? "—"}</td>
                    <td className="px-3 py-2 flex gap-2">
                      <Button size="icon" variant="ghost" onClick={()=>editRow(p)} title="Edit"><Edit className="w-4 h-4" /></Button>
                      <Button size="icon" variant="destructive" onClick={()=>destroy(p.id)} title="Delete"><Trash2 className="w-4 h-4" /></Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>{data.id ? "Edit Policy" : "New Policy"}</DialogTitle>
            <DialogDescription>Titles and HTML bodies in both languages. Slug is optional.</DialogDescription>
          </DialogHeader>

          <form onSubmit={submit} className="space-y-4">
            <div className="grid md:grid-cols-2 gap-3">
              <Input placeholder="Title (EN)" value={data.title_en} onChange={(e)=>setData("title_en", e.target.value)} required />
              <Input dir="rtl" placeholder="العنوان (AR)" value={data.title_ar} onChange={(e)=>setData("title_ar", e.target.value)} required />
            </div>

            <Input placeholder="Slug (optional, auto from EN title)" value={data.slug} onChange={(e)=>setData("slug", e.target.value)} />
            {errors.slug && <p className="text-xs text-red-600">{errors.slug}</p>}

            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-semibold">Body (EN) — TinyMCE</label>
                <Editor
                  apiKey={apiKey}
                  tinymceScriptSrc={scriptSrc}
                  value={data.body_en}
                  onEditorChange={(v)=>setData("body_en", v)}
                  init={{
                    menubar:false, height:420, plugins:basePlugins, toolbar:baseToolbar,
                    branding:false, convert_urls:false, paste_data_images:true,
                    content_style:contentStyle, directionality:"ltr",
                  }}
                />
                {errors["body.en"] && <p className="text-xs text-red-600">{errors["body.en"]}</p>}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold">النص (AR) — TinyMCE</label>
                <Editor
                  apiKey={apiKey}
                  tinymceScriptSrc={scriptSrc}
                  value={data.body_ar}
                  onEditorChange={(v)=>setData("body_ar", v)}
                  init={{
                    menubar:false, height:420, plugins:basePlugins, toolbar:baseToolbar,
                    branding:false, convert_urls:false, paste_data_images:true,
                    content_style:contentStyle, directionality:"rtl",
                  }}
                />
                {errors["body.ar"] && <p className="text-xs text-red-600">{errors["body.ar"]}</p>}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <label className="text-sm">Status</label>
              <select className="border rounded-md h-10 px-3 bg-white" value={data.status} onChange={(e)=>setData("status", e.target.value)}>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
              {errors.status && <p className="text-xs text-red-600">{errors.status}</p>}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={()=>{ setOpen(false); reset(); Object.entries(EMPTY).forEach(([k,v])=>setData(k,v)); }}>
                Cancel
              </Button>
              <Button type="submit" disabled={processing}>{data.id ? "Update" : "Create"}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
