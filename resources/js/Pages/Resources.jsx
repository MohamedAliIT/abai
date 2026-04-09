// resources/js/Pages/ResourcesPage.jsx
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
  ExternalLink,
  Tag as TagIcon,
  Calendar as CalIcon,
  Globe,
  Filter,
  Search,
  ChevronLeft,
  ChevronRight,
  ListFilter,
  Link as LinkIcon,
  Sparkles,
  ArrowUpDown,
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
  return new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(dt);
};

/* ===== Smart thumbnail that tolerates automatic WebP conversion ===== */
function SmartThumb({
  src,
  alt = "",
  className = "h-40 w-full object-cover",
  fallbackColor = "linear-gradient(135deg,#eef2ff,#f8fafc)",
}) {
  const [finalSrc, setFinalSrc] = useState(src || "");
  const [failed, setFailed] = useState(false);
  const triedRef = useRef(new Set());

  // Build candidates: webp, original, jpg, png (swap extension safely)
  const buildCandidates = (url) => {
    if (!url) return [];
    const u = new URL(url, typeof window !== "undefined" ? window.location.origin : undefined);
    const pathname = u.pathname || "";
    const hasExt = pathname.includes(".");
    const base = hasExt ? pathname.slice(0, pathname.lastIndexOf(".")) : pathname;
    const ext = hasExt ? pathname.slice(pathname.lastIndexOf(".") + 1).toLowerCase() : "";
    const cand = [];

    // If backend auto-serves webp, prefer declaring <picture>. But we still add fallbacks for browsers/proxies.
    // Try explicit .webp if not already
    if (ext !== "webp") {
      const w = new URL(u.href);
      w.pathname = `${base}.webp`;
      cand.push(w.toString());
    }
    // original as-is
    cand.push(u.toString());

    // try jpg/png alternates if applicable
    const exts = ["jpg", "jpeg", "png"];
    for (const e of exts) {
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
    if (next) {
      setFinalSrc(next);
    } else {
      setFailed(true);
    }
  };

  if (!src || failed) {
    return (
      <div
        className="h-40 w-full flex items-center justify-center text-xs text-slate-500"
        style={{ background: fallbackColor }}
        aria-label="no-image"
      >
        {/* simple placeholder */}
        <div className="text-center px-3">
          <div className="font-medium mb-1">No image</div>
          <div className="opacity-70">—</div>
        </div>
      </div>
    );
  }

  // Use regular <img> with onError chain; browsers that support webp will display it if server rewrites
  return <img src={finalSrc} alt={alt} className={className} loading="lazy" onError={handleError} />;
}

/* ===== Small toolbar section label ===== */
function ToolbarLabel({ icon: Icon, children }) {
  return (
    <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
      <Icon className="w-3.5 h-3.5" />
      {children}
    </span>
  );
}

export default function ResourcesPage() {
  const { resources = [], locale = "en" } = usePage().props;
  const isAr = locale === "ar";
  const T = (en, ar) => (isAr ? ar : en);
  const dir = isAr ? "rtl" : "ltr";

  /* ===== derive facets ===== */
  const allCategories = useMemo(() => uniq(resources.map((r) => r.category)), [resources]);
  const allTags = useMemo(() => {
    const bag = [];
    for (const r of resources) {
      if (Array.isArray(r.tags)) bag.push(...r.tags);
    }
    return uniq(bag);
  }, [resources]);
  const allSources = useMemo(() => uniq(resources.map((r) => r.source)), [resources]);

  /* ===== UI state ===== */
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("all");
  const [tag, setTag] = useState("all");
  const [source, setSource] = useState("all");
  const [lang, setLang] = useState(locale); // show titles/descriptions in selected lang only
  const [sort, setSort] = useState("newest"); // newest | oldest | title
  const [from, setFrom] = useState(""); // ISO date
  const [to, setTo] = useState(""); // ISO date

  // pagination
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(9);

  // reset page on filter/search change
  useEffect(() => {
    setPage(1);
  }, [q, category, tag, source, sort, from, to, lang, perPage]);

  /* ===== filter + sort ===== */
  const filtered = useMemo(() => {
    const qn = norm(q);

    let list = resources.filter((r) => {
      if (category !== "all" && (r.category ?? "") !== category) return false;
      if (source !== "all" && (r.source ?? "") !== source) return false;
      if (tag !== "all") {
        const tags = Array.isArray(r.tags) ? r.tags.map(norm) : [];
        if (!tags.includes(norm(tag))) return false;
      }

      // date range
      const ts = r.published_at ? new Date(r.published_at).getTime() : null;
      if (from) {
        const f = new Date(from);
        if (ts && ts < f.getTime()) return false;
      }
      if (to) {
        const t = new Date(to);
        if (ts && ts > t.getTime()) return false;
      }

      if (!qn) return true;
      const hay = [
        r.title?.[lang],
        r.title?.en,
        r.title?.ar,
        r.description?.[lang],
        r.description?.en,
        r.description?.ar,
        r.source,
        r.category,
        r.link,
        ...(Array.isArray(r.tags) ? r.tags : []),
      ]
        .filter(Boolean)
        .map(norm)
        .join(" ");
      return hay.includes(qn);
    });

    // sort
    list = [...list].sort((a, b) => {
      if (sort === "title") {
        const at = norm(a.title?.[lang] ?? a.title?.en ?? a.title?.ar);
        const bt = norm(b.title?.[lang] ?? b.title?.en ?? b.title?.ar);
        return at.localeCompare(bt, lang);
      }
      const ad = a.published_at ? new Date(a.published_at).getTime() : 0;
      const bd = b.published_at ? new Date(b.published_at).getTime() : 0;
      return sort === "oldest" ? ad - bd : bd - ad;
    });

    return list;
  }, [resources, q, category, tag, source, sort, from, to, lang]);

  /* ===== pagination slice ===== */
  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / perPage));
  const start = (page - 1) * perPage;
  const pageItems = filtered.slice(start, start + perPage);

  return (
    <div className="flex flex-col min-h-screen bg-white text-foreground selection:bg-blue-400/20">
      <Navbar />

      {/* ===== Hero ===== */}
      <header className="pt-28 pb-6 px-4">
        <div className="max-w-7xl mx-auto" dir={dir}>
          <motion.div {...once} variants={fadeUp} initial="hidden" whileInView="visible" className="text-center">
            <h1 className="text-4xl md:text-5xl font-black tracking-tight text-blue-700">
              {T("📚 Our Resources", "📚 المصادر")}
            </h1>
            <p className="mt-3 text-slate-600">
              {T(
                "Curated links, guides, and references for our community.",
                "روابط ووثائق وأدلة مختارة لمجتمعنا."
              )}
            </p>
          </motion.div>

          {/* ===== Controls Bar ===== */}
          <motion.div
            {...once}
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            className="mt-8 grid gap-3 md:grid-cols-12"
          >
            {/* search */}
            <div className="md:col-span-5">
              <div className="relative">
                <Search className={`w-4 h-4 absolute top-1/2 -translate-y-1/2 ${isAr ? "right-3" : "left-3"} text-slate-400`} />
                <Input
                  dir={dir}
                  className={isAr ? "pl-3 pr-9" : "pl-9 pr-3"}
                  placeholder={T("Search resources…", "ابحث في المصادر…")}
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                />
              </div>
            </div>



            {/* language & sort */}
            <div className="md:col-span-1">
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-slate-400" />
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
            </div>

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
                </select>
              </div>
            </div>

          </motion.div>

          {/* quick stats */}
          <div className="mt-4 flex flex-wrap items-center gap-2 justify-center">
            <Badge variant="secondary">{T("Total", "الإجمالي")}: {resources.length}</Badge>
            <Badge>{T("Showing", "المعروض")}: {total}</Badge>
            {category !== "all" && <Badge variant="outline">{T("Category", "الفئة")}: {category}</Badge>}
            {tag !== "all" && <Badge variant="outline">{T("Tag", "الوسم")}: {tag}</Badge>}
            {source !== "all" && <Badge variant="outline">{T("Source", "المصدر")}: {source}</Badge>}
          </div>
        </div>
      </header>

      <Separator className="max-w-7xl mx-auto" />

      {/* ===== List ===== */}
      <main className="flex-grow px-4 py-10" dir={dir}>
        <div className="max-w-7xl mx-auto">
          {resources.length === 0 ? (
            <p className="text-center text-muted-foreground">
              {T("No resources available at the moment.", "لا توجد موارد حالياً.")}
            </p>
          ) : total === 0 ? (
            <p className="text-center text-muted-foreground">
              {T("No results match your filters.", "لا توجد نتائج مطابقة للمرشِّحات.")}
            </p>
          ) : (
            <>
              <motion.ul
                {...once}
                variants={stagger}
                initial="hidden"
                whileInView="visible"
                className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
              >
                {pageItems.map((r) => (
                  <motion.li key={r.id} variants={fadeUp}>
                    <ResourceCard r={r} lang={lang} isAr={isAr} />
                  </motion.li>
                ))}
              </motion.ul>

              {/* pagination */}
              <div className={`mt-8 flex items-center ${isAr ? "justify-start" : "justify-end"} gap-2`}>
                <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <span className="text-sm text-slate-600">
                  {T("Page", "صفحة")} {page} {T("of", "من")} {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}

/* ===== Resource Card ===== */
function ResourceCard({ r, lang, isAr }) {
  const title = r.title?.[lang] ?? r.title?.en ?? r.title?.ar ?? "—";
  const desc = r.description?.[lang] ?? r.description?.en ?? r.description?.ar ?? "";
  const date = fmtDate(r.published_at, lang);
  const link = r.link;

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow duration-300 bg-white/90 backdrop-blur border">
      {/* thumbnail (Smart) */}
      <SmartThumb src={r.thumbnail} alt={title} />

      <CardContent className="p-5 space-y-3">
        {/* badges row */}
        <div className="flex flex-wrap items-center gap-2 text-[11px]">
          {r.category && <span className="inline-block rounded bg-slate-100 text-slate-700 px-2 py-0.5">{r.category}</span>}
          {r.source && <span className="inline-block rounded bg-amber-50 text-amber-700 px-2 py-0.5">{r.source}</span>}
          {Array.isArray(r.tags) && r.tags.length > 0 && (
            <span className="inline-flex items-center gap-1 text-slate-500">
              <TagIcon className="w-3 h-3" />
              {r.tags.slice(0, 3).join(", ")}
              {r.tags.length > 3 ? "…" : ""}
            </span>
          )}
          {date && (
            <span className="inline-flex items-center gap-1 text-slate-500">
              <CalIcon className="w-3 h-3" />
              {date}
            </span>
          )}
        </div>

        {/* title */}
        <h3 className="text-lg font-semibold text-blue-700 line-clamp-2">{title}</h3>

        {/* description */}
        {desc && <p className="text-sm text-slate-600 line-clamp-3 whitespace-pre-wrap">{desc}</p>}

        {/* footer actions */}
        <div className={`flex items-center gap-2 ${isAr ? "justify-start" : "justify-end"}`}>
          {link && (
            <a
              href={link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm text-white rounded-full px-4 py-2 shadow hover:opacity-95 transition"
              style={{ background: "linear-gradient(90deg, #1f49a8, #4f46e5)" }}
            >
              {isAr ? "عرض المصدر" : "Open resource"} <ExternalLink size={16} />
            </a>
          )}
          {link && (
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(link);
              }}
              className="inline-flex items-center gap-2 text-xs px-3 py-2 rounded-full border hover:bg-slate-50"
              title={isAr ? "نسخ الرابط" : "Copy link"}
            >
              <LinkIcon className="w-3.5 h-3.5" />
              {isAr ? "نسخ" : "Copy"}
            </button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
