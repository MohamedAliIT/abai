<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
    {{-- ---------- Core meta ---------- --}}
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">

    <title inertia>{{ config('app.name', 'AI & Blockchain Association UAE') }}</title>
    <link rel="icon" type="image/png" href="{{ asset('images/logo.png') }}">

    {{-- ---------- Variables for reuse ---------- --}}
    @php
        $siteUrl  = url('/');
        $siteName = 'AI & Blockchain Association UAE';
        $title    = $siteName . ' – Advancing Responsible AI & Blockchain';
        $desc     = 'Join the UAE’s community for responsible AI & blockchain innovation, learning and networking.';
        $ogImage  = url('images/og-cover.jpg');   // 1200×630 px public image
    @endphp

    {{-- ---------- SEO ---------- --}}
    <meta name="description" content="{{ $desc }}">
    <meta name="keywords" content="AI, Artificial Intelligence, Blockchain, Association, UAE, Dubai, Non-profit, Training, Events, Membership, Research, Innovation">
    <meta name="author" content="{{ $siteName }}">
    <meta name="robots" content="index, follow">

    {{-- Arabic SEO --}}
    <meta name="description" lang="ar" content="جمعية الذكاء الاصطناعي والبلوكشين (ABAI) – مؤسسة غير ربحية في دبي تعزّز الابتكار المسؤول في مجالي الذكاء الاصطناعي والبلوكشين عبر التدريب والفعاليات والتواصل المهني.">
    <meta name="keywords"   lang="ar" content="الذكاء الاصطناعي, البلوكشين, جمعية, الإمارات, دبي, ابتكار, تدريب, فعاليات, عضوية">

    {{-- Canonical & language alternates --}}
    <link rel="canonical" href="{{ $siteUrl }}">
    <link rel="alternate" hreflang="en" href="{{ $siteUrl }}/en">
    <link rel="alternate" hreflang="ar" href="{{ $siteUrl }}/ar">

    {{-- ---------- Social preview (Open Graph + Twitter) ---------- --}}
    <meta property="og:type"        content="website">
    <meta property="og:site_name"   content="{{ $siteName }}">
    <meta property="og:url"         content="{{ $siteUrl }}">
    <meta property="og:title"       content="{{ $title }}">
    <meta property="og:description" content="{{ $desc }}">
    <meta property="og:image"       content="{{ $ogImage }}">
    <meta property="og:image:alt"   content="{{ $title }}">

    <meta name="twitter:card"        content="summary_large_image">
    <meta name="twitter:title"       content="{{ $title }}">
    <meta name="twitter:description" content="{{ $desc }}">
    <meta name="twitter:image"       content="{{ $ogImage }}">

    {{-- ---------- UI / brand colour ---------- --}}
    <meta name="theme-color" content="#0C1E46">

    {{-- ---------- Structured data ---------- --}}
    <script type="application/ld+json">
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      "name": "{{ $siteName }}",
      "alternateName": "ABAI",
      "url": "{{ $siteUrl }}",
      "logo": "{{ url('images/logo.png') }}",
      "sameAs": [
        "https://www.linkedin.com/company/aba-uae",
        "https://twitter.com/abai_uae"
      ],
      "foundingDate": "2023-01-01",
      "address": {
        "@type": "PostalAddress",
        "addressLocality": "Dubai",
        "addressCountry": "AE"
      }
    }
    </script>

    {{-- ---------- Fonts & icons ---------- --}}
    <link rel="preconnect" href="https://fonts.bunny.net">
    <link href="https://fonts.bunny.net/css?family=figtree:400,500,600&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css">

    {{-- ---------- Scripts ---------- --}}
    @routes
    @viteReactRefresh
    @vite(['resources/js/app.jsx', "resources/js/Pages/{$page['component']}.jsx"])
    @inertiaHead
</head>
<body class="font-sans antialiased">
    @inertia
</body>
</html>
