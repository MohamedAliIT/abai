// resources/js/Pages/Home.jsx
import React, { useState } from "react";
import { usePage, Link } from '@inertiajs/react';
import { motion } from 'framer-motion';
import {
  PlayCircle, Check, ArrowRight, Sparkles, Shield, X,
  Target, GraduationCap, Cpu, GitBranch, Globe2, Award, BookOpen, Users2,
} from 'lucide-react';
import Navbar from '@/Layouts/Navbar';
import Footer from '@/Layouts/Footer';
import GoogleMapEmbed from '@/Layouts/GoogleMap';
import { Card, CardContent } from '@/components/ui/card';

/* Animations */
const fadeUp = { hidden: { opacity: 0, y: 28 }, visible: { opacity: 1, y: 0, transition: { duration: 0.45 } } };
const once = { viewport: { once: true, amount: 0.25 } };

/* Helpers */
const arr = (x) => (Array.isArray(x) ? x : []);

export default function Home() {
  const [policiesOpen, setPoliciesOpen] = useState(false);
  const { locale, faqs = [], posts = [], events = [] } = usePage().props;
  const isArabic = locale === 'ar';
  const T = (en, ar) => (isArabic ? ar : en);

  const [openFaq, setOpenFaq] = useState(null);
  const [videoOpen, setVideoOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900 selection:bg-[#0A3A78]/20">
      <Navbar />

      {/* HERO */}
      <HeroSection isArabic={isArabic} T={T} onOpenVideo={() => setVideoOpen(true)} />

      <main dir={isArabic ? 'rtl' : 'ltr'} className="flex-grow bg-white">
        <ValueRibbon isArabic={isArabic} T={T} />
        <ImpactStats isArabic={isArabic} T={T} />
        <PillarsSection isArabic={isArabic} T={T} />
        <ProgramsOverview isArabic={isArabic} T={T} />
        <CaseShowcase isArabic={isArabic} T={T} />
        <EthicsSafety isArabic={isArabic} T={T} />

        {/* مخفية مؤقتًا كما طلبت
        <Testimonials ... />
        <NewsAndEvents ... />
        <MembershipPlans ... />
        <Newsletter ... />
        */}

        <CTASection isArabic={isArabic} T={T} />
        <FAQSection
          isArabic={isArabic}
          T={T}
          faqs={faqs}
          openFaq={openFaq}
          setOpenFaq={setOpenFaq}
        />
        <GoogleMapEmbed />
      </main>

      <Footer />

      {/* Video Modal */}
      {videoOpen && (
        <div className="fixed inset-0 z-[100] bg-black/70 flex items-center justify-center p-4">
          <div className="relative w-full max-w-4xl aspect-video bg-black rounded-2xl overflow-hidden shadow-2xl">
            <button
              aria-label="Close"
              onClick={() => setVideoOpen(false)}
              className="absolute top-3 right-3 z-10 inline-flex items-center justify-center w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white"
            >
              <X className="w-5 h-5" />
            </button>
<iframe
  className="w-full h-full"
  src="https://www.youtube.com/embed/spVgkw8Y9wM?si=1nNqzwdBAolBbpgi"
  title="Intro"
  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
  allowFullScreen
/>

          </div>
        </div>
      )}
    </div>
  );
}

/* ================= HERO ================= */
function HeroSection({ isArabic, T, onOpenVideo }) {
  // ألوان الشعار: كحلي رئيسي + ملكي فاتح
  const navy = '#0B2E5F';
  const royal = '#0A3A78';

  const title = T(
    'We Lead Responsible Innovation where AI meets Blockchain',
    'نقود الابتكار المسؤول حيث يلتقي الذكاء الاصطناعي بالبلوك تشين'
  );
  const subtitle = T(
    'Join a community advancing research, education, and real-world adoption for a smarter future.',
    'انضم إلى مجتمعٍ يطوّر البحث والتعليم والتطبيقات العملية لبناء مستقبلٍ أذكى.'
  );

  return (
    <section className="relative isolate overflow-hidden text-white">
      {/* خلفية متدرجة بألوان الشعار + نمط منقط */}
      <div
        className="absolute inset-0 -z-10"
        style={{
          background: `linear-gradient(180deg, ${navy} 0%, ${royal} 100%)`,
        }}
      />
      <div
        className="absolute inset-0 -z-10 opacity-30 pointer-events-none"
        style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,0.4) 1px, transparent 1px)', backgroundSize: '20px 20px' }}
      />
      {/* هالات ناعمة */}
      <div className="absolute -top-24 -left-24 h-80 w-80 rounded-full bg-white/10 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-white/10 blur-3xl pointer-events-none" />

      <div className="relative z-10 pointer-events-auto max-w-7xl mx-auto px-6 lg:px-8 py-24 lg:py-32 flex flex-col-reverse lg:flex-row items-center gap-14">
        <motion.div {...once} variants={fadeUp} initial="hidden" whileInView="visible" className="w-full lg:w-1/2 space-y-6">
          {/* شارة صغيرة */}
          <span className="inline-flex items-center gap-2 rounded-full px-4 py-1 text-sm font-medium tracking-wide"
                style={{ backgroundColor: 'rgba(255,255,255,0.10)' }}>
            <Sparkles className="w-4 h-4" />
            AI • Blockchain • Community
          </span>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight">{title}</h1>
          <p className="text-lg/relaxed text-white/90">{subtitle}</p>

          {/* الأزرار تعمل وتنتبه للـ RTL */}
          <div className={`flex flex-wrap items-center gap-4 ${isArabic ? 'justify-end' : ''}`}>
            <Link
              href="/join-us"
              className="inline-flex items-center justify-center px-6 py-3 rounded-full font-semibold shadow transition"
              style={{ backgroundColor: '#ffffff', color: navy }}
            >
              {T('Become a Member', 'انضم إلينا')}
            </Link>

            <button
              type="button"
              onClick={onOpenVideo}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full border text-white hover:bg-white/10 focus:outline-none focus:ring-2"
              style={{ borderColor: 'rgba(255,255,255,0.35)' }}
            >
              <PlayCircle className="w-5 h-5" />
              {T('Watch Intro', 'شاهد المقدمة')}
            </button>
          </div>

          {/* إحصائيات مختصرة */}
          <div className="mt-6 grid grid-cols-3 max-w-md text-center">
            <Stat n="80+" label={T('Events', 'فعالية')} />
            <Stat n="1200+" label={T('Members', 'عضو')} />
            <Stat n="50+" label={T('Partners', 'شريك')} />
          </div>
        </motion.div>

        <motion.div {...once} variants={fadeUp} initial="hidden" whileInView="visible" className="w-full lg:w-1/2">
          <img src="/images/hero.png" alt="Community" className="w-full max-w-lg mx-auto rounded-3xl shadow-[0_20px_60px_rgba(0,0,0,0.45)]" />
        </motion.div>
      </div>
    </section>
  );
}
function Stat({ n, label }) {
  return (
    <div className="px-3 py-2">
      <div className="text-2xl font-extrabold">{n}</div>
      <div className="text-white/80 text-sm">{label}</div>
    </div>
  );
}

/* ================= VALUE RIBBON ================= */
function ValueRibbon({ isArabic, T }) {
  const items = [
    { icon: <Target className="w-4 h-4" />, text: T('Clear mission & measurable impact', 'رسالة واضحة وتأثير قابل للقياس') },
    { icon: <GraduationCap className="w-4 h-4" />, text: T('Programs for students & professionals', 'برامج للطلاب والمهنيين') },
    { icon: <Cpu className="w-4 h-4" />, text: T('Hands-on labs & tooling', 'معامل عملية وأدوات جاهزة') },
    { icon: <GitBranch className="w-4 h-4" />, text: T('Open-source collaboration', 'تعاون مفتوح المصدر') },
  ];
  return (
    <section className="bg-white border-y" style={{ borderColor: '#E6EEF8' }}>
      <div className="max-w-7xl mx-auto px-6 py-6 grid md:grid-cols-4 gap-4">
        {items.map((it, i) => (
          <div key={i} className="flex items-center gap-3 text-slate-700">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-full"
                  style={{ backgroundColor: '#F2F6FB', color: '#0A3A78' }}>
              {it.icon}
            </span>
            <span className="text-sm">{it.text}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ================= IMPACT STATS ================= */
function ImpactStats({ isArabic, T }) {
  const rows = [
    { n: '95%', d: T('member satisfaction', 'رضا الأعضاء') },
    { n: '40+', d: T('published guides', 'أدلة منشورة') },
    { n: '15', d: T('active research tracks', 'مسارات بحثية نشطة') },
    { n: '7', d: T('university partners', 'جامعات شريكة') },
  ];
  return (
    <section className="text-white" style={{ backgroundColor: '#0B2E5F' }}>
      <div className="max-w-7xl mx-auto px-6 py-10 grid grid-cols-2 md:grid-cols-4 gap-6">
        {rows.map((r, i) => (
          <div key={i} className="text-center">
            <div className="text-3xl font-extrabold">{r.n}</div>
            <div className="text-white/80 text-sm">{r.d}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ================= PILLARS ================= */
function PillarsSection({ isArabic, T }) {
  const pillars = [
    { title: T('Education', 'التعليم'), text: T('Structured learning journeys from foundations to advanced practice.', 'رحلات تعلم منظمة من الأساسيات إلى الاحتراف.'), icon: <BookOpen className="w-5 h-5" /> },
    { title: T('Community', 'المجتمع'), text: T('Events, mentorship and peer support across disciplines.', 'فعاليات وإرشاد ودعم بين الأقران عبر التخصصات.'), icon: <Users2 className="w-5 h-5" /> },
    { title: T('Research & Policy', 'البحث والسياسات'), text: T('Bridging academia, industry and regulators with practical insights.', 'جسر بين الأكاديميا والصناعة والجهات التنظيمية برؤى عملية.'), icon: <Globe2 className="w-5 h-5" /> },
    { title: T('Recognition', 'الاعتراف'), text: T('Badges and awards for meaningful contributions.', 'شارات وجوائز للمساهمات المؤثرة.'), icon: <Award className="w-5 h-5" /> },
  ];
  return (
    <motion.section {...once} variants={fadeUp} initial="hidden" whileInView="visible" className="py-16 max-w-7xl mx-auto px-6">
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {pillars.map((p, i) => (
          <Card key={i} className="hover:shadow-xl transition border" style={{ borderColor: '#E6EEF8' }}>
            <CardContent className="p-6 space-y-2">
              <div className="inline-flex items-center gap-2" style={{ color: '#0A3A78' }}>
                {p.icon}<span className="font-semibold">{p.title}</span>
              </div>
              <p className="text-slate-600">{p.text}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </motion.section>
  );
}

/* ================= PROGRAMS ================= */
function ProgramsOverview({ isArabic, T }) {
  const tiles = [
    {
      title: T('Foundation Track', 'مسار الأساسيات'),
      text: T('AI literacy, data ethics, and blockchain basics for newcomers.', 'ثقافة الذكاء الاصطناعي وأخلاقيات البيانات وأساسيات البلوك تشين للمبتدئين.'),
      href: '/programs#foundation',
    },
    {
      title: T('Builder Track', 'مسار المطوّرين'),
      text: T('Hands-on labs: model tuning, smart contracts, secure deployment.', 'معامل عملية: ضبط النماذج، العقود الذكية، النشر الآمن.'),
      href: '/programs#builder',
    },
    {
      title: T('Leader Track', 'مسار القادة'),
      text: T('Strategy, governance, and risk for executives and policy makers.', 'الاستراتيجية والحوكمة والمخاطر للمديرين وصنّاع القرار.'),
      href: '/programs#leader',
    },
  ];
  return (
    <motion.section {...once} variants={fadeUp} initial="hidden" whileInView="visible" className="py-20"
      style={{ backgroundColor: '#F6F9FE' }}>
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold">{T('Programs & Learning Paths', 'البرامج والمسارات التعليمية')}</h2>
          <p className="text-slate-600 max-w-3xl mx-auto">
            {T('Pick a path that matches your goals and evolve with our curated curriculum.',
               'اختر المسار الذي يناسب أهدافك وتقدّم معنا بمنهج منتقى بعناية.')}
          </p>
        </div>
        <div className="grid md:grid-cols-3 gap-8">
          {tiles.map((t, i) => (
            <Card key={i} className="group border hover:shadow-lg transition"
                  style={{ borderColor: '#E6EEF8' }}>
              <CardContent className="p-8 space-y-4">
                <h3 className="text-xl font-semibold">{t.title}</h3>
                <p className="text-slate-600">{t.text}</p>
                <Link href={t.href}
                      className="inline-flex items-center gap-1 font-medium"
                      style={{ color: '#0A3A78' }}>
                  {T('Explore Track', 'استكشف المسار')} <ArrowRight className="w-4 h-4" />
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </motion.section>
  );
}

/* ================= CASES ================= */
function CaseShowcase({ isArabic, T }) {
  const items = [
    {
      title: T('Verifiable Certificates', 'شهادات قابلة للتحقق'),
      text: T('Issue credentials on-chain to reduce fraud for HR and schools.',
              'إصدار شهادات على السلسلة للحد من التزوير في الموارد البشرية والتعليم.'),
      image: '/images/fea-2.png',
    },
    {
      title: T('Responsible AI in Healthcare', 'ذكاء اصطناعي مسؤول في الرعاية الصحية'),
      text: T('Bias audits and interpretable models to support safer decisions.',
              'تدقيق التحيز ونماذج قابلة للتفسير لدعم قرارات أكثر أمانًا.'),
      image: '/images/fea-3.jpg',
    },
  ];
  return (
    <motion.section {...once} variants={fadeUp} initial="hidden" whileInView="visible"
      className="py-20 max-w-7xl mx-auto px-6">
      <div className="grid lg:grid-cols-2 gap-10">
        {items.map((it, i) => (
          <Card key={i} className="overflow-hidden hover:shadow-2xl transition border"
                style={{ borderColor: '#E6EEF8' }}>
            <div className="grid md:grid-cols-2 gap-6 items-center p-6">
              <img src={it.image} alt={it.title} className="rounded-2xl shadow-md" />
              <div className="space-y-3">
                <h3 className="text-2xl font-bold">{it.title}</h3>
                <p className="text-slate-600">{it.text}</p>
                <Link href="/resources/library" className="inline-flex items-center gap-1 font-medium"
                      style={{ color: '#0A3A78' }}>
                  {T('Read more', 'اقرأ المزيد')} <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </motion.section>
  );
}

/* ================= ETHICS ================= */
function EthicsSafety({ isArabic, T }) {
    const [policiesOpen, setPoliciesOpen] = useState(false);

  const bullets = isArabic
    ? ['خصوصية-أولًا', 'تقييم المخاطر', 'تقليل التحيّز', 'المساءلة والشفافية']
    : ['Privacy-first', 'Risk assessment', 'Bias mitigation', 'Accountability & transparency'];
  return (
    <section className="text-white" style={{ backgroundColor: '#0A3A78' }}>
      <div className="max-w-7xl mx-auto px-6 py-16 grid lg:grid-cols-2 gap-10 items-center">
        <div>
          <h2 className="text-3xl md:text-4xl font-bold">{T('Ethics & Safety by Design', 'الأخلاقيات والأمان من التصميم')}</h2>
          <p className="text-white/90 mt-3">
            {T(
              'Our guidelines, checklists and red-team drills help members build trustworthy systems from day one.',
              'إرشاداتنا وقوائم التدقيق وتمارين الاختبار تساعد الأعضاء على بناء أنظمة موثوقة من اليوم الأول.'
            )}
          </p>
          <ul className="mt-6 space-y-2">
            {bullets.map((b, i) => (
              <li key={i} className="flex items-start gap-2">
                <Shield className="w-5 h-5 text-emerald-300 mt-1" /><span>{b}</span>
              </li>
            ))}
          </ul>
<button
  type="button"
  onClick={() => setPoliciesOpen(true)}
  className="inline-flex items-center gap-2 mt-6 px-5 py-3 rounded-full bg-white font-semibold text-slate-900 shadow hover:bg-white/90"
>
  {T('View Policies', 'اطّلع على السياسات')}
</button>
{policiesOpen && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
    <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 text-center">
      <h2 className="text-lg font-semibold text-slate-900 mb-3">
        {T('Policies', 'السياسات')}
      </h2>

      <p className="text-sm text-slate-600 mb-6">
        {T(
          'Policies will be posted soon!',
          'سيتم نشر السياسات قريبًا!'
        )}
      </p>

      <button
        type="button"
        onClick={() => setPoliciesOpen(false)}
        className="inline-flex items-center justify-center px-4 py-2 rounded-full bg-slate-900 text-white text-sm font-medium hover:bg-slate-800"
      >
        {T('Close', 'إغلاق')}
      </button>
    </div>
  </div>
)}

        </div>
        <div className="rounded-3xl bg-white/10 p-6 backdrop-blur">
          <img src="/images/fea-4.png" alt="Safety" className="rounded-2xl shadow-xl w-full" />
        </div>
      </div>
    </section>
  );
}

/* ================= CTA ================= */
function CTASection({ isArabic, T }) {
  return (
    <motion.section {...once} variants={fadeUp} initial="hidden" whileInView="visible" className="mt-8 md:mt-16">
      <div
        className="max-w-7xl mx-auto px-6 py-16 md:py-20 rounded-3xl text-center shadow-2xl"
        style={{ background: 'linear-gradient(135deg,#0B2E5F 0%,#0A3A78 100%)', color: '#fff' }}
      >
        <h3 className="text-3xl md:text-4xl font-bold mb-3 tracking-tight">
          {T('Ready to Shape the Future?', 'هل أنت مستعد لصناعة المستقبل؟')}
        </h3>
        <p className="text-white/90 max-w-2xl mx-auto mb-8">
          {T('Join innovators, researchers and tech leaders in one community.',
             'انضم إلى المبتكرين والباحثين وقادة التقنية في مجتمع واحد.')}
        </p>
        <Link
          href="/join-us"
          className="inline-flex items-center justify-center px-6 py-3 rounded-full font-semibold shadow"
          style={{ backgroundColor: '#ffffff', color: '#0B2E5F' }}
        >
          {T('Become a Member', 'انضم الآن')}
        </Link>
      </div>
    </motion.section>
  );
}

/* ================= FAQ ================= */
function FAQSection({ isArabic, T, faqs, openFaq, setOpenFaq }) {
  const seed = [
    {
      q: T('Who can join the association?', 'من يمكنه الانضمام إلى الجمعية؟'),
      a: T('Students, professionals and institutions interested in AI & blockchain.',
           'الطلاب والمهنيون والجهات المهتمة بالذكاء الاصطناعي والبلوك تشين.'),
    },
    {
      q: T('Do I need prior experience?', 'هل أحتاج خبرة مسبقة؟'),
      a: T('No. Start with our Foundation Track and grow at your pace.',
           'لا. ابدأ بمسار الأساسيات وتقدّم بالسرعة التي تناسبك.'),
    },
  ];
  const data = arr(faqs).length ? faqs.map(f => ({ q: f.question[isArabic ? 'ar' : 'en'], a: f.answer[isArabic ? 'ar' : 'en'] })) : seed;

  return (
    <motion.section {...once} variants={fadeUp} initial="hidden" whileInView="visible" id="faq" className="py-24 max-w-7xl mx-auto px-6">
      <div className="text-center space-y-2 mb-12">
        <p className="text-sm font-semibold tracking-wider uppercase" style={{ color: '#0A3A78' }}>
          {T('Help Center', 'مركز المساعدة')}
        </p>
        <h2 className="text-3xl md:text-4xl font-bold">{T('Frequently Asked Questions', 'الأسئلة الشائعة')}</h2>
      </div>

      <div className="mx-auto max-w-3xl space-y-4">
        {data.map((f, idx) => (
          <Card key={idx} className="transition-colors border" style={{ borderColor: '#E6EEF8' }}>
            <button
              onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
              className="w-full flex items-center justify-between p-6 text-left"
            >
              <span className="font-medium">{f.q}</span>
              <span className="text-slate-500 text-2xl leading-none">{openFaq === idx ? '−' : '+'}</span>
            </button>
            {openFaq === idx && (
              <CardContent className="pt-0 pb-6 px-6">
                <p className="text-slate-600 whitespace-pre-wrap">{f.a}</p>
              </CardContent>
            )}
          </Card>
        ))}
      </div>
    </motion.section>
  );
}
