// resources/js/Pages/Policies/Show.jsx
import React from "react";
import { usePage, Link } from "@inertiajs/react";
import Navbar from "@/Layouts/Navbar";
import Footer from "@/Layouts/Footer";

export default function PolicyShow() {
  const { policy, locale = "en" } = usePage().props;
  const isAr = locale === "ar";
  const T = (en, ar) => (isAr ? ar : en);

  const title = policy?.title?.[locale] ?? policy?.title?.en ?? policy?.title?.ar ?? "—";
  const body  = policy?.body?.[locale] ?? policy?.body?.en ?? policy?.body?.ar ?? "";

  return (
    <div className="flex flex-col min-h-screen bg-white text-foreground">
      <Navbar />
      <main className="flex-grow pt-28 px-4" dir={isAr ? "rtl" : "ltr"}>
        <article className="max-w-3xl mx-auto">
          <h1 className="text-4xl font-black tracking-tight text-blue-700">{title}</h1>
          <div className="text-xs text-slate-500 mt-2">{policy.published_at}</div>

          <div
            className="prose prose-slate max-w-none mt-6 prose-img:rounded-xl"
            dangerouslySetInnerHTML={{ __html: body }}
          />
          <div className="mt-8">
            <Link href="/policies" className="text-slate-700 hover:underline">
              {T("← Back to policies", "← الرجوع للسياسات")}
            </Link>
          </div>
        </article>
      </main>
      <Footer />
    </div>
  );
}
