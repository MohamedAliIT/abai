// resources/js/Pages/BoardMembers.jsx
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { motion } from 'framer-motion';
import {
  Linkedin, Twitter, Instagram, Facebook, CircleOff as Tiktok,
  Search, Filter, Users, Award, X as Close
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import Navbar from '@/Layouts/Navbar';
import Footer from '@/Layouts/Footer';

const fade = { hidden: { opacity: 0, y: 28 }, visible: { opacity: 1, y: 0 } };
const BATCH = 9;
const FALLBACK_AVATAR =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><rect width='100%' height='100%' fill='%23eef2ff'/><text x='50%' y='52%' text-anchor='middle' dominant-baseline='middle' font-family='sans-serif' font-size='14' fill='%236073d9'>No Photo</text></svg>";

export default function BoardMembers() {
  const { locale, members = [] } = usePage().props;
  const isAr = locale === 'ar';
  const T = (en, ar) => (isAr ? ar : en);

  /* ------- derived lists ------- */
  const normalized = useMemo(() => {
    return members.map((m) => ({
      ...m,
      _name: m.name?.[locale] ?? m.name?.en ?? '',
      _title: m.title?.[locale] ?? m.title?.en ?? '',
      _bio: m.bio?.[locale] ?? m.bio?.en ?? '',
    }));
  }, [members, locale]);

  // unique roles for filters
  const roles = useMemo(() => {
    const set = new Set(normalized.map((m) => (m._title || '').trim()).filter(Boolean));
    return Array.from(set);
  }, [normalized]);

  /* ------- search & filters ------- */
  const [q, setQ] = useState('');
  const [role, setRole] = useState('all');
  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return normalized.filter((m) => {
      const matchRole = role === 'all' || (m._title || '') === role;
      if (!query) return matchRole;
      const blob = `${m._name} ${m._title} ${m._bio}`.toLowerCase();
      return matchRole && blob.includes(query);
    });
  }, [normalized, q, role]);

  /* ------- batching / infinite feel ------- */
  const [visible, setVisible] = useState(BATCH);
  const sentinel = useRef(null);
  useEffect(() => setVisible(BATCH), [q, role]); // reset when filters change
  useEffect(() => {
    if (visible >= filtered.length) return;
    const io = new IntersectionObserver(
      ([e]) => e.isIntersecting && setVisible((v) => v + BATCH),
      { rootMargin: '240px' }
    );
    if (sentinel.current) io.observe(sentinel.current);
    return () => io.disconnect();
  }, [visible, filtered.length]);

  /* ------- modal ------- */
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState(null);
  const openModal = (m) => { setCurrent(m); setOpen(true); };

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground selection:bg-blue-400/20">
      <Navbar />
{/* HERO – unified look (brand gradient + dots) */}
<section className="relative isolate overflow-hidden text-white">
  {/* gradient base (ألوان الشعار) */}
  <div className="absolute inset-0 bg-gradient-to-b from-[#0B2D5B] via-[#173A7A] to-[#1E2A44]" />

  {/* subtle dotted pattern */}
  <div
    className="absolute inset-0 opacity-20 pointer-events-none"
    style={{
      backgroundImage:
        'radial-gradient(rgba(255,255,255,0.6) 1px, transparent 1px)',
      backgroundSize: '22px 22px',
    }}
  />

  {/* soft glow blobs */}
  <div className="absolute -top-24 -left-24 h-80 w-80 rounded-full bg-white/10 blur-3xl pointer-events-none" />
  <div className="absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-cyan-400/10 blur-3xl pointer-events-none" />

  <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8 py-20 flex flex-col items-center text-center">
    <svg className="w-10 h-10 mb-3 opacity-90" viewBox="0 0 24 24" fill="none" stroke="currentColor">
      <path strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M16 11c1.657 0 3-1.567 3-3.5S17.657 4 16 4s-3 1.567-3 3.5S14.343 11 16 11zM8 11c1.657 0 3-1.567 3-3.5S9.657 4 8 4 5 5.567 5 7.5 6.343 11 8 11zm0 2c-3.314 0-6 2.015-6 4.5V20h12v-2.5C14 15.015 11.314 13 8 13zm8 0c-.82 0-1.6.12-2.327.341A6.006 6.006 0 0120 19.5V20h-6v-2.5c0-1.23-.404-2.37-1.09-3.3.66-.12 1.352-.2 2.09-.2 3.314 0 6 2.015 6 4.5V20h2v-2.5C23 15.015 20.314 13 16 13z"/>
    </svg>

    <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight">
      {T('Board of Directors', 'أعضاء مجلس الإدارة')}
    </h1>
    <p className="text-white/85 mt-3 max-w-2xl">
      {T(
        'Meet the leaders guiding the association’s vision, governance and impact.',
        'تعرّف إلى القادة الذين يوجّهون رؤية الجمعية وحوكمتها وتأثيرها.'
      )}
    </p>
  </div>
</section>
<br></br>

      <main dir={isAr ? 'rtl' : 'ltr'} className="flex-grow px-4">
        {/* Controls */}
        <section className="max-w-7xl mx-auto -mt-8">
          <div className="bg-white rounded-2xl shadow-md p-5 md:p-6 border border-slate-200">
            <div className="flex flex-col md:flex-row gap-4 md:items-center md:justify-between">
              {/* search */}
              <label className="flex-1 relative">
                <Search className="w-4 h-4 absolute top-3.5 mx-3 text-slate-400 pointer-events-none" />
                <input
                  type="text"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder={T('Search by name, role or bio…', 'ابحث بالاسم أو الدور أو النبذة…')}
                  className={`w-full rounded-full border px-10 py-2.5 text-sm outline-none focus:ring-2 focus:ring-slate-900/20 ${isAr ? 'text-right' : 'text-left'}`}
                />
              </label>

              {/* role filter */}
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-slate-500" />
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="rounded-full border px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-slate-900/20"
                >
                  <option value="all">{T('All roles', 'كل الأدوار')}</option>
                  {roles.map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </div>

              {/* count */}
              <div className="text-sm text-slate-600">
                {T('Showing', 'المعروض')} <span className="font-semibold">{Math.min(visible, filtered.length)}</span> / {filtered.length}
              </div>
            </div>
          </div>
        </section>

        {/* Grid */}
        <section className="max-w-7xl mx-auto py-12">
          {filtered.length === 0 ? (
            <EmptyState isAr={isAr} />
          ) : (
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {filtered.slice(0, visible).map((m) => (
                <MemberCard key={m.id} m={m} isAr={isAr} onOpen={() => openModal(m)} />
              ))}
            </div>
          )}

          {/* sentinel & end message */}
          {visible < filtered.length && <div ref={sentinel} className="h-px" />}
          {visible >= filtered.length && filtered.length > 0 && (
            <p className="text-center text-gray-400 py-6">
              {T('All members shown', 'تم عرض جميع الأعضاء')}
            </p>
          )}

          <div className="mt-6 text-center">
            <Link href="/" className="text-slate-900 hover:underline font-medium">
              {T('← Back to Home', 'العودة إلى الرئيسية ←')}
            </Link>
          </div>
        </section>
      </main>

      <Footer />

{/* Modal */}
<Dialog open={open} onOpenChange={setOpen}>
  <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
    <button
      onClick={() => setOpen(false)}
      className="absolute top-4 right-4 text-muted-foreground hover:text-red-500"
      aria-label={isAr ? "إغلاق" : "Close"}
    >
      <Close className="w-5 h-5" />
    </button>

    {current && (
      <div className="space-y-5">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">{current._name}</DialogTitle>
        </DialogHeader>

        {/* === نص يلتف حول الصورة على الشاشات الكبيرة === */}
        <div dir={isAr ? "rtl" : "ltr"} className="text-[15px] leading-relaxed">
          {/* الصورة تطفو يمين/يسار حسب اللغة */}
          <img
            src={current.image ? `/${current.image}` : FALLBACK_AVATAR}
            alt={current._name}
            className={`w-40 sm:w-48 md:w-56 rounded-2xl ring-4 ring-blue-100 mb-4 
              ${isAr ? "float-right ml-6" : "float-left mr-6"}`}
            /* shape-outside يعمل فقط مع float */
            style={{
              shapeOutside: "inset(0 round 1rem)", // يمكن استبدالها بـ circle() أو ellipse()
              shapeMargin: "12px",
              objectFit: "cover",
              aspectRatio: "1 / 1",
            }}
          />

          {/* رتبة/منصب */}
          {current._title && (
            <p className="text-blue-700 font-semibold mb-2">{current._title}</p>
          )}

          {/* روابط السوشيال الصغيرة قرب الصورة */}
          <div className={`mb-3 flex gap-3 text-blue-600 ${isAr ? "justify-start" : "justify-start"}`}>
            <SocialRow member={current} size="sm" />
          </div>

          {/* السيرة — ستلتف حول الصورة تلقائياً */}
          <p className="whitespace-pre-wrap text-justify">
            {current._bio}
          </p>

          {/* مسح الـfloat أسفل النص حتى لا يؤثر على العناصر اللاحقة */}
          <div className="clear-both" />
        </div>
      </div>
    )}
  </DialogContent>
</Dialog>

    </div>
  );
}

/* ---------- components ---------- */
function MemberCard({ m, isAr, onOpen }) {
  const short = m._bio?.length > 160 ? `${m._bio.slice(0, 160)}…` : m._bio || '';
  return (
    <motion.div variants={fade} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.25 }}>
      <Card className="group hover:shadow-xl transition-shadow duration-300 border border-slate-200">
        <CardContent className="p-6">
          <div className="flex items-center gap-4">
            <img
              src={m.image ? `/${m.image}` : FALLBACK_AVATAR}
              alt={m._name}
              className="w-20 h-20 rounded-xl object-cover ring-4 ring-blue-100 group-hover:ring-blue-200 transition"
            />
            <div className="min-w-0">
              <h3 className="text-lg font-bold leading-tight truncate">{m._name}</h3>
              <p className="text-blue-700 font-medium">{m._title}</p>
            </div>
          </div>

          <p className={`text-sm text-muted-foreground leading-relaxed mt-4 ${isAr ? 'text-right' : ''}`}>
            {short}
          </p>

          <div className="mt-5 flex items-center justify-between">
            <div className="flex gap-3 text-blue-600">
              <SocialRow member={m} />
            </div>
            <button
              onClick={onOpen}
              className="inline-flex items-center gap-2 text-slate-700 hover:text-slate-900 font-medium"
            >
              <Award className="w-4 h-4" />
              {isAr ? 'اقرأ المزيد' : 'Read more'}
            </button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

function SocialRow({ member, size = 'sm' }) {
  const S = size === 'md' ? 'w-5 h-5' : 'w-4 h-4';
  const icons = [
    { key: 'linkedin', Icon: Linkedin },
    { key: 'x',        Icon: Twitter  },
    { key: 'instagram',Icon: Instagram},
    { key: 'facebook', Icon: Facebook },
    { key: 'tiktok',   Icon: Tiktok   },
  ];
  return (
    <>
      {icons.map(({ key, Icon }) =>
        member[key] ? (
          <Link
            key={key}
            href={member[key]}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-blue-800"
          >
            <Icon className={S} />
          </Link>
        ) : null
      )}
    </>
  );
}

function EmptyState({ isAr }) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
      <Users className="w-10 h-10 mx-auto text-slate-400" />
      <p className="mt-3 text-slate-700 font-medium">
        {isAr ? 'لا يوجد أعضاء مطابقة للبحث/الفلتر.' : 'No members match your search/filter.'}
      </p>
      <p className="text-slate-500 text-sm mt-1">
        {isAr ? 'جرّب تعديل الكلمات أو إعادة ضبط الفلتر.' : 'Try different keywords or reset the filter.'}
      </p>
    </div>
  );
}
