import React, { useMemo, useState } from 'react';
import { usePage, Link } from '@inertiajs/react';
import { motion } from 'framer-motion';
import { Calendar, MapPin, ExternalLink, Video } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import Navbar from '@/Layouts/Navbar';
import Footer from '@/Layouts/Footer';

/* animations */
const fadeUp = { hidden: { opacity: 0, y: 32 }, visible: { opacity: 1, y: 0 } };
const container = { visible: { transition: { staggerChildren: 0.06 } } };
const once = { viewport: { once: true, amount: 0.2 } };

/* brand */
const BRAND = { royal: '#1f49a8', indigo: '#4f46e5' };

/* helpers */
const norm = (v) => String(v ?? '').trim().toLowerCase();

/** canonical mode: 'online'|'onsite'|'mixed'|''  */
const canonicalMode = (e) => {
  const m = norm(e.mode)
    .replace('on-site', 'onsite')
    .replace('hybrid', 'mixed');
  if (m === 'online' || m === 'onsite' || m === 'mixed') return m;

  // استنتاج فقط لو mode غير موجود
  const hasJoin = !!e.join_url;
  const hasPlace = !!(e.venue || e.city);
  if (hasJoin && hasPlace) return 'mixed';
  if (hasJoin) return 'online';
  if (hasPlace) return 'onsite';
  return '';
};

const joinLabel = (platform, isAr) => {
  const p = norm(platform);
  if (p === 'zoom') return isAr ? 'انضم عبر Zoom' : 'Join on Zoom';
  if (p === 'teams' || p === 'microsoft teams') return isAr ? 'انضم عبر Teams' : 'Join on Microsoft Teams';
  if (p === 'meet' || p === 'google meet') return isAr ? 'انضم عبر Meet' : 'Join on Google Meet';
  if (p === 'webex') return isAr ? 'انضم عبر Webex' : 'Join on Webex';
  return isAr ? 'انضم إلى الجلسة' : 'Join Session';
};

export default function Events() {
  const { events = [], locale = 'en' } = usePage().props;
  const isAr = locale === 'ar';
  const T = (en, ar) => (isAr ? ar : en);

  const [filter, setFilter] = useState('all'); // all | online | onsite | mixed

  // طبّع القائمة مرّة واحدة
  const canonList = useMemo(
    () => events.map((e) => ({ ...e, __mode: canonicalMode(e) })),
    [events]
  );

  // العدّادات
  const counts = useMemo(() => {
    const c = { all: canonList.length, online: 0, onsite: 0, mixed: 0 };
    for (const e of canonList) {
      if (e.__mode === 'online') c.online++;
      else if (e.__mode === 'onsite') c.onsite++;
      else if (e.__mode === 'mixed') c.mixed++;
    }
    return c;
  }, [canonList]);

  // الفلترة
  const list = useMemo(() => {
    if (filter === 'all') return canonList;
    return canonList.filter((e) => e.__mode === filter);
  }, [canonList, filter]);

  const fmt = (d) => {
    if (!d) return '—';
    const date = new Date(d);
    if (Number.isNaN(date.getTime())) return '—';
    return new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(date);
  };

  return (
    <div className="flex flex-col min-h-screen bg-white text-foreground selection:bg-blue-400/20">
      <Navbar />

      {/* HERO */}
      <header className="relative isolate pt-32 pb-16">
        <div className="absolute inset-0 -z-10">
          <div
            className="absolute inset-0"
            style={{
              background: `radial-gradient(1000px 500px at 10% -10%, ${BRAND.royal}15, transparent 60%),
                           radial-gradient(900px 500px at 100% 0%, ${BRAND.indigo}14, transparent 60%),
                           linear-gradient(180deg, #f8fafc, #eef2ff)`,
            }}
          />
          <div
            className="absolute inset-0 opacity-35"
            style={{ backgroundImage: 'radial-gradient(rgba(99,102,241,0.25) 1px, transparent 1px)', backgroundSize: '22px 22px' }}
          />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center">
          <motion.h1 {...once} variants={fadeUp} initial="hidden" whileInView="visible" className="text-4xl md:text-5xl font-black tracking-tight" style={{ color: BRAND.royal }}>
            {T('Events & Meet-ups', 'فعالياتنا')}
          </motion.h1>
          <motion.p {...once} variants={fadeUp} initial="hidden" whileInView="visible" className="mt-3 text-slate-600 max-w-2xl mx-auto">
            {T('Workshops, webinars and community gatherings across the region and online.', 'ورش عمل، ندوات مباشرة، ولقاءات مجتمع في المنطقة وعبر الإنترنت.')}
          </motion.p>

          {/* FILTER PILLS */}
          <motion.div
            {...once}
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            className="mt-8 inline-flex items-center gap-2 rounded-full border bg-white/80 backdrop-blur px-1 py-1 shadow-sm"
            style={{ borderColor: '#E6EEF8' }}
            dir={isAr ? 'rtl' : 'ltr'}
          >
            {[
              { key: 'all', label: T('All', 'الكل'), n: counts.all },
              { key: 'online', label: T('Online', 'عن بُعد'), n: counts.online },
              { key: 'onsite', label: T('On-site', 'حضوري'), n: counts.onsite },
              { key: 'mixed', label: T('Hybrid', 'هجين'), n: counts.mixed },
            ].map((b) => {
              const active = filter === b.key;
              return (
                <button
                  key={b.key}
                  onClick={() => setFilter(b.key)}
                  className={`px-4 py-1.5 rounded-full text-sm font-medium transition flex items-center gap-2 ${active ? 'text-white shadow' : 'text-slate-700 hover:text-slate-900'}`}
                  style={{ background: active ? `linear-gradient(90deg, ${BRAND.royal}, ${BRAND.indigo})` : 'transparent' }}
                >
                  <span>{b.label}</span>
                  <span className={`inline-flex items-center justify-center rounded-full text-[11px] px-1.5 min-w-[18px] ${active ? 'bg-white/25 text-white' : 'bg-slate-100 text-slate-600'}`}>{b.n}</span>
                </button>
              );
            })}
          </motion.div>
        </div>
      </header>
<br></br>
      {/* GRID */}
      <main className="flex-grow px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full" dir={isAr ? 'rtl' : 'ltr'}>
        {list.length ? (
          <motion.section {...once} variants={container} initial="hidden" whileInView="visible" className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {list.map((ev) => (
              <motion.div key={ev.id} variants={fadeUp}>
                <EventCard ev={ev} isAr={isAr} fmt={fmt} />
              </motion.div>
            ))}
          </motion.section>
        ) : (
          <motion.div {...once} variants={fadeUp} initial="hidden" whileInView="visible" className="py-24 text-center">
            <div className="inline-flex flex-col items-center gap-3 rounded-3xl bg-white/70 backdrop-blur px-8 py-10 border" style={{ borderColor: '#E6EEF8' }}>
              <Calendar className="w-8 h-8" style={{ color: BRAND.indigo }} />
              <p className="text-slate-600">{isAr ? 'لا توجد فعاليات حالياً.' : 'No upcoming events right now.'}</p>
              <Link
                href="/"
                className="mt-2 inline-flex items-center justify-center rounded-full px-5 py-2 text-sm font-medium text-white"
                style={{ background: `linear-gradient(90deg, ${BRAND.royal}, ${BRAND.indigo})` }}
              >
                {isAr ? 'عودة للرئيسية' : 'Back to Home'}
              </Link>
            </div>
          </motion.div>
        )}

        {/* CTA */}
        <motion.div {...once} variants={fadeUp} initial="hidden" whileInView="visible" className="mt-20 mb-16 text-center">
          <Link
            href={route?.('front.events', locale) || '/events'}
            className="inline-block rounded-full px-6 py-3 text-sm font-semibold text-white shadow"
            style={{ background: `linear-gradient(90deg, ${BRAND.royal}, ${BRAND.indigo})` }}
          >
            {isAr ? 'عرض التقويم كاملًا' : 'View Full Calendar'}
          </Link>
        </motion.div>
      </main>

      <Footer />
    </div>
  );
}

function EventCard({ ev, isAr, fmt }) {
  const mode = ev.__mode;
  const hasImg = !!ev.image;
  const name = ev.name || ev.title?.en || ev.title?.ar || '—';
  const start = ev.start || ev.date_time || null;
  const ModeIcon = mode === 'online' ? Video : MapPin;

  return (
    <Card className="overflow-hidden flex flex-col hover:shadow-xl transition-shadow duration-300 bg-white/80 backdrop-blur border" style={{ borderColor: '#E6EEF8' }}>
      {hasImg ? (
        <img src={ev.image} alt={name} className="h-52 w-full object-cover" />
      ) : (
        <div
          className="h-52 w-full"
          style={{
            background: `linear-gradient(135deg, rgba(31,73,168,0.18), rgba(79,70,229,0.22)),
                         radial-gradient(circle at 20% 20%, rgba(56,189,248,0.25), transparent 40%),
                         radial-gradient(circle at 80% 0%, rgba(79,70,229,0.22), transparent 35%)`,
          }}
        />
      )}

      <CardContent className="p-6 flex flex-col gap-3 flex-1">
        <h2 className="text-lg font-semibold text-slate-900 line-clamp-2">{name}</h2>

        {start && (
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <Calendar size={16} />
            <time>{fmt(start)}</time>
          </div>
        )}

        {(ev.city || ev.venue || mode) && (
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <ModeIcon size={16} />
            <span>
              {mode === 'online'
                ? isAr ? 'عن بُعد' : 'Online'
                : mode === 'mixed'
                ? `${isAr ? 'هجين' : 'Hybrid'}${ev.city ? ` • ${ev.city}` : ''}${ev.venue ? ` – ${ev.venue}` : ''}`
                : `${isAr ? 'حضوري' : 'On-site'}${ev.city ? ` • ${ev.city}` : ''}${ev.venue ? ` – ${ev.venue}` : ''}`}
            </span>
          </div>
        )}

        <div className="flex flex-wrap gap-2 pt-1">
          {mode && (
            <span className="inline-block rounded-md bg-indigo-50 text-indigo-700 text-[11px] font-medium px-2 py-0.5">
              {mode === 'online' ? (isAr ? 'عن بُعد' : 'Online') : mode === 'onsite' ? (isAr ? 'حضوري' : 'On-site') : (isAr ? 'هجين' : 'Hybrid')}
            </span>
          )}
          {ev.city && <span className="inline-block rounded-md bg-slate-100 text-slate-700 text-[11px] font-medium px-2 py-0.5">{ev.city}</span>}
        </div>

        {ev.url && (
          <a
            href={ev.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 self-start rounded-lg bg-slate-900/90 px-4 py-2 text-sm font-medium text-white shadow hover:bg-slate-900 transition"
          >
            {isAr ? 'التفاصيل' : 'Details'} <ExternalLink size={16} />
          </a>
        )}

        {(mode === 'online' || mode === 'mixed') && ev.join_url && (
          <a
            href={ev.join_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 self-start rounded-full px-4 py-2 text-sm font-medium text-white shadow hover:opacity-95 transition mt-1"
            style={{ background: 'linear-gradient(90deg, #1f49a8, #4f46e5)' }}
          >
            {joinLabel(ev.platform, isAr)}
          </a>
        )}
      </CardContent>
    </Card>
  );
}
