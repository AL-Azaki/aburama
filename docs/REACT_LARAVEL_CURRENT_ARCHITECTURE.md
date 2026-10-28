# Abu Rama — Current Architecture

## Directory Structure

```
AbuRama/
├── abu-rama-api/           ← Laravel 13.8 API (PHP 8.3)
│   ├── app/
│   │   ├── Console/
│   │   ├── Enums/
│   │   ├── Http/
│   │   │   ├── Controllers/
│   │   │   │   ├── Api/
│   │   │   │   │   ├── AuthController.php
│   │   │   │   │   ├── BlogController.php
│   │   │   │   │   ├── DashboardController.php
│   │   │   │   │   ├── MarketingCampaignTemplateController.php
│   │   │   │   │   ├── OrderController.php
│   │   │   │   │   ├── ProfileController.php
│   │   │   │   │   ├── ProjectController.php
│   │   │   │   │   ├── ServiceController.php
│   │   │   │   │   ├── SitemapController.php
│   │   │   │   │   └── TestimonialController.php
│   │   │   │   └── SettingController.php
│   │   │   ├── Requests/
│   │   │   └── Resources/
│   │   ├── Models/
│   │   │   ├── BlogPost.php, MarketingCampaignTemplate.php, Order.php
│   │   │   ├── Project.php, Service.php, Setting.php
│   │   │   ├── Testimonial.php, User.php
│   │   ├── Providers/
│   │   ├── Services/
│   │   └── Traits/
│   ├── bootstrap/app.php
│   ├── config/
│   │   ├── cors.php          ← CORS config (supports_credentials: true)
│   │   ├── sanctum.php       ← Sanctum SPA auth config
│   │   └── ...
│   ├── database/
│   ├── public/
│   ├── resources/
│   │   ├── css/app.css       ← Default Laravel (Tailwind)
│   │   ├── js/app.js         ← Empty placeholder (3 bytes)
│   │   └── views/welcome.blade.php
│   ├── routes/
│   │   ├── api.php           ← All API endpoints
│   │   ├── web.php           ← Welcome view + sitemap/robots
│   │   └── console.php
│   ├── composer.json
│   ├── package.json          ← Minimal (laravel-vite-plugin, tailwind, vite)
│   └── vite.config.js        ← Default Laravel Vite config
│
├── abu-rama-frontend/        ← React 19 + TypeScript SPA
│   ├── src/
│   │   ├── App.tsx           ← BrowserRouter with all routes
│   │   ├── main.tsx          ← Entry point (providers, PWA, GA)
│   │   ├── index.css         ← Tailwind 4 + custom CSS
│   │   ├── App.css           ← Additional component styles
│   │   ├── i18n.ts           ← i18next (Arabic/English)
│   │   ├── vite-env.d.ts     ← Vite + PWA type refs
│   │   ├── components/       ← Shared UI, sections, marketing, etc.
│   │   ├── contexts/         ← Auth, Settings, Theme providers
│   │   ├── data/             ← Static data (blog, portfolios, FAQs)
│   │   ├── hooks/            ← Custom hooks (disclosure, PWA)
│   │   ├── layouts/          ← PublicLayout, AdminLayout, AuthLayout
│   │   ├── lib/              ← API client (axios), analytics, newrelic
│   │   ├── locales/          ← ar.json, en.json
│   │   ├── pages/            ← Public + admin pages
│   │   │   ├── admin/        ← Dashboard, Orders, Projects, etc.
│   │   │   │   └── marketing/← Campaign, Guide, Tracking, etc.
│   │   │   ├── Home.tsx, About.tsx, Services.tsx, ...
│   │   └── utils/            ← PWA utilities
│   ├── public/
│   │   ├── favicon.svg, icons.svg, logo.png
│   │   └── icons/            ← PWA icons (192, 512)
│   ├── index.html            ← SPA entry with SEO meta tags
│   ├── package.json          ← React deps, Tailwind 4, Vite 8, TypeScript 6
│   ├── vite.config.ts        ← React plugin, Tailwind, PWA manifest
│   ├── tsconfig.json         ← References app + node
│   ├── tsconfig.app.json     ← ES2023, react-jsx, bundler mode
│   ├── tsconfig.node.json    ← Node config for vite.config.ts
│   ├── eslint.config.js
│   └── .env.production       ← VITE_API_URL=https://alazkitech.com/api
```

## Laravel Responsibilities

- **Pure JSON API backend** — no Blade-rendered frontend pages (welcome.blade.php is unused placeholder)
- Laravel Sanctum token-based authentication (Bearer tokens, NOT session/cookie SPA auth)
- MySQL database (session/cache/queue stored in DB)
- Cloudinary for media storage
- Sitemap + robots.txt generation
- Validation, API resources, error handling

## React Responsibilities

- **Complete SPA frontend** — all UI rendering
- Public pages: Home, About, Services, Portfolio, Blog, Contact
- Admin panel: Dashboard, Orders, Projects, Services, Testimonials, Blog, Settings, Marketing suite
- PWA with service worker and manifest
- i18n (Arabic RTL primary, English fallback)
- Authentication UI (login form → stores Bearer token in localStorage)
- React Router v7 (BrowserRouter)

## Request/Response Flow

```
Browser → React SPA (served as static files)
            ↓
        axios HTTP requests
            ↓
        Laravel API (https://alazkitech.com/api/*)
            ↓
        JSON responses
```

## Authentication Flow

1. User enters credentials on `/admin/login`
2. React POST → `/api/login` → Laravel validates → returns `{ token, user }`
3. React stores `admin_token` and `admin_user` in localStorage
4. All subsequent requests attach `Authorization: Bearer <token>` header
5. **This is NOT Sanctum SPA/session auth — it's Sanctum API token auth**
6. On 401, React clears token and redirects to `/admin/login`

## API Communication

- **Base URL**: `VITE_API_URL` env var, defaults to `http://127.0.0.1:8000/api`
- **Production**: `https://alazkitech.com/api`
- **Method**: axios with Bearer token, Content-Type: application/json
- **No CSRF tokens** needed (token-based auth, not session-based)
- **CORS**: Enabled with `supports_credentials: true`

## Routing Architecture

### Laravel Routes
- `GET /` → welcome Blade view (unused)
- `GET /sitemap.xml` → SitemapController
- `GET /robots.txt` → SitemapController
- `GET /up` → health check
- `api/*` → All API endpoints (public + protected)

### React Routes
- `/` → Home (PublicLayout)
- `/about`, `/services`, `/services/:slug`, `/portfolio`, `/portfolio/:slug`
- `/blog`, `/blog/:slug`, `/contact`
- `/admin/login` (AuthLayout)
- `/admin/dashboard`, `/admin/orders`, `/admin/projects`, `/admin/services`
- `/admin/testimonials`, `/admin/blog`, `/admin/settings`
- `/admin/marketing/*` (overview, guide, tracking, landing-pages, campaigns, url-builder)

## Build Architecture

- **Frontend**: `tsc -b && vite build` → outputs to `dist/`
- **Backend**: No build step; served by PHP
- **Current deployment**: Separate — React on one host, Laravel API on another domain/subdomain

## Environment Variables

### Laravel (.env)
- `APP_URL`, `DB_*`, `SESSION_*`, `SANCTUM_STATEFUL_DOMAINS`, `CORS_ALLOWED_ORIGINS`
- `CLOUDINARY_*`, `ENABLE_*` feature flags

### React (.env.production)
- `VITE_API_URL=https://alazkitech.com/api`
- `VITE_GA_ID` (Google Analytics, injected if present)
- `VITE_NR_*` (New Relic, has hardcoded defaults)

## Important Dependencies

### React (package.json)
- react 19, react-dom 19, react-router-dom 7
- axios, framer-motion, lucide-react
- react-hot-toast, react-helmet-async
- i18next, react-i18next
- @newrelic/browser-agent
- vite 8, @vitejs/plugin-react 6
- tailwindcss 4, @tailwindcss/vite 4
- typescript 6, vite-plugin-pwa

### Laravel (composer.json)
- laravel/framework 13.8, laravel/sanctum 4
- cloudinary/cloudinary_php
- PHP 8.3

## Important Risks

1. **PWA integration** — `vite-plugin-pwa` generates service worker and manifest; must be preserved
2. **SEO meta tags** — `index.html` has extensive OG/Twitter meta; must be preserved in Blade template
3. **Tailwind v4** — Uses `@import "tailwindcss"` and `@theme`, NOT v3 `@tailwind` directives
4. **Token-based auth** — Must NOT be changed to session-based
5. **Chunk splitting** — `manualChunks` in Vite config splits admin pages into `admin-bundle`
6. **RTL/Arabic** — Primary language is Arabic with RTL direction; must be preserved
