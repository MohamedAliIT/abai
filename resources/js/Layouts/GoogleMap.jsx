import React from 'react';

export default function GoogleMapEmbed() {
  return (
    <section className="relative overflow-hidden isolate px-4 py-16">
      {/* blurred gradient blob — inset & clipped so it never forces sideways scroll */}
      <div className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[38rem] h-[38rem] rounded-full bg-gradient-to-br from-sky-400 via-blue-500 to-indigo-600 opacity-20 blur-3xl" />

      <div className="relative mx-auto max-w-5xl overflow-hidden rounded-3xl shadow-xl ring-1 ring-black/10">
        <iframe
          title="Head Office Map"
          className="w-full h-[300px] sm:h-[380px] md:h-[460px]"
          src="https://maps.google.com/maps?width=600&amp;height=400&amp;hl=en&amp;q=Al Wasl Building 140 Sheikh Zayed Rd - Al Wasl - Dubai&amp;t=&amp;z=14&amp;ie=UTF8&amp;iwloc=B&amp;output=embed"
          loading="lazy"
          allowFullScreen
        />
      </div>

      {/* subtle fade so the map melds with next section */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-b from-transparent to-background" />
    </section>
  );
}