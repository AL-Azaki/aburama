# FINAL SERVICE ARCHITECTURE & DATA MODEL

This document defines the frozen data architecture and component contract for Abu Rama's dynamic Service Pages.

## 1. CATEGORY SCALABILITY
**Decision:** Changed hardcoded strings to a relational `categoryId`.
The system now maps `categoryId` to a standalone `Category` table/model. This guarantees that new business verticals (e.g., "Cleaning Services", "Smart Home") can be created via the CMS without modifying any React or Laravel codebase.

## 2. DATA VS UI SEPARATION
**Decision:** UI concerns are strictly removed from the data model.
- Removed `icon` from `benefits` and `processSteps`.
- Removed arbitrary color codes or layout flags.
- **Rule:** Data only provides `title` and `description`. The React components determine how to display them (e.g., standardized SVG checkmarks, numeric timeline steps) based on the site's design system.

## 3. BUSINESS CLAIMS
**Decision:** No hardcoded or invented marketing claims are allowed.
Fields like `warranty` or `expectedDuration` have been converted to rely on verified business data.
If a claim is needed, it must use real references. In this schema, we enforce the rule that no mock strings like "100% Guaranteed" exist.
- *Default Policy:* `[BUSINESS DATA REQUIRED]`

## 4. TAGS / BADGES
**Decision:** Replaced arbitrary strings with a controlled boolean object (`flags`).
Allowing random `tags: string[]` leads to unverified marketing claims.
```json
"flags": {
  "isEmergency": boolean,
  "isPopular": boolean,
  "hasSpecificWarranty": boolean
}
```
The UI translates these booleans into standardized badges.

## 5. PRICING
**Decision:** Pricing is **REQUIRED**, but includes an `unlisted` option.
```typescript
type PricingType = "fixed" | "starting" | "per_unit" | "inspection" | "quote" | "packages" | "unlisted";
```
If a service has no public price, `type` is set to `"unlisted"`. The UI will hide price displays and automatically render a "Request a Quote" CTA. The UI will *never* display a misleading price.

## 6. MEDIA
**Decision:** `heroImage` is **OPTIONAL**.
If a service lacks a professional image, the `ServiceHero` component automatically falls back to a purely typographic header layout using the brand's primary color or pattern. It will never render a broken image or empty gray square.

## 7. GLOBAL VS SERVICE DATA
Strict separation is enforced to prevent duplication.

**GLOBAL BUSINESS DATA (App Settings):**
- Phone / WhatsApp number
- Service Areas (e.g., "Riyadh, Jeddah")
- Company Statistics (Years of experience, Projects completed)
- Global Reviews
- Certifications / Default Warranty

**SERVICE-SPECIFIC DATA:**
- Title / Description
- Pricing / Scope (Included/Excluded)
- Process Steps / FAQs
- Service-Specific Media

## 8. OPTIONAL CONTENT BEHAVIOR
Missing arrays/objects (`gallery`, `faqs`, `excludedItems`, etc.) are gracefully handled via conditional rendering.
- Missing `gallery` -> Component returns `null`.
- Missing `excludedItems` -> `ScopeSection` adapts to a 100% width "Included Items" list.
- Layouts will never contain blank spaces.

---

## 9. & 10. NEW SERVICE TEST

**Adding "تنظيف خزانات المياه" (Water Tank Cleaning)**
Requires **NEW DATA** only. Zero code changes required.

```json
{
  "categoryId": "[UUID]",
  "slug": "water-tank-cleaning",
  "title": "تنظيف خزانات المياه",
  "shortDescription": "[BUSINESS DATA REQUIRED]",
  "flags": {
    "isEmergency": false,
    "isPopular": true,
    "hasSpecificWarranty": false
  },
  "pricing": {
    "type": "starting",
    "amount": [BUSINESS DATA REQUIRED],
    "currency": "SAR"
  },
  "includedItems": [
    "[BUSINESS DATA REQUIRED - Step 1]",
    "[BUSINESS DATA REQUIRED - Step 2]"
  ]
}
```

---

## 11. FINAL CORRECTED SCHEMA

### Global Business Config
```typescript
interface GlobalConfig {
  phone: string;
  whatsapp: string;
  serviceAreas: string[];
  stats: {
    yearsExperience: number;
    completedProjects: number;
  };
}
```

### Category Model
```typescript
interface Category {
  id: string;
  slug: string;
  name: string;
}
```

### Service Model
```typescript
interface Service {
  id: string;
  categoryId: string; // Relation
  slug: string;
  title: string;
  shortDescription: string;
  
  flags: {
    isEmergency: boolean;
    isPopular: boolean;
    hasSpecificWarranty: boolean;
  };

  pricing: {
    type: "fixed" | "starting" | "per_unit" | "inspection" | "quote" | "packages" | "unlisted";
    amount?: number;
    currency?: string;
    unitLabel?: string;
    packages?: Array<{ name: string, price: number, features: string[] }>;
  };

  includedItems?: string[];
  excludedItems?: string[];
  processSteps?: Array<{ title: string, description: string }>;
  benefits?: Array<{ title: string, description: string }>;
  faqs?: Array<{ question: string, answer: string }>;
  
  media: {
    heroImage?: string;
    gallery?: string[];
  };

  seo: {
    metaTitle?: string;
    metaDescription?: string;
  };
}
```

---

## 12. FINAL COMPONENT CONTRACT

Every reusable component acts as a pure presentation layer:

1. **`ServiceHero`**
   - *Inputs:* `title`, `shortDescription`, `flags`, `media.heroImage`
   - *Responsibility:* Drive immediate value and conversion above the fold.
   - *Must NOT know:* Pricing logic or how to book a service.
2. **`PricingSection`**
   - *Inputs:* `pricing`
   - *Responsibility:* Display the correct UI paradigm (grid, card, or quote form) based on `pricing.type`.
   - *Must NOT know:* Service category or business logic.
3. **`ScopeSection`**
   - *Inputs:* `includedItems`, `excludedItems`
   - *Responsibility:* Manage customer expectations.
   - *Must NOT know:* Pricing details.
4. **`TrustSection`**
   - *Inputs:* `GlobalConfig.stats`, `flags`
   - *Responsibility:* Merge global trust facts with service-specific flags.
   - *Must NOT know:* Operational details or steps.
5. **`FAQSection`**
   - *Inputs:* `faqs`
   - *Responsibility:* Render accordion and inject JSON-LD schema for SEO.
   - *Must NOT know:* Anything else.

---

## 13. FINAL FREEZE DECISION

- **KEEP:** Core identifying fields, pricing object concept, scope arrays, process, FAQs.
- **CHANGE:** Replaced hardcoded `category` with relational `categoryId`. Replaced arbitrary `tags` with controlled `flags`. Removed UI-specific fields like `icon`.
- **REMOVE:** Manual CTA strings, hardcoded WhatsApp messages, arbitrary unverified marketing claims.
- **OPTIONAL:** `heroImage`, `gallery`, `includedItems`, `excludedItems`, `processSteps`, `benefits`, `faqs`.
- **GLOBAL:** Contact info, service areas, company stats, global reviews.
- **SERVICE-SPECIFIC:** Exact pricing, scope of work, service-specific process.

**Is the architecture ready to freeze?**

**YES.**
