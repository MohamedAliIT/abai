// resources/js/Pages/JoinUs.jsx
import React, { useMemo, useState } from "react";
import { usePage, router } from "@inertiajs/react";
import { motion } from "framer-motion";

/* shadcn */
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

/* icons */
import {
  Upload,
  CheckCircle2,
  AlertTriangle,
  User,
  Mail,
  FileCheck2,
  ShieldCheck,
} from "lucide-react";

/* layout */
import Navbar from "@/Layouts/Navbar";
import Footer from "@/Layouts/Footer";

/* animation */
const fadeUp = { hidden: { opacity: 0, y: 24 }, visible: { opacity: 1, y: 0 } };
const once = { viewport: { once: true, amount: 0.25 } };

export default function JoinUs() {
  /* ========= props ========= */
  const {
    errors = {},
    flash: flashBag = {},
    success: topLevelSuccess,
    error: topLevelError,
    nationalities = [],
    locale = "en",
  } = usePage().props;

  const isAr = locale === "ar";
  const dir = isAr ? "rtl" : "ltr";
  const t = (en, ar) => (isAr ? ar : en);

  const flash = {
    success: flashBag.success || topLevelSuccess,
    error: flashBag.error || topLevelError,
  };

  /* ========= form state ========= */
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    message: "",
    membership_type: "",
    nationality_id: "",
    passport: null,
    emirates_id: null,
    family_book: null,
    residency_visa: null,
    academic: null,
    photo: null,
    fee_proof: null,
    experience: null,
    other_docs: null,
  });

  const handleChange = ({ target }) =>
    setForm((p) => ({
      ...p,
      [target.name]: target.files ? target.files[0] : target.value,
    }));

  const isUae = () =>
    nationalities.find((n) => String(n.id) === String(form.nationality_id))
      ?.name === "United Arab Emirates";

  const filledCount = useMemo(() => {
    const keys = [
      "name",
      "email",
      "message",
      "membership_type",
      "nationality_id",
      "passport",
      "emirates_id",
      "fee_proof",
      "photo",
      // اختيارية لكنها تُحسب عند الإدخال
      "family_book",
      "residency_visa",
      "academic",
      "experience",
      "other_docs",
    ];
    return keys.reduce((acc, k) => (form[k] ? acc + 1 : acc), 0);
  }, [form]);

  const totalCount = 9 + 5; // 9 أساسية + 5 اختيارية (تستخدم في المؤشر العام)
  const progress = Math.round((filledCount / totalCount) * 100);

  const submit = (e) => {
    e.preventDefault();
    const data = new FormData();
    Object.entries(form).forEach(([k, v]) => {
      if (v !== null && v !== "") data.append(k, v);
    });
    setBusy(true);
    router.post("/join-us", data, {
      preserveScroll: true,
      onFinish: () => setBusy(false),
    });
  };

  return (
    <div className="flex flex-col min-h-screen bg-white text-foreground">
      <Navbar />

      {/* Hero */}
      <header className="pt-28 pb-4 px-4">
        <div className="max-w-5xl mx-auto text-center" dir={dir}>
          <motion.div
            {...once}
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            className="space-y-3"
          >
            <h1
              className="text-4xl md:text-5xl font-black tracking-tight"
              style={{
                background: "linear-gradient(90deg, #1f49a8, #4f46e5)",
                WebkitBackgroundClip: "text",
                backgroundClip: "text",
                color: "transparent",
              }}
            >
              {t("Join Our Association", "انضم إلى جمعيتنا")}
            </h1>
            <p className="text-slate-600 max-w-2xl mx-auto">
              {t(
                "Submit your application to become part of our vibrant AI & Blockchain community.",
                "أرسل طلبك لتصبح جزءًا من مجتمع الذكاء الاصطناعي وتقنية البلوك تشين النشط لدينا."
              )}
            </p>

            {/* لمسات من الشعار */}
            <div className="flex items-center justify-center gap-2">
              <Badge variant="secondary">{t("Secure", "آمن")}</Badge>
              <Badge>{t("Reviewed by Board", "يُراجع بواسطة المجلس")}</Badge>
              <Badge variant="outline">{t("Fast Response", "استجابة سريعة")}</Badge>
            </div>
          </motion.div>
        </div>
      </header>

      <main className="flex-grow px-4" dir={dir}>
        <motion.div
          {...once}
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          className="max-w-5xl mx-auto"
        >
          <Card className="shadow-xl border">
            <CardContent className="p-8 md:p-10 space-y-10">
              {/* Flash */}
              {flash.success && (
                <Flash type="success" message={flash.success} locale={locale} />
              )}
              {flash.error && (
                <Flash type="error" message={flash.error} locale={locale} />
              )}

              {/* Progress */}
              <section className="space-y-2">
                <div className="flex items-center justify-between text-sm text-slate-600">
                  <span className="inline-flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4" />
                    {t("Application Progress", "تقدّم الطلب")}
                  </span>
                  <span>
                    {progress}% {t("complete", "مكتمل")}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${progress}%`,
                      background:
                        "linear-gradient(90deg, #1f49a8, #4f46e5, #7c3aed)",
                    }}
                  />
                </div>
              </section>

              <Separator />

              {/* Form */}
              <form
                onSubmit={submit}
                encType="multipart/form-data"
                className="space-y-12"
              >
                {/* Personal */}
                <FormSection
                  title={t("Personal Information", "البيانات الشخصية")}
                  subtitle={t(
                    "We will use this info to review your membership application.",
                    "سنستخدم هذه المعلومات لمراجعة طلب عضويتك."
                  )}
                >
                  <div className="grid md:grid-cols-2 gap-6">
                    <TextField
                      icon={<User className="w-4 h-4" />}
                      label={t("Full Name", "الاسم الكامل")}
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      required
                      placeholder={t("Your full legal name", "اسمك الكامل")}
                      error={errors.name}
                    />
                    <TextField
                      icon={<Mail className="w-4 h-4" />}
                      label="Email"
                      type="email"
                      name="email"
                      value={form.email}
                      onChange={handleChange}
                      required
                      placeholder="name@example.com"
                      error={errors.email}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label
                      text={t(
                        "Why do you want to join?",
                        "لماذا تريد الانضمام؟"
                      )}
                    />
                    <Textarea
                      rows={3}
                      name="message"
                      value={form.message}
                      onChange={handleChange}
                      placeholder={t(
                        "Tell us about your motivation…",
                        "حدّثنا عن دافعك…"
                      )}
                    />
                    {errors.message && <Error text={errors.message} />}
                  </div>
                </FormSection>

                {/* Membership & Nationality */}
                <FormSection
                  title={t("Membership & Nationality", "العضوية والجنسية")}
                  subtitle={t(
                    "Choose your membership type and nationality.",
                    "اختر نوع العضوية وجنسيتك."
                  )}
                >
                  <div className="grid md:grid-cols-2 gap-6">
                    <SelectBlock
                      label={t("Membership Type", "نوع العضوية")}
                      required
                      value={form.membership_type}
                      onChange={(v) =>
                        handleChange({
                          target: { name: "membership_type", value: v },
                        })
                      }
                      items={[
                        { value: "active", label: t("Active", "عاملة") },
                        { value: "associate", label: t("Associate", "منتسبة") },
                        { value: "honorary", label: t("Honorary", "فخرية") },
                      ]}
                      error={errors.membership_type}
                    />
                    <SelectBlock
                      label={t("Nationality", "الجنسية")}
                      required
                      value={form.nationality_id}
                      onChange={(v) =>
                        handleChange({
                          target: { name: "nationality_id", value: v },
                        })
                      }
                      items={nationalities.map((n) => ({
                        value: String(n.id),
                        label: n.name,
                      }))}
                      error={errors.nationality_id}
                    />
                  </div>

                  {!isUae() && (
                    <div>
                      <Badge variant="outline" className="text-amber-700">
                        {t(
                          "Non-UAE applicants must upload a Residency Visa.",
                          "على غير المواطنين/غير حملة الجنسية الإماراتية إرفاق تأشيرة الإقامة."
                        )}
                      </Badge>
                    </div>
                  )}
                </FormSection>

                <Separator />

                {/* Uploads */}
                <FormSection
                  title={t("Required Documents", "المستندات المطلوبة")}
                  subtitle={t(
                    "Upload clear scans/photos. Accepted: PDF, JPG, PNG (max ~10MB each).",
                    "حمّل صورًا/نسخًا واضحة. الصيغ المقبولة: PDF, JPG, PNG (الحدّ الأقصى ~10MB لكل ملف)."
                  )}
                >
                  <div className="grid sm:grid-cols-2 gap-6">
                    {[
                      {
                        name: "passport",
                        label: t("Passport Copy", "صورة جواز السفر"),
                        req: true,
                      },
                      {
                        name: "emirates_id",
                        label: t("Emirates ID", "الهوية الإماراتية"),
                        req: true,
                      },
                      {
                        name: "family_book",
                        label: t("Family Book", "خلاصة القيد"),
                      },
                      {
                        name: "academic",
                        label: t("Academic Credentials", "المؤهلات الأكاديمية"),
                      },
                      {
                        name: "fee_proof",
                        label: t("Proof of Fee Payment", "إثبات دفع الرسوم"),
                        req: true,
                      },
                      {
                        name: "photo",
                        label: t("Personal Photo", "صورة شخصية"),
                        req: true,
                        accept: "image/*",
                      },
                      {
                        name: "experience",
                        label: t("Experience Certificates", "شهادات الخبرة"),
                      },
                      {
                        name: "other_docs",
                        label: t("Other Supporting Docs", "مستندات داعمة أخرى"),
                      },
                      !isUae() && {
                        name: "residency_visa",
                        label: t("Residency Visa", "تأشيرة الإقامة"),
                        req: true,
                      },
                    ]
                      .filter(Boolean)
                      .map(({ name, label, req, accept }) => (
                        <FileField
                          key={name}
                          name={name}
                          label={label}
                          required={req}
                          onChange={handleChange}
                          error={errors[name]}
                          value={form[name]}
                          accept={
                            accept || ".pdf,.jpg,.jpeg,.png,image/jpeg,image/png"
                          }
                        />
                      ))}
                  </div>
                </FormSection>

                {/* Submit */}
                <div className="pt-2">
                  <Button
                    type="submit"
                    size="lg"
                    disabled={busy}
                    className="w-full font-semibold shadow"
                    style={{
                      background: "linear-gradient(90deg, #1f49a8, #4f46e5)",
                    }}
                  >
                    {busy ? t("Submitting…", "جارٍ الإرسال…") : t(
                      "Submit Membership Application",
                      "إرسال طلب العضوية"
                    )}
                  </Button>

                  <p className="mt-3 text-xs text-slate-500 text-center">
                    {t(
                      "By submitting, you confirm that all information is accurate and documents are valid.",
                      "بإرسالك هذا النموذج فأنت تقرّ بصحة البيانات وصلاحية المستندات."
                    )}
                  </p>
                </div>
              </form>
            </CardContent>
          </Card>
        </motion.div>
      </main>

      <Footer />
    </div>
  );
}

/* ──────────── building blocks ──────────── */
const Label = ({ text, required }) => (
  <label className="text-sm font-semibold">
    {text}
    {required && <span className="text-red-600"> *</span>}
  </label>
);

const Error = ({ text }) => <p className="text-red-500 text-xs">{text}</p>;

function FormSection({ title, subtitle, children }) {
  return (
    <section className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-blue-700">{title}</h2>
        {subtitle && <p className="text-slate-600 text-sm mt-1">{subtitle}</p>}
      </div>
      {children}
    </section>
  );
}

function TextField({
  icon,
  label,
  name,
  type = "text",
  value,
  onChange,
  placeholder,
  required,
  error,
}) {
  return (
    <div className="space-y-2">
      <Label text={label} required={required} />
      <div className="relative">
        {icon && (
          <span className="absolute top-1/2 -translate-y-1/2 left-3 text-slate-400">
            {icon}
          </span>
        )}
        <Input
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          required={required}
          placeholder={placeholder || label}
          className={icon ? "pl-9" : ""}
        />
      </div>
      {error && <Error text={error} />}
    </div>
  );
}

function SelectBlock({ label, required, value, onChange, items, error }) {
  return (
    <div className="space-y-2">
      <Label text={label} required={required} />
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger>
          <SelectValue placeholder={label} />
        </SelectTrigger>
        <SelectContent className="max-h-60 overflow-y-auto">
          {items.map(({ value, label }) => (
            <SelectItem key={value} value={value}>
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {error && <Error text={error} />}
    </div>
  );
}

function FileField({ label, name, required, onChange, error, value, accept }) {
  const fileName =
    value instanceof File
      ? value.name
      : typeof value === "string" && value
      ? value.split("/").pop()
      : "";

  return (
    <div className="space-y-2">
      <Label text={label} required={required} />
      <div className="relative group">
        <input
          type="file"
          name={name}
          required={required}
          onChange={onChange}
          accept={accept}
          className="peer block w-full text-sm border border-slate-300 rounded-lg file:mr-3 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-white hover:file:opacity-95 focus:outline-none"
          style={{
            // زر الملف بنفس تدرّج الشعار
            ["--file-bg"]: "linear-gradient(90deg, #1f49a8, #4f46e5)",
          }}
        />
        {/* تحسين شكل زر الملف للأغلب (يعتمد على المتصفح) */}
        <style>{`
          input[type="file"]::file-selector-button{
            background: var(--file-bg);
            border: none;
            border-radius: 0.5rem;
            color: white;
            padding: 0.5rem 0.9rem;
            cursor: pointer;
            font-weight: 600;
          }
          input[type="file"]::file-selector-button:hover{
            filter: brightness(0.95);
          }
        `}</style>

        <Upload className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-blue-600 group-hover:text-blue-800 pointer-events-none" />
      </div>

      <div className="text-xs text-slate-500 flex items-center gap-2">
        <FileCheck2 className="w-4 h-4" />
        <span>
          {fileName
            ? fileName
            : "PDF, JPG, PNG · ≤10MB"}
        </span>
      </div>

      {error && <Error text={error} />}
    </div>
  );
}

/* flash banner */
function Flash({ type = "success", message, locale = "en" }) {
  const success = type === "success";
  const fallback = success
    ? { en: "Success", ar: "تم بنجاح" }
    : { en: "Error", ar: "خطأ" };
  const text = message || fallback[locale] || fallback.en;

  return (
    <motion.div
      {...once}
      variants={fadeUp}
      className={`flex items-center gap-3 px-4 py-3 mb-2 text-sm border rounded-md ${
        success
          ? "bg-emerald-50 text-emerald-800 border-emerald-600"
          : "bg-red-50 text-red-800 border-red-600"
      }`}
    >
      {success ? (
        <CheckCircle2 className="w-5 h-5 shrink-0" />
      ) : (
        <AlertTriangle className="w-5 h-5 shrink-0" />
      )}
      <span>{text}</span>
    </motion.div>
  );
}
