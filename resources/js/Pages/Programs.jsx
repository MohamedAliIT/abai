// resources/js/Pages/Programs.jsx
import React, { useMemo, useState, useEffect, useRef } from "react";
import { usePage } from "@inertiajs/react";
import { motion } from "framer-motion";

import Navbar from "@/Layouts/Navbar";
import Footer from "@/Layouts/Footer";

import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";

import {
  GraduationCap,
  Search,
  Filter,
  Tag as TagIcon,
  Timer,
  Calendar as CalIcon,
  DollarSign,
  ExternalLink,
  Layers,
  MapPin,
  Monitor,
  Building2,
  Languages as LangIcon,
  ClipboardList,
  Users,
  CheckCircle2,
  XCircle,
  Info,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  FileText,
  School,
  Trophy,
  Link as LinkIcon,
} from "lucide-react";

/* ===== animations ===== */
const fadeUp = { hidden: { opacity: 0, y: 24 }, visible: { opacity: 1, y: 0 } };
const stagger = { visible: { transition: { staggerChildren: 0.06 } } };
const once = { viewport: { once: true, amount: 0.2 } };

/* ===== helpers ===== */
const norm = (v) => String(v ?? "").toLowerCase().trim();
const uniq = (arr) => [...new Set(arr.filter(Boolean))];

const fmtDate = (d, locale = "en") => {
  if (!d) return null;
  const dt = new Date(d);
  if (Number.isNaN(dt.getTime())) return null;
  return new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(dt);
};

const fmtDT = (d, locale = "en") => {
  if (!d) return null;
  const dt = new Date(d);
  if (Number.isNaN(dt.getTime())) return null;
  return new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short" }).format(dt);
};

const money = (val, currency) => {
  if (val == null || val === "") return null;
  try {
    return new Intl.NumberFormat(undefined, {
      style: currency ? "currency" : "decimal",
      currency: currency || undefined,
      maximumFractionDigits: 2,
    }).format(Number(val));
  } catch {
    return String(val);
  }
};

/* Make relative URLs absolute; keep absolute as-is */
const resolveUrl = (url) => {
  if (!url) return "";
  try {
    return new URL(url).toString();
  } catch {
    try {
      return new URL(url, window.location.origin).toString();
    } catch {
      return "";
    }
  }
};

/* Normalize potential meeting link: add https:// for known hosts if missing */
const normalizeLink = (raw) => {
  if (!raw) return "";
  const v = String(raw).trim();
  if (/^https?:\/\//i.test(v) || /^zoommtg:\/\//i.test(v)) return v;

  const knownHosts = [
    "meet.google.com",
    "zoom.us",
    "teams.microsoft.com",
    "webex.com",
    "gotomeeting.com",
    "bluejeans.com",
    "whereby.com",
    "meet.jit.si",
  ];
  const looksLikeKnown = knownHosts.some((h) => v.toLowerCase().startsWith(h));
  const looksLikeHost = looksLikeKnown || /^[a-z0-9.-]+\.[a-z]{2,}\/?/i.test(v);

  return looksLikeHost ? `https://${v}` : "";
};

/* ===== Smart thumbnail (WebP first, then JPG/PNG) ===== */
function SmartThumb({ src, alt = "", className = "w-full h-44 object-cover" }) {
  const initial = resolveUrl(src);
  const [finalSrc, setFinalSrc] = useState(initial || "");
  const [failed, setFailed] = useState(false);
  const triedRef = useRef(new Set());

  const buildCandidates = (url) => {
    const u0 = resolveUrl(url);
    if (!u0) return [];
    const u = new URL(u0);
    const pathname = u.pathname || "";
    const hasExt = pathname.includes(".");
    const base = hasExt ? pathname.slice(0, pathname.lastIndexOf(".")) : pathname;
    const ext = hasExt ? pathname.slice(pathname.lastIndexOf(".") + 1).toLowerCase() : "";

    const cand = [];
    if (ext !== "webp") {
      const w = new URL(u.href);
      w.pathname = `${base}.webp`;
      cand.push(w.toString());
    }
    cand.push(u.toString());
    for (const e of ["jpg", "jpeg", "png"]) {
      if (ext !== e) {
        const x = new URL(u.href);
        x.pathname = `${base}.${e}`;
        cand.push(x.toString());
      }
    }
    return uniq(cand);
  };

  const candidates = useMemo(() => buildCandidates(src), [src]);

  const handleError = () => {
    triedRef.current.add(finalSrc);
    const next = candidates.find((c) => !triedRef.current.has(c));
    if (next) setFinalSrc(next);
    else setFailed(true);
  };

  if (!src || failed) {
    return (
      <div
        className="w-full h-44 flex items-center justify-center text-xs text-slate-500"
        style={{ background: "linear-gradient(135deg,#eef2ff,#f8fafc)" }}
      >
        No image
      </div>
    );
  }
  return <img src={finalSrc} alt={alt} className={className} loading="lazy" onError={handleError} />;
}

/* ===== Card (defined before page to avoid hoisting issues) ===== */
function ProgramCard({ p, lang, isAr }) {
  const title = p.title?.[lang] ?? p.title?.en ?? p.title?.ar ?? "—";
  const desc = p.description?.[lang] ?? p.description?.en ?? p.description?.ar ?? "";

  const starts = fmtDT(p.starts_at, lang);
  const ends = fmtDT(p.ends_at, lang);

  const price = money(p.price, p.currency);
  const earlyPrice = money(p.early_bird_price, p.currency);
  const earlyUntil = fmtDate(p.early_bird_until, lang);

  const hasSeats = p.max_capacity != null || p.remaining_seats != null;
  const full = p.status === "closed" || (p.remaining_seats != null && Number(p.remaining_seats) <= 0);

  const modeLabel = p.mode ? (p.mode === "online" ? (isAr ? "أونلاين" : "Online") : p.mode) : null;
  const loi = Array.isArray(p.languages_of_instruction)
    ? p.languages_of_instruction
    : [p.language_of_instruction].filter(Boolean);

  // image candidates
  const imgSrc =
    p.image_path ||
    p.image_url ||
    p.image ||
    p.cover_url ||
    p.thumbnail ||
    p.banner_url ||
    (p.media && p.media.cover) ||
    "";

  // meeting link candidates (also from first session)
  const rawMeeting =
    p.meeting_url ||
    p.meeting_link ||
    p.join_url ||
    p.join_link ||
    p.registration_url ||
    p.webinar_url ||
    p.live_url ||
    p.livestream_url ||
    p.online_url ||
    p.online_meeting_url ||
    p.google_meet_url ||
    p.meet_url ||
    p.meet_link ||
    p.ms_teams_url ||
    p.teams_url ||
    p.session_url ||
    (p.meeting && (p.meeting.url || p.meeting.link)) ||
    (Array.isArray(p.sessions) && p.sessions.length
      ? (
          p.sessions[0].meeting_url ||
          p.sessions[0].join_url ||
          p.sessions[0].link ||
          (p.sessions[0].meeting && (p.sessions[0].meeting.url || p.sessions[0].meeting.link))
        )
      : ""
    ) ||
    "";

  const meetingHref = normalizeLink(rawMeeting);

  const meetingPass =
    p.meeting_passcode ||
    p.meeting_password ||
    (p.meeting && (p.meeting.passcode || p.meeting.password)) ||
    (Array.isArray(p.sessions) && p.sessions.length
      ? (p.sessions[0].passcode || p.sessions[0].password || (p.sessions[0].meeting && (p.sessions[0].meeting.passcode || p.sessions[0].meeting.password)))
      : ""
    ) ||
    "";

  return (
    <Card className="overflow-hidden hover:shadow-xl transition-shadow duration-300 bg-white/90 backdrop-blur border">
      {/* image */}
      {imgSrc ? (
        <SmartThumb src={imgSrc} alt={title} />
      ) : (
        <div
          className="w-full h-44"
          style={{
            background:
              "linear-gradient(135deg, rgba(31,73,168,0.18), rgba(79,70,229,0.22)), radial-gradient(circle at 20% 20%, rgba(56,189,248,0.25), transparent 40%), radial-gradient(circle at 80% 0%, rgba(79,70,229,0.22), transparent 35%)",
          }}
        />
      )}

      <CardContent className="p-6 space-y-4">
        {/* badges */}
        <div className="flex flex-wrap gap-2 text-[11px]">
          {p.status && (
            <Badge className={full ? "bg-rose-50 text-rose-700 border-rose-200" : "bg-emerald-50 text-emerald-700 border-emerald-200"}>
              {full ? (isAr ? "مغلق/ممتلئ" : "Closed/Full") : (isAr ? "متاح" : "Open")}
            </Badge>
          )}
          {p.category && <Badge variant="secondary">{p.category}</Badge>}
          {p.level && (
            <Badge variant="outline" className="inline-flex items-center gap-1">
              <GraduationCap className="w-3 h-3" /> {p.level}
            </Badge>
          )}
          {p.partner && (
            <Badge variant="outline" className="inline-flex items-center gap-1">
              <Building2 className="w-3 h-3" /> {p.partner}
            </Badge>
          )}
          {modeLabel && (
            <Badge variant="outline" className="inline-flex items-center gap-1">
              <Monitor className="w-3 h-3" /> {modeLabel}
            </Badge>
          )}
          {Array.isArray(loi) && loi.length > 0 && (
            <Badge variant="outline" className="inline-flex items-center gap-1">
              <LangIcon className="w-3 h-3" /> {loi.join(", ")}
            </Badge>
          )}
          {p.duration && (
            <span className="inline-flex items-center gap-1 text-slate-500">
              <Timer className="w-3 h-3" /> {p.duration}
            </span>
          )}
          {(p.starts_at || p.ends_at) && (
            <span className="inline-flex items-center gap-1 text-slate-500">
              <CalIcon className="w-3 h-3" /> {starts}{p.ends_at ? ` – ${ends}` : ""}
            </span>
          )}
          {(p.location || p.venue || p.city || p.country) && (
            <span className="inline-flex items-center gap-1 text-slate-500">
              <MapPin className="w-3 h-3" />
              {[p.venue, p.location, p.city, p.country].filter(Boolean).join(", ")}
            </span>
          )}
          {(p.max_capacity != null || p.remaining_seats != null) && (
            <span className="inline-flex items-center gap-1 text-slate-500">
              <Users className="w-3 h-3" />{" "}
              {isAr ? "السعة" : "Capacity"}: {p.max_capacity ?? "—"} · {isAr ? "المتبقي" : "Remaining"}:{" "}
              {p.remaining_seats ?? "—"}
            </span>
          )}
          {Array.isArray(p.tags) && p.tags.length > 0 && (
            <span className="inline-flex items-center gap-1 text-slate-500">
              <TagIcon className="w-3 h-3" />
              {p.tags.slice(0, 3).join(", ")}
              {p.tags.length > 3 ? "…" : ""}
            </span>
          )}
        </div>

        {/* title */}
        <h2 className="text-xl font-bold text-blue-700 leading-tight line-clamp-2">{title}</h2>

        {/* description */}
        {desc && <p className="text-sm text-slate-600 whitespace-pre-wrap line-clamp-4">{desc}</p>}

        {/* details */}
        <div className="space-y-2 text-sm">
          {(price || earlyPrice) && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1">
                <DollarSign className="w-4 h-4" />
                {price ? price : "—"}
              </span>
              {earlyPrice && (
                <Badge variant="outline" className="inline-flex items-center gap-1">
                  <Trophy className="w-3 h-3" />
                  {isAr ? "سعر مبكّر" : "Early-bird"}: {earlyPrice}
                  {earlyUntil ? ` (${isAr ? "حتى" : "until"} ${earlyUntil})` : ""}
                </Badge>
              )}
              {p.discount_percent && (
                <Badge className="bg-amber-50 text-amber-700 border-amber-200">
                  {isAr ? "خصم" : "Discount"} {p.discount_percent}%
                </Badge>
              )}
              {p.scholarship_available && (
                <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200">{isAr ? "منح" : "Scholarships"}</Badge>
              )}
              {p.installments && (
                <Badge className="bg-indigo-50 text-indigo-700 border-indigo-200">{isAr ? "أقساط" : "Installments"}</Badge>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2">
            {p.accreditation && (
              <Badge variant="outline" className="inline-flex items-center gap-1">
                <School className="w-3 h-3" /> {p.accreditation}
              </Badge>
            )}
            {p.certificate && (
              <Badge variant="secondary" className="inline-flex items-center gap-1">
                <ClipboardList className="w-3 h-3" />
                {isAr ? "شهادة معتمدة" : "Certificate"}
              </Badge>
            )}
            {p.credits && (
              <span className="inline-flex items-center gap-1 text-slate-500">
                <Info className="w-3 h-3" /> {isAr ? "ساعات/اعتمادات" : "Credits"}: {p.credits}
              </span>
            )}
          </div>

          {Array.isArray(p.prerequisites) && p.prerequisites.length > 0 && (
            <div className="text-slate-600">
              <span className="font-medium">{isAr ? "المتطلبات" : "Prerequisites"}: </span>
              {p.prerequisites.join(isAr ? "، " : ", ")}
            </div>
          )}
          {Array.isArray(p.audience) && p.audience.length > 0 && (
            <div className="text-slate-600">
              <span className="font-medium">{isAr ? "الفئة المستهدفة" : "Audience"}: </span>
              {p.audience.join(isAr ? "، " : ", ")}
            </div>
          )}
          {Array.isArray(p.outcomes) && p.outcomes.length > 0 && (
            <div className="text-slate-600">
              <span className="font-medium">{isAr ? "المخرجات" : "Outcomes"}: </span>
              {p.outcomes.join(isAr ? "، " : ", ")}
            </div>
          )}

          {Array.isArray(p.instructors) && p.instructors.length > 0 && (
            <div className="text-slate-600">
              <span className="font-medium">{isAr ? "المدربون" : "Instructors"}: </span>
              {p.instructors
                .map((i) => (typeof i === "string" ? i : i?.name))
                .filter(Boolean)
                .join(isAr ? "، " : ", ")}
            </div>
          )}

          {Array.isArray(p.sessions) && p.sessions.length > 0 && (
            <div className="text-slate-600">
              <span className="font-medium">{isAr ? "المواعيد" : "Sessions"}: </span>
              {p.sessions
                .map((s) => {
                  const a = fmtDT(s.starts_at, lang);
                  const b = fmtDT(s.ends_at, lang);
                  return [a, b].filter(Boolean).join(" – ");
                })
                .join(isAr ? "، " : " | ")}
            </div>
          )}
        </div>

        {/* actions */}
        <div className={`pt-2 flex flex-wrap gap-2 ${isAr ? "justify-start" : "justify-end"}`}>
          {/* meeting */}
          {meetingHref ? (
            <a
              href={meetingHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm text-white rounded-full px-4 py-2 shadow hover:opacity-95 transition"
              style={{ background: "linear-gradient(90deg, #0ea5e9, #2563eb)" }}
              title={meetingPass ? (isAr ? `رمز الدخول: ${meetingPass}` : `Passcode: ${meetingPass}`) : undefined}
            >
              {isAr ? "انضمام للاجتماع" : "Join meeting"} <ExternalLink size={16} />
            </a>
          ) : (
            rawMeeting && (
              <button
                type="button"
                onClick={() => navigator.clipboard?.writeText(String(rawMeeting))}
                className="inline-flex items-center gap-2 text-sm rounded-full px-4 py-2 border hover:bg-slate-50 transition"
                title={isAr ? "نسخ قيمة الاجتماع" : "Copy meeting value"}
              >
                {isAr ? "نسخ كود/قيمة الاجتماع" : "Copy meeting value"} <LinkIcon size={16} />
              </button>
            )
          )}

          {p.enrollment_url && resolveUrl(p.enrollment_url) && (
            <a
              href={resolveUrl(p.enrollment_url)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm text-white rounded-full px-4 py-2 shadow hover:opacity-95 transition"
              style={{ background: "linear-gradient(90deg, #1f49a8, #4f46e5)" }}
            >
              {isAr ? "التسجيل" : "Enroll"} <ExternalLink size={16} />
            </a>
          )}

          {p.syllabus_url && resolveUrl(p.syllabus_url) && (
            <a
              href={resolveUrl(p.syllabus_url)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm rounded-full px-4 py-2 border hover:bg-slate-50 transition"
            >
              {isAr ? "المنهج" : "Syllabus"} <FileText size={16} />
            </a>
          )}

          {p.brochure_url && resolveUrl(p.brochure_url) && (
            <a
              href={resolveUrl(p.brochure_url)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm rounded-full px-4 py-2 border hover:bg-slate-50 transition"
            >
              {isAr ? "البروشور" : "Brochure"} <ExternalLink size={16} />
            </a>
          )}

          {p.contact_url && resolveUrl(p.contact_url) && (
            <a
              href={resolveUrl(p.contact_url)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm rounded-full px-4 py-2 border hover:bg-slate-50 transition"
            >
              {isAr ? "تواصل" : "Contact"} <ExternalLink size={16} />
            </a>
          )}

          {p.faq_url && resolveUrl(p.faq_url) && (
            <a
              href={resolveUrl(p.faq_url)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm rounded-full px-4 py-2 border hover:bg-slate-50 transition"
            >
              {isAr ? "الأسئلة الشائعة" : "FAQ"} <ExternalLink size={16} />
            </a>
          )}

          {p.enrollment_url && resolveUrl(p.enrollment_url) && (
            <button
              type="button"
              onClick={() => navigator.clipboard?.writeText(resolveUrl(p.enrollment_url))}
              className="inline-flex items-center gap-2 text-xs px-3 py-2 rounded-full border hover:bg-slate-50"
              title={isAr ? "نسخ رابط التسجيل" : "Copy enroll link"}
            >
              <LinkIcon className="w-3.5 h-3.5" />
              {isAr ? "نسخ" : "Copy"}
            </button>
          )}
        </div>

        {/* passcode (optional) */}
        {(meetingHref || rawMeeting) && meetingPass && (
          <div className="text-xs text-slate-500 pt-1">
            {isAr ? "رمز الدخول" : "Passcode"}: <span className="font-medium">{meetingPass}</span>
          </div>
        )}

        {/* seat state */}
        {hasSeats && (
          <div className="pt-1 text-xs">
            {full ? (
              <span className="inline-flex items-center gap-1 text-rose-600">
                <XCircle className="w-4 h-4" />
                {isAr ? "لا توجد مقاعد متاحة حالياً." : "No seats available currently."}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-emerald-600">
                <CheckCircle2 className="w-4 h-4" />
                {isAr ? "مقاعد متاحة" : "Seats available"}
              </span>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

/* ===== Page ===== */
export default function Programs() {
  const { programs = [], locale = "en" } = usePage().props;
  const isAr = locale === "ar";
  const T = (en, ar) => (isAr ? ar : en);
  const dir = isAr ? "rtl" : "ltr";

  /* derive values (even if some filters are hidden) */
  const categories = useMemo(() => uniq(programs.map((p) => p.category)).sort(), [programs]);
  const levels = useMemo(() => uniq(programs.map((p) => p.level)).sort(), [programs]);
  const modes = useMemo(() => uniq(programs.map((p) => p.mode)).sort(), [programs]);

  const [q, setQ] = useState("");
  const [lang, setLang] = useState(locale); // hidden toggle in UI
  const [cat, setCat] = useState("all");
  const [lvl, setLvl] = useState("all");
  const [mode, setMode] = useState("all");
  const [loi, setLoi] = useState("all");
  const [tag, setTag] = useState("all");
  const [partner, setPartner] = useState("all");
  const [sort, setSort] = useState("newest");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  // pagination
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(9);

  useEffect(() => {
    setPage(1);
  }, [q, cat, lvl, tag, lang, sort, from, to, mode, loi, partner, perPage]);

  /* filter + sort */
  const filtered = useMemo(() => {
    const qn = norm(q);
    let list = programs.filter((p) => {
      if (cat !== "all" && (p.category ?? "") !== cat) return false;
      if (lvl !== "all" && (p.level ?? "") !== lvl) return false;
      if (mode !== "all" && (p.mode ?? "") !== mode) return false;

      if (loi !== "all") {
        const LOI = Array.isArray(p.languages_of_instruction)
          ? p.languages_of_instruction.map(norm)
          : [p.language_of_instruction].filter(Boolean).map(norm);
        if (!LOI.includes(norm(loi))) return false;
      }

      if (partner !== "all" && (p.partner ?? "") !== partner) return false;

      if (tag !== "all") {
        const tags = Array.isArray(p.tags) ? p.tags.map(norm) : [];
        if (!tags.includes(norm(tag))) return false;
      }

      // optional date window
      const ts = p.starts_at ? new Date(p.starts_at).getTime() : null;
      if (from) {
        const f = new Date(from).getTime();
        if (ts && ts < f) return false;
      }
      if (to) {
        const t = new Date(to).getTime();
        if (ts && ts > t) return false;
      }

      if (!qn) return true;

      const hay = [
        p.title?.[lang], p.title?.en, p.title?.ar,
        p.description?.[lang], p.description?.en, p.description?.ar,
        p.category, p.level, p.mode, p.partner, p.duration,
        p.price, p.currency, p.location, p.venue, p.city, p.country,
        p.enrollment_url, p.syllabus_url,
        ...(Array.isArray(p.tags) ? p.tags : []),
        ...(Array.isArray(p.instructors) ? p.instructors.map((i) => i?.name) : []),
        ...(Array.isArray(p.outcomes) ? p.outcomes : []),
        ...(Array.isArray(p.prerequisites) ? p.prerequisites : []),
        ...(Array.isArray(p.audience) ? p.audience : []),
      ].filter(Boolean).map(norm).join(" ");

      return hay.includes(qn);
    });

    list = [...list].sort((a, b) => {
      if (sort === "title") {
        const at = norm(a.title?.[lang] ?? a.title?.en ?? a.title?.ar);
        const bt = norm(b.title?.[lang] ?? b.title?.en ?? b.title?.ar);
        return at.localeCompare(bt, lang);
      }
      if (sort === "priceAsc" || sort === "priceDesc") {
        const ap = Number(a.price ?? 0);
        const bp = Number(b.price ?? 0);
        return sort === "priceAsc" ? ap - bp : bp - ap;
      }
      const ad = a.starts_at ? new Date(a.starts_at).getTime() : 0;
      const bd = b.starts_at ? new Date(b.starts_at).getTime() : 0;
      return sort === "oldest" ? ad - bd : bd - ad;
    });

    return list;
  }, [programs, q, cat, lvl, tag, lang, sort, from, to, mode, loi, partner]);

  /* pagination */
  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / perPage));
  const start = (page - 1) * perPage;
  const pageItems = filtered.slice(start, start + perPage);

  return (
    <div className="flex flex-col min-h-screen bg-white text-foreground selection:bg-blue-400/20">
      <Navbar />

      {/* Hero */}
      <header className="pt-28 pb-6 px-4">
        <div className="max-w-7xl mx-auto" dir={dir}>
          <motion.div {...once} variants={fadeUp} initial="hidden" whileInView="visible" className="text-center">
            <h1 className="text-4xl md:text-5xl font-black tracking-tight text-blue-700">
              {T("🎓 Our Programs", "🎓 برامجنا")}
            </h1>
            <p className="mt-3 text-slate-600">
              {T(
                "Explore workshops, courses, and training paths curated for our community.",
                "استكشف الدورات وورش العمل والمسارات التدريبية المخصصة لمجتمعنا."
              )}
            </p>
          </motion.div>

          {/* Controls */}
          <motion.div
            {...once}
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            className="mt-8 grid gap-3 md:grid-cols-12"
          >
            {/* search */}
            <div className="md:col-span-4">
              <div className="relative">
                <Search className={`w-4 h-4 absolute top-1/2 -translate-y-1/2 ${isAr ? "right-3" : "left-3"} text-slate-400`} />
                <Input
                  dir={dir}
                  className={isAr ? "pl-3 pr-9" : "pl-9 pr-3"}
                  placeholder={T("Search programs…", "ابحث في البرامج…")}
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                />
              </div>
            </div>

            {/* mode (online/offline/hybrid) */}
            <div className="md:col-span-2">
              <div className="flex items-center gap-2">
                <Monitor className="w-4 h-4 text-slate-400" />
                <select
                  className="w-full border rounded-md h-10 px-3 bg-white"
                  value={mode}
                  onChange={(e) => setMode(e.target.value)}
                >
                  <option value="all">{T("All modes", "كل الأنماط")}</option>
                  {modes.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* language toggle (kept closed per your request) */}
            {/* <div className="md:col-span-2">
              <div className="flex items-center gap-2">
                <LangIcon className="w-4 h-4 text-slate-400" />
                <div className="inline-flex rounded-lg border p-1 bg-white">
                  {["en", "ar"].map((lg) => (
                    <Button
                      key={lg}
                      size="sm"
                      variant={lang === lg ? "default" : "ghost"}
                      onClick={() => setLang(lg)}
                      className="px-3"
                    >
                      {lg.toUpperCase()}
                    </Button>
                  ))}
                </div>
              </div>
            </div> */}

            <div className="md:col-span-2">
              <div className="flex items-center gap-2">
                <ArrowUpDown className="w-4 h-4 text-slate-400" />
                <select
                  className="w-full border rounded-md h-10 px-3 bg-white"
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                >
                  <option value="newest">{T("Newest first", "الأحدث أولاً")}</option>
                  <option value="oldest">{T("Oldest first", "الأقدم أولاً")}</option>
                  <option value="title">{T("Title A→Z", "العنوان أ→ي")}</option>
                  <option value="priceAsc">{T("Price ↑", "السعر ↑")}</option>
                  <option value="priceDesc">{T("Price ↓", "السعر ↓")}</option>
                </select>
              </div>
            </div>

            {/* date range (optional) */}
            <div className="md:col-span-4">
              <div className={`flex items-center gap-2 ${isAr ? "justify-end" : ""}`}>
                <CalIcon className="w-4 h-4 text-slate-400" />
                <input
                  type="date"
                  value={from}
                  onChange={(e) => setFrom(e.target.value)}
                  className="h-10 px-3 border rounded-md bg-white w-full"
                  aria-label={T("From date", "من تاريخ")}
                />
                <span className="text-slate-400">—</span>
                <input
                  type="date"
                  value={to}
                  onChange={(e) => setTo(e.target.value)}
                  className="h-10 px-3 border rounded-md bg-white w-full"
                  aria-label={T("To date", "إلى تاريخ")}
                />
                <Button variant="ghost" size="sm" onClick={() => { setFrom(""); setTo(""); }}>
                  {T("Clear", "مسح")}
                </Button>
              </div>
            </div>
          </motion.div>

          {/* quick stats */}
          <div className="mt-4 flex flex-wrap items-center gap-2 justify-center">
            <Badge variant="secondary">{T("Total", "الإجمالي")}: {programs.length}</Badge>
            <Badge>{T("Showing", "المعروض")}: {total}</Badge>
            {/* closed filters but still show if set */}
            {cat !== "all" && <Badge variant="outline">{T("Category", "الفئة")}: {cat}</Badge>}
            {lvl !== "all" && <Badge variant="outline">{T("Level", "المستوى")}: {lvl}</Badge>}
            {mode !== "all" && <Badge variant="outline">{T("Mode", "النمط")}: {mode}</Badge>}
            {loi !== "all" && <Badge variant="outline">{T("Language", "اللغة")}: {loi}</Badge>}
            {tag !== "all" && <Badge variant="outline">{T("Tag", "وسم")}: {tag}</Badge>}
            {partner !== "all" && <Badge variant="outline">{T("Partner", "الشريك")}: {partner}</Badge>}
          </div>
        </div>
      </header>

      <Separator className="max-w-7xl mx-auto" />

      {/* Grid */}
      <main className="flex-grow px-4 py-10" dir={dir}>
        <div className="max-w-7xl mx-auto">
          {programs.length === 0 ? (
            <p className="text-center text-muted-foreground">
              {T("No programs available at the moment.", "لا توجد برامج متاحة حالياً.")}
            </p>
          ) : total === 0 ? (
            <p className="text-center text-muted-foreground">
              {T("No results match your filters.", "لا توجد نتائج مطابقة للمرشِّحات.")}
            </p>
          ) : (
            <>
              <motion.div
                {...once}
                variants={stagger}
                initial="hidden"
                whileInView="visible"
                className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3"
              >
                {pageItems.map((p) => (
                  <motion.div key={p.id} variants={fadeUp}>
                    <ProgramCard p={p} lang={lang} isAr={isAr} />
                  </motion.div>
                ))}
              </motion.div>

              {/* pagination */}
              <div className={`mt-8 flex items-center ${isAr ? "justify-start" : "justify-end"} gap-2`}>
                <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((v) => Math.max(1, v - 1))}>
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <span className="text-sm text-slate-600">
                  {T("Page", "صفحة")} {page} {T("of", "من")} {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= totalPages}
                  onClick={() => setPage((v) => Math.min(totalPages, v + 1))}
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
                <div className="ms-2">
                  <select
                    className="h-9 px-2 border rounded-md bg-white"
                    value={perPage}
                    onChange={(e) => setPerPage(Number(e.target.value))}
                  >
                    {[6, 9, 12, 18, 24].map((n) => (
                      <option key={n} value={n}>{n} / {T("page", "صفحة")}</option>
                    ))}
                  </select>
                </div>
              </div>
            </>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
