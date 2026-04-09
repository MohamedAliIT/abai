// resources/js/Pages/Admin/FooterLinks.jsx – fixed dialog & inertia calls

import React, { useState } from "react";
import { usePage } from "@inertiajs/react";
import { Inertia } from "@inertiajs/inertia";
import AdminLayout from "@/Layouts/AdminLayout";

// shadcn/ui
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogContent,
} from "@/components/ui/dialog";
import { Plus, Trash2, Edit } from "lucide-react";

/* —— helpers —— */
const EMPTY = {
  id: null,
  section_en: "",
  section_ar: "",
  label_en: "",
  label_ar: "",
  url: "",
};

export default function FooterLinks() {
  const { links = [], errors = {}, locale } = usePage().props;
  const isArUI = locale === "ar";

  /* state */
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [preview, setPrev] = useState(locale);

  /* CRUD (use Inertia explicitly to avoid undefined router) */
  const submit = (e) => {
    e.preventDefault();

    const payload = {
      section: { en: form.section_en, ar: form.section_ar },
      label: { en: form.label_en, ar: form.label_ar },
      url: form.url,
    };

    const url = form.id
      ? `/admin/footer-links/${form.id}`
      : "/admin/footer-links";

    if (form.id) {
      Inertia.put(url, payload, {
        onSuccess: () => {
          setOpen(false);
          setForm(EMPTY);
        },
      });
    } else {
      Inertia.post(url, payload, {
        onSuccess: () => {
          setOpen(false);
          setForm(EMPTY);
        },
      });
    }
  };

  const edit = (l) => {
    setForm({
      id: l.id,
      section_en: l.section?.en ?? "",
      section_ar: l.section?.ar ?? "",
      label_en: l.label?.en ?? "",
      label_ar: l.label?.ar ?? "",
      url: l.url ?? "",
    });
    setOpen(true);
  };

  const del = (id) => {
    if (confirm(isArUI ? "حذف هذا الرابط؟" : "Delete this link?")) {
      Inertia.delete(`/admin/footer-links/${id}`);
    }
  };

  return (
    <AdminLayout title="Footer Links">
      <Card>
        <CardContent className="p-6 space-y-6">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-semibold">
              {isArUI ? "روابط التذييل" : "Footer Links"}
            </h1>
            <Button size="sm" onClick={() => setOpen(true)} className="gap-1">
              <Plus className="w-4 h-4" /> {isArUI ? "إضافة" : "Add"}
            </Button>
          </div>

          {/* language toggle */}
          <div className="flex gap-2">
            {["en", "ar"].map((lg) => (
              <Button
                key={lg}
                size="sm"
                variant={preview === lg ? "default" : "outline"}
                onClick={() => setPrev(lg)}
              >
                {lg.toUpperCase()}
              </Button>
            ))}
          </div>

          <Separator />

          {/* table */}
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-3 py-2 text-left font-semibold">Section</th>
                  <th className="px-3 py-2 text-left font-semibold">Label</th>
                  <th className="px-3 py-2 text-left font-semibold">URL</th>
                  <th className="px-3 py-2 text-left font-semibold">
                    {isArUI ? "إجراءات" : "Actions"}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {links.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-3 py-6 text-center text-muted-foreground"
                    >
                      No links
                    </td>
                  </tr>
                ) : (
                  links.map((l) => (
                    <tr key={l.id} className="hover:bg-gray-50">
                      <td className="px-3 py-2">
                        {l.section?.[preview] ?? ""}
                      </td>
                      <td className="px-3 py-2">{l.label?.[preview] ?? ""}</td>
                      <td className="px-3 py-2 text-blue-600 break-all">
                        {l.url}
                      </td>
                      <td className="px-3 py-2 flex gap-2">
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => edit(l)}
                          title={isArUI ? "تعديل" : "Edit"}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="destructive"
                          onClick={() => del(l.id)}
                          title={isArUI ? "حذف" : "Delete"}
                        >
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

      {/* dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>
              {form.id
                ? (isArUI ? "تعديل رابط" : "Edit Link")
                : isArUI
                ? "رابط جديد"
                : "Add Link"}
            </DialogTitle>
            {/* إضافة الوصف لإزالة تحذير الشadcn */}
            <DialogDescription>
              {isArUI
                ? "أدخل عناوين القسم والرابط بالعربية والإنجليزية مع عنوان URL."
                : "Enter section, label in both languages, and a valid URL."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={submit} className="space-y-4">
            {["en", "ar"].map((lg) => (
              <div key={lg} className="space-y-2">
                <Input
                  dir={lg === "ar" ? "rtl" : "ltr"}
                  placeholder={lg === "ar" ? "القسم" : "Section"}
                  value={form[`section_${lg}`]}
                  onChange={(e) =>
                    setForm({ ...form, [`section_${lg}`]: e.target.value })
                  }
                  required
                />
                {errors[`section.${lg}`] && (
                  <p className="text-xs text-red-600">
                    {errors[`section.${lg}`]}
                  </p>
                )}

                <Input
                  dir={lg === "ar" ? "rtl" : "ltr"}
                  placeholder={lg === "ar" ? "العنوان" : "Label"}
                  value={form[`label_${lg}`]}
                  onChange={(e) =>
                    setForm({ ...form, [`label_${lg}`]: e.target.value })
                  }
                  required
                />
                {errors[`label.${lg}`] && (
                  <p className="text-xs text-red-600">
                    {errors[`label.${lg}`]}
                  </p>
                )}
              </div>
            ))}

            <Input
              type="url"
              placeholder="URL (e.g. /about or https://...)"
              value={form.url}
              onChange={(e) => setForm({ ...form, url: e.target.value })}
              required
            />
            {errors.url && (
              <p className="text-xs text-red-600">{errors.url}</p>
            )}

            <div className="flex justify-end pt-2 gap-2">
              <Button
                variant="outline"
                type="button"
                onClick={() => {
                  setOpen(false);
                  setForm(EMPTY);
                }}
              >
                {isArUI ? "إلغاء" : "Cancel"}
              </Button>
              <Button type="submit">
                {form.id ? (isArUI ? "حفظ" : "Update") : isArUI ? "إضافة" : "Add"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
