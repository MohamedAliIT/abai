// resources/js/Pages/Admin/Faqs.jsx
import React, { useState } from "react";
import { usePage } from "@inertiajs/react";
import { Inertia } from "@inertiajs/inertia";
import AdminLayout from "@/Layouts/AdminLayout";

/* shadcn/ui primitives */
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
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

/* ---------- helpers ---------- */
const BLANK = {
  id: null,
  question_en: "",
  question_ar: "",
  answer_en: "",
  answer_ar: "",
};

export default function Faqs() {
  const { faqs = [], errors = {}, locale } = usePage().props;

  /* state */
  const [form, setForm] = useState(BLANK);
  const [open, setOpen] = useState(false); // dialog
  const [previewLg, setPrev] = useState(locale === "ar" ? "ar" : "en"); // table language

  /* ---------- CRUD (use Inertia explicitly) ---------- */
  const submit = (e) => {
    e.preventDefault();
    const payload = {
      question: { en: form.question_en, ar: form.question_ar },
      answer: { en: form.answer_en, ar: form.answer_ar },
    };
    const url = form.id ? `/admin/faqs/${form.id}` : "/admin/faqs";
    if (form.id) {
      Inertia.put(url, payload, {
        onSuccess: () => {
          setOpen(false);
          setForm(BLANK);
        },
      });
    } else {
      Inertia.post(url, payload, {
        onSuccess: () => {
          setOpen(false);
          setForm(BLANK);
        },
      });
    }
  };

  const edit = (f) => {
    setForm({
      id: f.id,
      question_en: f?.question?.en ?? "",
      question_ar: f?.question?.ar ?? "",
      answer_en: f?.answer?.en ?? "",
      answer_ar: f?.answer?.ar ?? "",
    });
    setOpen(true);
  };

  const destroy = (id) =>
    confirm("Delete this FAQ?") &&
    Inertia.delete(`/admin/faqs/${id}`);

  /* ---------- render ---------- */
  return (
    <AdminLayout title="Manage FAQs">
      <Card>
        <CardContent className="p-6 space-y-6">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-semibold">FAQs</h1>
            <Button size="sm" onClick={() => setOpen(true)} className="gap-1">
              <Plus className="w-4 h-4" /> Add FAQ
            </Button>
          </div>

          {/* language toggle */}
          <div className="flex gap-2">
            {["en", "ar"].map((lg) => (
              <Button
                key={lg}
                size="sm"
                variant={previewLg === lg ? "default" : "outline"}
                onClick={() => setPrev(lg)}
              >
                {lg.toUpperCase()}
              </Button>
            ))}
          </div>

          <Separator />

          {/* list */}
          {faqs.length === 0 ? (
            <p className="text-muted-foreground">No FAQs yet.</p>
          ) : (
            <ul className="space-y-3">
              {faqs.map((f) => (
                <li
                  key={f.id}
                  className="border rounded-lg p-4 flex justify-between gap-4 bg-white"
                >
                  <div className="space-y-1 text-sm w-full">
                    <p className="font-bold">
                      {f?.question?.[previewLg] ?? ""}
                    </p>
                    <p className="text-muted-foreground whitespace-pre-wrap">
                      {f?.answer?.[previewLg] ?? ""}
                    </p>
                  </div>
                  <div className="flex flex-col gap-2 shrink-0">
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => edit(f)}
                      title="Edit"
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="destructive"
                      onClick={() => destroy(f.id)}
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      {/* dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{form.id ? "Edit FAQ" : "Add FAQ"}</DialogTitle>
            {/* إضافة وصف لإزالة تحذير الشادسن */}
            <DialogDescription>
              Provide the question and answer in both languages, then save.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={submit} className="space-y-4">
            {["en", "ar"].map((lg) => (
              <div key={lg} className="space-y-2">
                <Input
                  dir={lg === "ar" ? "rtl" : "ltr"}
                  placeholder={lg === "ar" ? "السؤال" : "Question"}
                  value={form[`question_${lg}`]}
                  onChange={(e) =>
                    setForm({ ...form, [`question_${lg}`]: e.target.value })
                  }
                  required
                />
                {errors[`question.${lg}`] && (
                  <p className="text-xs text-red-600">
                    {errors[`question.${lg}`]}
                  </p>
                )}

                <Textarea
                  dir={lg === "ar" ? "rtl" : "ltr"}
                  placeholder={lg === "ar" ? "الجواب" : "Answer"}
                  rows={3}
                  value={form[`answer_${lg}`]}
                  onChange={(e) =>
                    setForm({ ...form, [`answer_${lg}`]: e.target.value })
                  }
                  required
                />
                {errors[`answer.${lg}`] && (
                  <p className="text-xs text-red-600">
                    {errors[`answer.${lg}`]}
                  </p>
                )}
              </div>
            ))}

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setForm(BLANK);
                  setOpen(false);
                }}
              >
                Cancel
              </Button>
              <Button type="submit">{form.id ? "Update" : "Create"}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
