import { Link, usePage } from '@inertiajs/react';


export default function Footer() {
  const { footerLinks = [], locale } = usePage().props;
  const isArabic = locale === 'ar';

  // group links
  const grouped = footerLinks.reduce((acc, l) => {
    const sectionKey =
      l.section?.[locale] ??           // translated
      l.section?.en ??                 // english fallback
      l.section;                       // plain string
    (acc[sectionKey] = acc[sectionKey] || []).push(l);
    return acc;
  }, {});

  return (
    <footer className="bg-gray-900 text-gray-400" dir={isArabic ? 'rtl' : 'ltr'}>
      {/* top grid */}
      <div className="max-w-7xl mx-auto px-6 py-12 grid sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
        {/* logo + tagline */}
        <div>
          <img src="/images/logo.jpg" alt="logo" className="mb-4 w-36" />
          <p>
            {isArabic
              ? 'تمكين مجتمع من المبتكرين من خلال المعرفة والتعاون والأثر.'
              : 'Empowering a community of innovators through knowledge, collaboration, and impact.'}
          </p>
        </div>

        {/* dynamic link blocks */}
        {Object.entries(grouped).map(([title, items]) => (
          <LinksBlock key={title} title={title} items={items} locale={locale} />
        ))}

        {/* contact */}
        <div>
          <h4 className="text-white font-semibold mb-4">
            {isArabic ? 'معلومات الاتصال' : 'Contact Info'}
          </h4>
          <p className="mb-2">📍 Sheikh Zayed Road, Al Wasl Bldg, Dubai</p>
           <p className="mb-2">
          <span dir="ltr">📞 +971&nbsp;4&nbsp;321&nbsp;3313</span>
        </p>
          <p>✉️ info@abaiuae.com</p>
        </div>
      </div>

      {/* licence */}
      <div className="text-center text-sm px-4">
        {isArabic
          ? 'مرخص من هيئة تنمية المجتمع (CDA)‏، الرخصة رقم 185/2024 بتاريخ 31 يوليو 2024.'
          : 'Licensed by the Community Development Authority (CDA), Licence No. 185/2024, issued 31 Jul 2024.'}
      </div>

      {/* copyright */}
      <div className="border-t border-gray-800 py-4 text-center text-sm">
        © {new Date().getFullYear()}{' '}
        {isArabic
          ? 'جمعية البلوك تشين والذكاء الاصطناعي – دبي. جميع الحقوق محفوظة.'
          : 'Association for Blockchain and Artificial Intelligence (AI) – Dubai. All rights reserved.'}
      </div>


    </footer>
  );
}

/* identical markup to your original component */
function LinksBlock({ title, items, locale }) {
  return (
    <div>
      <h4 className="text-white font-semibold mb-4">{title}</h4>
      <ul className="space-y-2">
        {items.map((it) => (
          <li key={it.id}>
            <Link href={it.url} className="hover:text-white inline-flex items-center">
              <CircleIcon />
              {/* show AR or EN label, fallback to plain string */}
              <span>{it.label?.[locale] ?? it.label?.en ?? it.label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* kept exactly as in your first snippet */
function CircleIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="inline-block h-4 w-4 me-2"
    >
      <path d="M10.1 2.18a9.93 9.93 0 0 1 3.8 0" />
      <path d="M17.6 3.71a9.95 9.95 0 0 1 2.69 2.7" />
      <path d="M21.82 10.1a9.93 9.93 0 0 1 0 3.8" />
      <path d="M20.29 17.6a9.95 9.95 0 0 1-2.7 2.69" />
      <path d="M13.9 21.82a9.94 9.94 0 0 1-3.8 0" />
      <path d="M6.4 20.29a9.95 9.95 0 0 1-2.69-2.7" />
      <path d="M2.18 13.9a9.93 9.93 0 0 1 0-3.8" />
      <path d="M3.71 6.4a9.95 9.95 0 0 1 2.7-2.69" />
      <circle cx="12" cy="12" r="1" />
    </svg>
  );
}
