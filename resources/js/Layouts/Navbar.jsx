// resources/js/Layouts/Navbar.jsx
import React, { useEffect, useMemo, useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetTrigger, SheetContent } from '@/components/ui/sheet';
import clsx from 'clsx';

// ألوان مستخرجة من الشعار: #002060, #002858, #001850
const BRAND_PRIMARY   = '#002060'; // Royal Navy
const BRAND_ACCENT    = '#002858'; // Deep Navy
const BRAND_DARK      = '#001850'; // Darkest
const BRAND_TEXT_DARK = '#0f172a';

// helper لتنظيف المسار من /public و /en /ar
const stripLocaleAndPublic = (p) => {
  let out = p || '/';

  // احذف /public من البداية إن وجد
  out = out.replace(/^\/public(?=\/|$)/, '');

  // احذف /en أو /ar من البداية
  out = out.replace(/^\/(en|ar)(?=\/|$)/, '');

  if (!out) return '/';
  return out;
};

export default function Navbar() {
  const { locale } = usePage().props;
  const isAr = locale === 'ar';

  // نأخذ الـ pathname والـ hash من window لو متوفر (تجنّب مشاكل SSR)
  const pathname = typeof window !== 'undefined' ? window.location.pathname : '/';
  const hash     = typeof window !== 'undefined' ? window.location.hash : '';

  // المسار الحالي بعد إزالة /public و /en|ar
  const basePath = stripLocaleAndPublic(pathname);
  const onHome   = basePath === '/';

  /* ── labels ── */
  const t = {
    about:     { en: 'About',         ar: 'من نحن' },
    board:     { en: 'Board members', ar: 'أعضاء المجلس' },
    programs:  { en: 'Programs',      ar: 'البرامج' },
    resources: { en: 'Resources',     ar: 'المراجع' },
    events:    { en: 'Events',        ar: 'الفعاليات' },
    faq:       { en: 'FAQ',           ar: 'الأسئلة الشائعة' },
    join:      { en: 'Join Us',       ar: 'انضم إلينا' },
  };

  // FAQ: لو في الهوم خليها #faq فقط، otherwise روح للهوم مع الهاش
  const faqHref = onHome ? '#faq' : `${route('front.home', locale)}#faq`;

  const links = useMemo(
    () => [
      { label: t.about[locale],     to: route('front.about',         locale) },
      { label: t.board[locale],     to: route('front.board.members', locale) },
      { label: t.programs[locale],  to: route('front.programs',      locale) },
      { label: t.resources[locale], to: route('front.resources',     locale) },
      { label: t.events[locale],    to: route('front.events',        locale) },
      { label: t.faq[locale],       to: faqHref, isFaq: true },
    ],
    [locale, faqHref]
  );

  /* ── scroll shadow ── */
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 6);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  /* ── mobile sheet lock ── */
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.body.style.overflow = open ? 'hidden' : '';
  }, [open]);

  /* ── active link helper ── */
  const isActive = (href) => {
    try {
      // لو الرابط مجرد هاش (#faq) نعتبره فعّال فقط في الهوم
      if (href && href.startsWith('#')) {
        return onHome;
      }

      const origin =
        typeof window !== 'undefined' ? window.location.origin : 'https://example.com';

      const a = new URL(href, origin);
      const cleanTarget = stripLocaleAndPublic(a.pathname);
      const current     = basePath;

      // نعتبره فعالًا لو نفس الصفحة (لا نهتم بالهاش)
      return cleanTarget === current;
    } catch {
      return false;
    }
  };

  // تمرير ناعم لـ FAQ عند كوننا في الهوم
  const handleFaqClick = (event) => {
    if (!onHome || typeof window === 'undefined' || typeof document === 'undefined') {
      return; // خلي Inertia يتصرف لو مو في الهوم
    }

    event.preventDefault();

    const el = document.getElementById('faq');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    if (window.location.hash !== '#faq') {
      window.history.replaceState(null, '', '#faq');
    }
  };

  const LangSwitcher = () => {
    const currentPath = basePath; // نظيف بدون /public وبدون /en|ar

    const withLang = (lng) => {
      // نبني: /en + currentPath + hash
      const pathPart = currentPath === '/' ? '' : currentPath;
      const hashPart = hash || '';
      return `/${lng}${pathPart}${hashPart}`;
    };

    return (
      <div
        className="flex items-center rounded-full px-1 py-0.5 text-xs font-semibold border"
        style={{ borderColor: `${BRAND_PRIMARY}22` }}
      >
        <Link
          href={withLang('en')}
          className={clsx(
            'px-2.5 py-1 rounded-full transition',
            locale === 'en' ? 'text-white' : 'hover:opacity-90'
          )}
          style={
            locale === 'en'
              ? { backgroundColor: BRAND_PRIMARY }
              : { color: BRAND_PRIMARY }
          }
        >
          EN
        </Link>
        <Link
          href={withLang('ar')}
          className={clsx(
            'px-2.5 py-1 rounded-full transition',
            locale === 'ar' ? 'text-white' : 'hover:opacity-90'
          )}
          style={
            locale === 'ar'
              ? { backgroundColor: BRAND_PRIMARY }
              : { color: BRAND_PRIMARY }
          }
        >
          AR
        </Link>
      </div>
    );
  };

  const NavLinks = ({ vertical = false, onClick }) => (
    <ul
      dir={isAr ? 'rtl' : 'ltr'}
      className={clsx('flex', vertical ? 'flex-col gap-5' : 'items-center gap-6')}
    >
      {links.map((l) => (
        <li key={l.label} className="relative group">
          <Link
            href={l.to}
            onClick={(e) => {
              if (l.isFaq) {
                handleFaqClick(e);
              }
              onClick && onClick();
            }}
            className={clsx(
              'text-sm font-medium whitespace-nowrap transition-colors',
              isActive(l.to) ? 'text-slate-900' : 'hover:text-slate-900'
            )}
            style={{
              color: isActive(l.to) ? BRAND_TEXT_DARK : `${BRAND_TEXT_DARK}B3`,
            }}
          >
            {l.label}
          </Link>
          {/* underline indicator بلون الشعار */}
          <span
            className="absolute -bottom-1 left-0 h-0.5 rounded-full transition-all"
            style={{
              background: `linear-gradient(90deg, ${BRAND_PRIMARY}, ${BRAND_ACCENT})`,
              width: isActive(l.to) ? '100%' : '0%',
            }}
          />
        </li>
      ))}

      <li>
        <Button
          asChild
          size="sm"
          className="rounded-full shadow-sm"
          style={{ backgroundColor: BRAND_PRIMARY }}
        >
          <Link href={route('front.join.form', locale)} className="hover:opacity-95">
            {t.join[locale]}
          </Link>
        </Button>
      </li>

      <li className={vertical ? '' : 'pl-1'}>
        <LangSwitcher />
      </li>
    </ul>
  );

  return (
    <header
      className={clsx(
        'fixed inset-x-0 top-0 z-50',
        'backdrop-blur supports-[backdrop-filter]:bg-white/75',
        scrolled ? 'shadow-[0_6px_18px_rgba(0,0,0,0.08)]' : 'shadow-none'
      )}
      role="navigation"
      aria-label="Main"
      style={{
        // شريط علوي رفيع بلون الشعار
        borderTop: `2px solid ${BRAND_PRIMARY}`,
      }}
    >
      {/* hairline سفلي بتدرّج من ألوان الشعار */}
      <div
        className="h-[1.5px] w-full"
        style={{
          background: `linear-gradient(90deg, ${BRAND_PRIMARY}, ${BRAND_ACCENT}, ${BRAND_DARK})`,
          opacity: 0.25,
        }}
      />

      <div className="max-w-7xl mx-auto h-16 px-4 sm:px-6 flex items-center justify-between">
        {/* logo بالحجم الأصلي */}
        <Link
          href={route('front.home', locale)}
          className="shrink-0 focus:outline-none focus:ring-2 rounded"
          style={{ boxShadow: '0 0 0 0 rgba(0,0,0,0)' }}
        >
          <img src="/images/logo.png" alt="ABAI" className="h-16" />
        </Link>

        {/* desktop */}
        <nav className="hidden md:block">
          <NavLinks />
        </nav>

        {/* mobile */}
        <div className="md:hidden">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Toggle menu"
                className="hover:bg-transparent"
                style={{ color: BRAND_PRIMARY }}
              >
                {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </Button>
            </SheetTrigger>

            <SheetContent
              side={isAr ? 'right' : 'left'}
              className="pt-16 w-[90vw] max-w-xs overflow-y-auto border-0"
              style={{
                background: `linear-gradient(180deg, ${BRAND_PRIMARY}0D, #ffffff 20%)`,
              }}
            >
              <div className="mb-6 px-1">
                <LangSwitcher />
              </div>

              <NavLinks vertical onClick={() => setOpen(false)} />

              <div className="mt-8 text-xs px-1" style={{ color: `${BRAND_TEXT_DARK}99` }}>
                © {new Date().getFullYear()} ABAI
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
