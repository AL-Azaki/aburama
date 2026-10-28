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
    <meta name="google-site-verification" content="fLHAWbsUOrXd5_F-XR7bAlMJgVQNUEW4U__4XN-kKqQ" />
    
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Alexandria:wght@400;500;600;700;800&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">

    <!-- Primary Meta Tags -->
    <title>أبو راما | حلول تقنية وكهربائية وصيانة في جدة وأبحر</title>
    
    <meta name="title" content="أبو راما | حلول تقنية وكهربائية وصيانة في جدة وأبحر" />
    
    <meta name="description"
      content="أبو راما شركة متخصصة في الحلول التقنية والكهربائية في جدة وأبحر، وتشمل خدماتها أبحر الشمالية وأبحر الجنوبية وجميع أحياء شمال جدة. نقدم حلول المنازل الذكية (Smart Home)، تركيب كاميرات المراقبة، أنظمة السنترال، الشبكات والألياف الضوئية، والصيانة الكهربائية والتقنية للفلل والشركات والمشاريع بأعلى معايير الجودة والضمان الذهبي." />

    <!-- Canonical -->
    <link rel="canonical" href="{{ $siteUrl }}/" />

    <!-- Open Graph / Facebook -->
    <meta property="og:type" content="website" />
    <meta property="og:url" content="{{ $siteUrl }}/" />
    <meta property="og:title" content="أبو راما | حلول تقنية وكهربائية وصيانة في جدة وأبحر" />
    <meta property="og:description" content="أبو راما شركة متخصصة في الحلول التقنية والكهربائية في جدة وأبحر، وتشمل خدماتها أبحر الشمالية وأبحر الجنوبية وجميع أحياء شمال جدة. نقدم حلول المنازل الذكية (Smart Home)، تركيب كاميرات المراقبة، أنظمة السنترال، الشبكات والألياف الضوئية، والصيانة الكهربائية والتقنية للفلل والشركات والمشاريع بأعلى معايير الجودة والضمان الذهبي." />
    <meta property="og:image" content="{{ $siteImage }}" />

    <!-- Twitter -->
    <meta property="twitter:card" content="summary_large_image" />
    <meta name="twitter:url" content="{{ $siteUrl }}/" />
    <meta property="twitter:title" content="أبو راما | حلول تقنية وكهربائية وصيانة في جدة وأبحر" />
    <meta property="twitter:description" content="أبو راما شركة متخصصة في الحلول التقنية والكهربائية في جدة وأبحر، وتشمل خدماتها أبحر الشمالية وأبحر الجنوبية وجميع أحياء شمال جدة. نقدم حلول المنازل الذكية (Smart Home)، تركيب كاميرات المراقبة، أنظمة السنترال، الشبكات والألياف الضوئية، والصيانة الكهربائية والتقنية للفلل والشركات والمشاريع بأعلى معايير الجودة والضمان الذهبي." />
    <meta name="twitter:image" content="{{ $siteImage }}" />

    <meta name="robots" content="index, follow" />

    @viteReactRefresh
    @vite(['resources/js/main.tsx'])
  </head>

  <body>
    <div id="root"></div>
  </body>
</html>
