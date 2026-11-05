<!doctype html>
@php
    $siteUrl = rtrim(config('app.url', url('/')), '/');
    $currentUrl = url()->current();
    $isAdminPath = request()->is('admin') || request()->is('admin/*');
    $siteImage = $siteUrl . '/logo.png';
@endphp
<html lang="ar" dir="rtl">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/x-icon" href="/favicon.ico?v=abu-rama-2" />
    <link rel="apple-touch-icon" sizes="512x512" href="/icons/abu-rama-install-512.png?v=abu-rama-2" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <link rel="manifest" href="/build/manifest.webmanifest?v=abu-rama-2" />
    <meta name="theme-color" content="#f59e0b" />
    <meta name="google-site-verification" content="fLHAWbsUOrXd5_F-XR7bAlMJgVQNUEW4U__4XN-kKqQ" />
    
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Alexandria:wght@400;500;600;700;800&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">

    <!-- Primary Meta Tags -->
    <title>أبو راما | كهرباء وشبكات ومنازل ذكية في جدة</title>
    
    <meta name="title" data-rh="true" content="أبو راما | حلول تقنية وكهربائية وصيانة في جدة وأبحر" />
    
    <meta name="description" data-rh="true"
      content="أبو راما لتنفيذ وصيانة الأعمال الكهربائية والشبكات والمنازل الذكية في جدة، من أبحر الشمالية والجنوبية إلى الشاطئ والمحمدية والمرجان، بمعاينة واضحة وتنفيذ منظم وضمان موثق." />

    <!-- Canonical -->
    <link rel="canonical" data-rh="true" href="{{ $currentUrl }}" />

    <!-- Open Graph / Facebook -->
    <meta property="og:type" data-rh="true" content="website" />
    <meta property="og:url" data-rh="true" content="{{ $currentUrl }}" />
    <meta property="og:title" data-rh="true" content="أبو راما | كهرباء وشبكات ومنازل ذكية في جدة" />
    <meta property="og:description" data-rh="true" content="حلول كهربائية وتقنية للمنازل والمنشآت في جدة، من أبحر إلى الشاطئ والمحمدية والمرجان." />
    <meta property="og:image" data-rh="true" content="{{ $siteImage }}" />

    <!-- Twitter -->
    <meta property="twitter:card" data-rh="true" content="summary_large_image" />
    <meta name="twitter:url" data-rh="true" content="{{ $currentUrl }}" />
    <meta property="twitter:title" data-rh="true" content="أبو راما | كهرباء وشبكات ومنازل ذكية في جدة" />
    <meta property="twitter:description" data-rh="true" content="حلول كهربائية وتقنية للمنازل والمنشآت في جدة، من أبحر إلى الشاطئ والمحمدية والمرجان." />
    <meta name="twitter:image" data-rh="true" content="{{ $siteImage }}" />

    <meta name="robots" data-rh="true" content="{{ $isAdminPath ? 'noindex, nofollow' : 'index, follow' }}" />

    @viteReactRefresh
    @vite(['resources/js/main.tsx'])
  </head>

  <body>
    <div id="root"></div>
  </body>
</html>
