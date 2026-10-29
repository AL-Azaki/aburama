<!doctype html>
@php
    $siteUrl = rtrim(config('app.url', url('/')), '/');
    $siteImage = $siteUrl . '/logo.png';
@endphp
<html lang="ar" dir="rtl">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <link rel="manifest" href="/build/manifest.webmanifest" />
    <meta name="theme-color" content="#f59e0b" />
    <meta name="google-site-verification" content="fLHAWbsUOrXd5_F-XR7bAlMJgVQNUEW4U__4XN-kKqQ" />
    
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Alexandria:wght@400;500;600;700;800&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">

    <!-- Primary Meta Tags -->
    <title>أبو راما | كهرباء وشبكات ومنازل ذكية في جدة</title>
    
    <meta name="title" content="أبو راما | حلول تقنية وكهربائية وصيانة في جدة وأبحر" />
    
    <meta name="description"
      content="أبو راما لتنفيذ وصيانة الأعمال الكهربائية والشبكات والمنازل الذكية في جدة، من أبحر الشمالية والجنوبية إلى الشاطئ والمحمدية والمرجان، بمعاينة واضحة وتنفيذ منظم وضمان موثق." />

    <!-- Canonical -->
    <link rel="canonical" href="{{ $siteUrl }}/" />

    <!-- Open Graph / Facebook -->
    <meta property="og:type" content="website" />
    <meta property="og:url" content="{{ $siteUrl }}/" />
    <meta property="og:title" content="أبو راما | كهرباء وشبكات ومنازل ذكية في جدة" />
    <meta property="og:description" content="حلول كهربائية وتقنية للمنازل والمنشآت في جدة، من أبحر إلى الشاطئ والمحمدية والمرجان." />
    <meta property="og:image" content="{{ $siteImage }}" />

    <!-- Twitter -->
    <meta property="twitter:card" content="summary_large_image" />
    <meta name="twitter:url" content="{{ $siteUrl }}/" />
    <meta property="twitter:title" content="أبو راما | كهرباء وشبكات ومنازل ذكية في جدة" />
    <meta property="twitter:description" content="حلول كهربائية وتقنية للمنازل والمنشآت في جدة، من أبحر إلى الشاطئ والمحمدية والمرجان." />
    <meta name="twitter:image" content="{{ $siteImage }}" />

    <meta name="robots" content="index, follow" />

    @viteReactRefresh
    @vite(['resources/js/main.tsx'])
  </head>

  <body>
    <div id="root"></div>
  </body>
</html>
