// resources/js/Pages/Policies/Index.jsx
import React from "react";
import { usePage, Link } from "@inertiajs/react";
import Navbar from "@/Layouts/Navbar";
import Footer from "@/Layouts/Footer";

export default function PoliciesIndex() {
  const { policies = [], locale = "en" } = usePage().props;
  const isAr = locale === "ar";
  const T = (en, ar) => (isAr ? ar : en);

  return (
    <div className="flex flex-col min-h-screen bg-white text-foreground">
      <Navbar />
      <main className="flex-grow pt-28 px-4" dir={isAr ? "rtl" : "ltr"}>
        <div className="max-w-4xl mx-auto">
          <header className="text-center mb-8">
            <h1 className="text-4xl font-black tracking-tight text-blue-700">
              {T("Policies", "السياسات")}
            </h1>
            <p className="text-slate-600">
              {T("Our published policies.", "سياساتنا المنشورة.")}
            </p>
          </header>

          {policies.length === 0 ? (
            <p className="text-center text-muted-foreground">
              {T("No policies yet.", "لا توجد سياسات بعد.")}
            </p>
          ) : (
            <ul className="space-y-4">
              {policies.map((p) => (
                <li key={p.id} className="border rounded-xl p-4 bg-white hover:shadow-sm">
                  <Link href={`/policies/${p.slug}`} className="text-blue-700 font-semibold hover:underline">
                    {p.title?.[locale] ?? p.title?.en ?? p.title?.ar}
                  </Link>
                  <div className="text-xs text-slate-500 mt-1">{p.published_at}</div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
