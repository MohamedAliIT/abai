// resources/js/Pages/About.jsx
import React, { useState } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import Navbar from '@/Layouts/Navbar';
import Footer from '@/Layouts/Footer';
import { motion } from 'framer-motion';
import { ChevronDown, Target, Users, Award, Briefcase, GraduationCap, Shield, Heart, Handshake } from 'lucide-react';

/* ========================= Helpers ========================= */
const arr = (x) => (Array.isArray(x) ? x : []);

const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
};
const staggerContainer = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.12 } },
};
const scaleIn = {
  hidden: { scale: 0.98, opacity: 0 },
  visible: { scale: 1, opacity: 1, transition: { duration: 0.35 } },
};

// Brand palette from logo
const BRAND_NAVY = '#0B2E5F';
const BRAND_ROYAL = '#0A3A78';

/* ========================= Page ========================= */
export default function About() {
  // Inertia props (DB-driven content arrives here)
  const { props } = usePage();
  const aboutSections = props?.aboutSections ?? {};
  const locale = typeof props?.locale === 'string' ? props.locale : 'en';
  const isArabic = locale === 'ar';
  const T = (en, ar) => (isArabic ? ar : en);

  // Fallback editorial (used if DB is empty) — (static texts kept intact)
  const editorialSections = isArabic ? SECTIONS_AR : SECTIONS_EN;

  // Objectives: prefer DB if present (static fallback kept intact)
  const dbObjectives = arr(aboutSections?.objectives?.[0]?.content?.[locale]);
  const objectives = dbObjectives.length ? dbObjectives : (isArabic ? OBJECTIVES_AR : OBJECTIVES_EN);

  // Membership tiers: prefer DB features if present (static fallback kept intact)
  const membershipActive    = aboutSections?.membership_active?.[0];
  const membershipAssociate = aboutSections?.membership_associate?.[0];
  const membershipHonorary  = aboutSections?.membership_honorary?.[0];

  const membershipTiers = [
    {
      title: T('Active', 'فعّالة'),
      gradient: 'from-blue-600 via-blue-700 to-indigo-700',
      features: membershipActive?.content?.[locale] || (isArabic ? FEATURES_ACTIVE_AR : FEATURES_ACTIVE_EN),
    },
    {
      title: T('Associate', 'مُنتسبة'),
      gradient: 'from-violet-600 via-purple-700 to-fuchsia-700',
      features: membershipAssociate?.content?.[locale] || (isArabic ? FEATURES_ASSOC_AR : FEATURES_ASSOC_EN),
    },
    {
      title: T('Honorary', 'فخرية'),
      gradient: 'from-emerald-600 via-teal-700 to-cyan-700',
      features: membershipHonorary?.content?.[locale] || (isArabic ? FEATURES_HONOR_AR : FEATURES_HONOR_EN),
    },
  ];

  return (
    <>
      <Head title={T('About ABAI', 'عن الجمعية')} />
      <Navbar />

      {/* Hero Section (brand look) */}
      <section className="relative min-h-[70vh] flex items-center justify-center overflow-hidden">
        {/* Background gradient + subtle dots in brand colors */}
        <div className="absolute inset-0">
          <div className="absolute inset-0" style={{ background: `linear-gradient(180deg, ${BRAND_NAVY} 0%, ${BRAND_ROYAL} 100%)` }} />
          <div
            className="absolute inset-0 opacity-25"
            style={{
              backgroundImage: 'radial-gradient(rgba(255,255,255,0.5) 1px, transparent 1px)',
              backgroundSize: '22px 22px',
            }}
          />
        </div>

        {/* Content */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
          className="relative z-10 text-center px-6 max-w-5xl mx-auto"
        >
          <motion.h1
            variants={fadeInUp}
            className="text-5xl md:text-7xl font-black mb-6 text-white leading-tight"
          >
            {T('Who We Are', 'من نحن')}
          </motion.h1>

          <motion.p
            variants={fadeInUp}
            className="text-lg md:text-2xl text-white/90 mb-10 leading-relaxed max-w-3xl mx-auto"
          >
            {T(
              'Driving responsible innovation at the intersection of AI and blockchain for a better tomorrow.',
              'ندفع الابتكار المسؤول في تقاطع الذكاء الاصطناعي والبلوك تشين من أجل غدٍ أفضل.'
            )}
          </motion.p>

          <motion.div variants={scaleIn}>
            <Link
              href="/join-us"
              className="inline-flex items-center justify-center px-8 py-4 bg-white text-slate-900 rounded-full font-semibold text-lg shadow-xl hover:bg-white/90 transition-all"
            >
              {T('Join the Movement →', 'انضم إلى المسيرة ←')}
            </Link>
          </motion.div>
        </motion.div>

        {/* Scroll Indicator */}
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
        >
          <ChevronDown className="w-8 h-8 text-white/70" />
        </motion.div>
      </section>

      {/* Stats band (brand) */}
      <section className="text-white" style={{ backgroundColor: BRAND_NAVY }}>
        <div className="max-w-7xl mx-auto px-6 py-10 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          <StatBox n="80+" d={T('events delivered', 'فعالية مُقامة')} />
          <StatBox n="1200+" d={T('active members', 'عضو فعّال')} />
          <StatBox n="7" d={T('university partners', 'جامعات شريكة')} />
          <StatBox n="40+" d={T('published guides', 'أدلة منشورة')} />
        </div>
      </section>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-20 space-y-32">
        {/* Values (NEW non-static text) */}
        <motion.section initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-100px' }} variants={staggerContainer}>
          <motion.h2 variants={fadeInUp} className="text-3xl md:text-4xl font-bold text-center mb-10" style={{ color: BRAND_ROYAL }}>
            {T('Our Values', 'قيَمُنا')}
          </motion.h2>
          <div className="grid gap-6 md:grid-cols-3">
            <ValueCard icon={<Heart className="w-5 h-5" />} title={T('Ethics First','الأخلاقيات أولًا')} text={T('We design with safety, privacy and accountability in mind.','نُصمّم بمنهجية تركّز على الأمان والخصوصية والمساءلة.')} />
            <ValueCard icon={<Handshake className="w-5 h-5" />} title={T('Open Collaboration','تعاون مفتوح')} text={T('We learn, build and share across academia and industry.','نتعلّم ونبني ونتشارك بين الأكاديميا والصناعة.')} />
            <ValueCard icon={<Target className="w-5 h-5" />} title={T('Impact Driven','أثر ملموس')} text={T('We measure real outcomes: skills, jobs and useful deployments.','نقيس النتائج الحقيقية: مهارات، وظائف وتطبيقات مفيدة.')} />
          </div>
        </motion.section>

        {/* Editorial sections (cards) – static arrays preserved */}
        <motion.section
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
          variants={staggerContainer}
          className="space-y-12"
        >
          <motion.h2
            variants={fadeInUp}
            className="text-4xl md:text-5xl font-black text-center text-slate-900 dark:text-white mb-16"
          >
            {T('Comprehensive Overview', 'نظرة عامة شاملة')}
          </motion.h2>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {editorialSections.map((section, idx) => (
              <AboutEditorialCard key={idx} section={section} isArabic={isArabic} />
            ))}
          </div>
        </motion.section>

        {/* Our Objectives – static content preserved */}
        <motion.section
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
          variants={staggerContainer}
          className="space-y-12"
        >
          <motion.h2
            variants={fadeInUp}
            className="text-4xl md:text-5xl font-black text-center text-slate-900 dark:text-white mb-16"
          >
            {T('Our Objectives', 'أهدافنا')}
          </motion.h2>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {objectives.map((goal, idx) => (
              <motion.div
                key={idx}
                variants={fadeInUp}
                whileHover={{ y: -6 }}
                className="relative bg-white/90 dark:bg-slate-800/90 backdrop-blur-xl rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-slate-200 dark:border-slate-700"
              >
                <div className="absolute -top-4 -left-4 rtl:-right-4 rtl:left-auto w-12 h-12 rounded-xl flex items-center justify-center text-white font-black text-xl shadow-lg"
                     style={{ backgroundColor: BRAND_ROYAL }}>
                  {idx + 1}
                </div>
                <p className="text-slate-700 dark:text-slate-200 leading-relaxed pt-4">{goal}</p>
              </motion.div>
            ))}
          </div>
        </motion.section>

        {/* Timeline (NEW) */}
        <motion.section initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-100px' }} variants={staggerContainer}>
          <motion.h2 variants={fadeInUp} className="text-3xl md:text-4xl font-bold text-center mb-10" style={{ color: BRAND_ROYAL }}>
            {T('Milestones','محطات رئيسية')}
          </motion.h2>
          <div className="relative max-w-4xl mx-auto">
            <div className="absolute left-1/2 -translate-x-1/2 top-0 bottom-0 w-px bg-slate-200" />
            {[
              { y: '2024', t: T('Association founded (CDA license no. 185/2024).','تأسيس الجمعية (ترخيص CDA رقم 185/2024).') },
              { y: T('2025','2025'), t: T('Launch of education and mentorship tracks.','إطلاق مسارات التعليم والإرشاد.') },
              { y: T('Next','القادم'), t: T('University and industry research collaborations.','شراكات بحثية مع الجامعات والصناعة.') },
            ].map((i, k) => (
              <div key={k} className={`relative grid md:grid-cols-2 gap-6 ${k % 2 ? 'md:text-left' : 'md:text-right'} py-6`}>
                <div className={`${k % 2 ? 'md:order-2' : ''}`}>
                  <div className="inline-block rounded-full px-3 py-1 text-white text-sm" style={{ backgroundColor: BRAND_ROYAL }}>{i.y}</div>
                </div>
                <div className={`${k % 2 ? 'md:order-1' : ''}`}>
                  <div className="bg-white border rounded-2xl p-5 shadow-sm text-slate-700">{i.t}</div>
                </div>
              </div>
            ))}
          </div>
        </motion.section>

        {/* Membership tiers – static features preserved */}
        <motion.section
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
          variants={staggerContainer}
          className="space-y-12"
        >
          <motion.h2
            variants={fadeInUp}
            className="text-4xl md:text-5xl font-black text-center text-slate-900 dark:text-white mb-16"
          >
            {T('Membership Tiers', 'فئات العضوية')}
          </motion.h2>

          <div className="grid gap-8 lg:grid-cols-3">
            {membershipTiers.map((tier, idx) => (
              <AboutTierCard key={idx} tier={tier} isArabic={isArabic} />
            ))}
          </div>

          <motion.div variants={fadeInUp} className="text-center pt-12">
            <Link
              href="/join-us"
              className="inline-flex items-center justify-center px-10 py-5 rounded-full font-semibold text-lg shadow-xl hover:opacity-95 transition-all"
              style={{ backgroundColor: BRAND_NAVY, color: '#fff' }}
            >
              {T('Submit Your Application', 'أرسل طلبك')}
            </Link>
          </motion.div>
        </motion.section>
      </main>

{/* WhatsApp CTA strip (replaces contact strip) */}
<section className="py-12 border-t bg-white" style={{ borderColor: '#E6EEF8' }}>
  <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6">
    <div className={isArabic ? 'text-right' : 'text-left'}>
      <h3 className="text-2xl font-bold" style={{ color: BRAND_ROYAL }}>
        {T('Partner with ABAI', 'شاركْنا كشريك')}
      </h3>
      <p className="text-slate-600">
        {T(
          'Universities, companies and public entities are welcome to co-create programs and research.',
          'مرحب بالجامعات والشركات والجهات العامة للتشارك في بناء البرامج والأبحاث.'
        )}
      </p>
    </div>

    {/* WhatsApp button */}
    <a
      href={buildWaLink(
        (props?.site?.whatsapp || props?.settings?.whatsapp || '971566886768'),
        T("Hello ABAI! I'd like to partner with you.",
          'مرحبًا ABAI! أرغب في الشراكة معكم.')
      )}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-2 px-6 py-3 rounded-full font-semibold shadow text-white hover:opacity-95 transition"
      style={{ backgroundColor: BRAND_ROYAL }}
    >
      {/* WhatsApp icon */}
      <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden="true">
        <path d="M20.52 3.48A11.94 11.94 0 0012 0C5.37 0 0 5.37 0 12c0 2.11.55 4.12 1.6 5.92L0 24l6.24-1.6A12 12 0 0012 24c6.63 0 12-5.37 12-12 0-3.2-1.25-6.21-3.48-8.52zM12 22a9.93 9.93 0 01-5.06-1.4l-.36-.21-3.72.95.99-3.62-.24-.37A9.94 9.94 0 012 12C2 6.49 6.49 2 12 2s10 4.49 10 10-4.49 10-10 10zm5.13-7.72c-.28-.14-1.64-.81-1.89-.9-.25-.09-.43-.14-.62.14s-.71.9-.87 1.09c-.16.18-.32.21-.6.07-.28-.14-1.18-.44-2.25-1.41-.83-.74-1.39-1.66-1.56-1.94-.16-.28-.02-.43.12-.57.12-.12.28-.32.42-.48.14-.16.18-.28.27-.46.09-.18.05-.34-.02-.48-.07-.14-.62-1.49-.85-2.04-.22-.53-.45-.46-.62-.46l-.53-.01c-.18 0-.48.07-.73.34-.25.27-.97.95-.97 2.31 0 1.36.99 2.68 1.13 2.86.14.18 1.94 2.96 4.71 4.15.66.28 1.18.45 1.58.58.66.21 1.26.18 1.73.11.53-.08 1.64-.67 1.87-1.31.23-.64.23-1.18.16-1.31-.07-.13-.25-.2-.53-.34z"/>
      </svg>
      {T('Chat on WhatsApp', 'راسلنا على واتساب')}
    </a>
  </div>

  {/* note */}
  <p className="mt-3 text-center text-xs text-slate-500">
    {T('You’ll be redirected to WhatsApp.', 'سيتم تحويلك إلى واتساب.')}
  </p>
</section>


      {/* Footer CTA */}
      <section className="relative py-24 overflow-hidden">
        <div className="absolute inset-0" style={{ background: `linear-gradient(135deg, ${BRAND_NAVY} 0%, ${BRAND_ROYAL} 100%)` }} />
        <div
          className="absolute inset-0 opacity-10"
          style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '30px 30px' }}
        />
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeInUp}
          className="relative z-10 text-center px-6 max-w-4xl mx-auto"
        >
          <h2 className="text-4xl md:text-5xl font-black text-white mb-6">
            {T('Ready to Shape the Future?', 'مستعد لصناعة المستقبل؟')}
          </h2>
          <p className="text-xl text-white/90 mb-10 leading-relaxed">
            {T('Join our community of innovators, researchers, and technology leaders.', 'انضم إلى مجتمعنا من المبتكرين والباحثين وقادة التكنولوجيا.')}
          </p>
          <Link
            href="/join-us"
            className="inline-flex items-center justify-center px-10 py-5 bg-white text-slate-900 rounded-full font-semibold text-lg shadow-2xl hover:shadow-white/30 transition-all"
          >
            {T('Get Started Today', 'ابدأ اليوم')}
          </Link>
        </motion.div>
      </section>

      <Footer />
    </>
  );
}


// Helpers (place once in the file scope)
function buildWaLink(phoneRaw, text = '') {
  const phone = String(phoneRaw || '').replace(/\D/g, ''); // أرقام فقط
  const msg = encodeURIComponent(text || '');
  return phone ? `https://wa.me/${phone}${msg ? `?text=${msg}` : ''}` : `https://wa.me/?text=${msg}`;
}

/* ========================= UI Subcomponents ========================= */
function StatBox({ n, d }) {
  return (
    <div className="text-center">
      <div className="text-3xl font-extrabold">{n}</div>
      <div className="text-white/80 text-sm">{d}</div>
    </div>
  );
}

function ValueCard({ icon, title, text }) {
  return (
    <div className="bg-white border rounded-2xl p-6 shadow-sm hover:shadow-md transition"
         style={{ borderColor: '#E6EEF8' }}>
      <div className="inline-flex items-center gap-2 mb-2" style={{ color: BRAND_ROYAL }}>
        {icon}<span className="font-semibold">{title}</span>
      </div>
      <p className="text-slate-600">{text}</p>
    </div>
  );
}

function AboutEditorialCard({ section, isArabic }) {
  const Icon = section.icon || Shield;
  const [open, setOpen] = useState(false);
  const bodyClass = open ? 'line-clamp-none' : 'line-clamp-4';
  const dirPad = isArabic ? 'pr-6' : 'pl-6';

  return (
    <motion.article
      variants={fadeInUp}
      className="group relative bg-white/90 dark:bg-slate-800/90 backdrop-blur-xl rounded-2xl shadow-lg hover:shadow-2xl transition-shadow duration-300 border border-slate-200/60 dark:border-slate-700/60 focus-within:ring-2"
      style={{ outlineColor: BRAND_ROYAL }}
    >
      {/* Top thin brand bar */}
      <span className="absolute inset-x-0 top-0 h-1 rounded-t-2xl" style={{ backgroundColor: BRAND_ROYAL }} />

      <div className="p-6">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center shadow-md"
               style={{ background: `linear-gradient(135deg, ${BRAND_ROYAL}, ${BRAND_NAVY})` }}>
            <Icon className="w-6 h-6 text-white" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white leading-snug">
            {section.title}
          </h3>
        </div>

        <p className={`mt-4 ${dirPad} text-slate-600 dark:text-slate-300 leading-relaxed transition-all ${bodyClass}`}>
          {section.body}
        </p>

        <button
          type="button"
          onClick={() => setOpen(!open)}
          className="mt-4 inline-flex items-center gap-2 font-medium hover:underline focus:outline-none rounded-md"
          style={{ color: BRAND_ROYAL }}
          aria-expanded={open}
        >
          <ChevronDown className={`w-4 h-4 transition-transform ${open ? 'rotate-180' : ''} ${isArabic ? 'rotate-180' : ''}`} />
          <span>{open ? (isArabic ? 'إظهار أقل' : 'Show less') : (isArabic ? 'اقرأ المزيد' : 'Read more')}</span>
        </button>
      </div>
    </motion.article>
  );
}

function AboutTierCard({ tier, isArabic }) {
  const padStart = isArabic ? 'pr-8' : 'pl-8';

  return (
    <motion.article
      variants={fadeInUp}
      whileHover={{ y: -4 }}
      className="relative bg-white dark:bg-slate-800 rounded-3xl shadow-xl hover:shadow-2xl transition-all duration-300 border border-slate-200 dark:border-slate-700 overflow-hidden"
    >
      {/* Decorative header gradient */}
      <div className={`h-24 bg-gradient-to-r ${tier.gradient}`} />

      {/* Body */}
      <div className={`pt-10 pb-8 ${padStart} pr-8 pl-8`}>
        <h3 className="text-2xl font-black mb-6 text-slate-900 dark:text-white">{tier.title}</h3>
        <ul className="space-y-3">
          {arr(tier.features).map((feature, i) => (
            <li key={i} className="flex items-start gap-3">
              <div className={`mt-1 w-6 h-6 rounded-full bg-gradient-to-br ${tier.gradient} flex items-center justify-center flex-shrink-0`}>
                <svg className="w-3 h-3 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <span className="text-slate-700 dark:text-slate-300 leading-relaxed">{feature}</span>
            </li>
          ))}
        </ul>
      </div>
    </motion.article>
  );
}

/* ========================= Static fallbacks (AR / EN) ========================= */
/* (كُل النصوص التالية محفوظة كما هي ولم تتغير) */
const SECTIONS_AR = [
  { title: 'نبذة عن الجمعية (من نحن)', icon: Shield, body: 'جمعية البلوكشين والذكاء الاصطناعي (ABAI) هي جمعية غير ربحية مرخّصة في إمارة دبي بدولة الإمارات العربية المتحدة، تهدف إلى بناء مجتمع متخصص في الذكاء الاصطناعي والبلوكتشين. تأسست عام 2024 بترخيص رقم 185/2024 من هيئة تنمية المجتمع (CDA) في دبي.' },
  { title: 'المجال والأهداف العامة', icon: Target, body: 'تعمل الجمعية في نطاق الابتكار والتقنيات المتقدمة، مع تركيز على البحث والاستشارات في الذكاء الاصطناعي والبلوكتشين، ودفع الابتكار المسؤول وتعزيز التعاون.' },
  { title: 'الرؤية والرسالة المؤسسية', icon: Award, body: 'تسعى الجمعية لأن تكون الإمارات مركزًا رائدًا للابتكار المسؤول في AI وBlockchain، وتمكين الأكاديميين والمطورين ورواد الأعمال وصنّاع القرار من التعاون لتطوير حلول آمنة وموثوقة.' },
  { title: 'الخدمات والأنشطة', icon: Briefcase, body: 'بحوث واستشارات، تطوير حلول تقنية، مؤتمرات وورش، برامج تدريب وإرشاد، ومبادرات مسؤولية مجتمعية لرفع الوعي بالاستخدام الأخلاقي للتقنيات.' },
  { title: 'الجمهور المستهدف', icon: Users, body: 'المهنيون في التقنية، رواد الأعمال، الباحثون الأكاديميون، الجهات الحكومية والخاصة، والطلاب والشباب المهتمون بمجالات الذكاء الاصطناعي والبلوكتشين.' },
  { title: 'الإشراف المؤسسي والجهة المالكة', icon: GraduationCap, body: 'تعمل الجمعية وفق معايير الحوكمة للجمعيات غير الربحية بإشراف هيئة تنمية المجتمع بدبي (CDA)، ويديرها مجلس خبراء يرأسه د. محمد الحميري.' },
];

const SECTIONS_EN = [
  { title: 'About the Association', icon: Shield, body: "ABAI is a non-profit based in Dubai, officially licensed by Dubai's Community Development Authority (CDA). Founded in 2024 (license no. 185/2024), it builds a specialist AI & blockchain community and promotes responsible adoption and collaboration." },
  { title: 'Scope and General Objectives', icon: Target, body: 'Operates across advanced tech with emphasis on AI/blockchain research and consultancy, driving responsible innovation and collaboration among researchers, professionals, and entrepreneurs.' },
  { title: 'Vision and Mission', icon: Award, body: 'Envisions the UAE as a leading hub for responsible AI & blockchain. Empowers stakeholders—academia, developers, entrepreneurs, policymakers—to co-develop safe, trustworthy solutions.' },
  { title: 'Services and Activities', icon: Briefcase, body: 'Research & expert consultancy, AI-driven solution development, conferences/workshops, training & mentorship, and CSR/public-awareness initiatives.' },
  { title: 'Target Audience', icon: Users, body: 'Tech professionals, entrepreneurs, academic researchers, government/corporates, and students/youth exploring AI and blockchain careers.' },
  { title: 'Governance and Organization', icon: GraduationCap, body: 'Complies with CDA governance standards; led by a board of technology/innovation experts (chair: Dr. Mohamed Al Hemairy). Membership model reinvests fees into education and research.' },
];

const OBJECTIVES_AR = [
  'تسريع استراتيجية دبي الرقمية من خلال خدمات مدعومة بالبلوكتشين',
  'دعم رواد الأعمال بالتدريب وشبكات التمويل والإرشاد',
  'تمكين الابتكار عبر الاستشارات في الحقوقية  الملكية الفكرية وشراكات الجامعات',
  'إنشاء مسارات تدريبية وفرص تدريب للطلبة والخريجين',
  'دفع التعاون البحثي مع الجهات العامة والخاصة',
];
const OBJECTIVES_EN = [
  "Accelerate Dubai's digital strategy with blockchain-powered services.",
  'Support entrepreneurs through training, funding networks, and mentorship.',
  'Enable innovation through IP consultancy and university partnerships.',
  'Create IT and AI internships and graduate training pipelines.',
  'Drive research collaborations with public and private institutions.',
];

const FEATURES_ACTIVE_AR = [
  'مقيمون مؤسسون أو مؤهلون (3+ سنوات)',
  'الحد الأدنى للعمر: 18',
  'المساهمة الفعّالة في أعمال الجمعية',
  'حُسن السيرة والسلوك',
];
const FEATURES_ACTIVE_EN = [
  'Founding or qualified residents (3+ years).',
  'Minimum age: 18.',
  'Must contribute meaningfully to the association.',
  'Good conduct required.',
];

const FEATURES_ASSOC_AR = [
  'مقيمون مستوفون لشروط الأهلية',
  'لا يمكن الترشح لانتخابات المجلس',
];
const FEATURES_ASSOC_EN = [
  'Residents who meet eligibility rules.',
  'Cannot run for Board elections.',
];

const FEATURES_HONOR_AR = [
  'تُمنح لمن لديه مساهمات كبيرة',
  'تقدير التميز في الخدمة العامة أو التطوعية',
];
const FEATURES_HONOR_EN = [
  'Awarded to those with significant contributions.',
  'Recognizes excellence in public or voluntary service.',
];
