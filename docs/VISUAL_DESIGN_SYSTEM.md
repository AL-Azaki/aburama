# FINAL VISUAL DESIGN SYSTEM & SERVICE PAGE DESIGN

This document serves as the final design specification for the reusable Abu Rama Service Page. It establishes the visual language, component behavior, mobile-first layouts, and the exact design system required before implementation. 

**NO CODE IS WRITTEN HERE.** This is purely a design blueprint that respects the frozen Service Architecture and Mobile UX blueprints.

---

## 1. DESIGN GOAL & BRAND DIRECTION

The visual identity pivots from a "generic tech startup" to a **"premium technical services"** aesthetic. The design must communicate immediate trust, competence, and clarity to a user arriving from a Google Ad.

### Core Visual Personality
- **Premium & Professional**: Communicates high value through clean space and crisp typography.
- **Technical & Grounded**: Uses sharp, intentional geometry instead of overly soft/bubbly shapes.
- **Trustworthy**: Relies on factual data, real photography, and absence of visual clutter.
- **Arabic-First**: Typography and RTL flow must feel native and meticulously aligned.

### Design Tokens & System

#### Colors
- **Primary (Text/Headings)**: `Deep Slate` (#1E293B) - Serious, modern, authoritative.
- **Secondary (Body Text)**: `Industrial Gray` (#64748B) - Readable, secondary importance.
- **Accent (Action/Primary CTA)**: `Electric Blue` (#0284C7) - Highly visible, technical, precise.
- **Backgrounds**: `Pure White` (#FFFFFF) for main surfaces/cards, `Off-White` (#F8FAFC) for alternating sections to create rhythm.
- **Success/Included**: `Emerald` (#10B981) - Used sparingly for checkmarks and positive states.
- **Warning/Emergency**: `Rose` (#E11D48) - Used for emergency tags or urgent actions.
- **WhatsApp**: `WhatsApp Green` (#25D366) - Reserved exclusively for WhatsApp CTAs.

#### Typography
- **Primary Font**: `IBM Plex Sans Arabic` or `Alexandria`. Both provide geometric, precise, and highly legible RTL structures, avoiding the "softness" of Tajawal.
- **Hierarchy**: 
  - H1: Bold, tight tracking (e.g., 32px on mobile).
  - Body: Regular, generous line height (1.6) for readability.
  - Numbers: Tabular numerals for pricing and phone numbers to ensure perfect alignment.

#### Shape & Depth
- **Border Radius**: 
  - `rounded-md` (6px) for inputs, tags, and small buttons.
  - `rounded-xl` (12px) for cards, images, and bottom sheets.
  - *Philosophy*: Sharp enough to feel technical, soft enough to be modern. No `rounded-full` (pills) for large elements.
- **Shadows**: Crisp, realistic elevation. `shadow-sm` for cards on off-white backgrounds, `shadow-md` for sticky headers/bottom CTAs. *No colored glows or deep blurs.*

#### Imagery & Icons
- **Photography**: Realistic, high-quality images of local Saudi contexts (villas, modern offices) and professional setups (clean server racks, uniformed technicians).
- **Icons**: Functional, thin-stroke (1.5px or 2px). Used for UI wayfinding, not as the primary representation of a physical service.

---

## 2. HERO DESIGN

The Hero section is the primary conversion driver. It is dense but highly organized.

### Mobile Hierarchy (Top to Bottom):
1. **Breadcrumb**: Small text (`text-slate-500`) e.g., الرئيسية / خدماتنا / تركيب كاميرات
2. **Badges/Flags**: Small `rounded-md` tags. E.g., [خدمة طوارئ - Red] [بضمان أطول - Blue].
3. **H1 Title**: Large, Deep Slate.
4. **Short Description**: 1-2 lines, Industrial Gray.
5. **Pricing State**: Visually distinct, Electric Blue text, indicating immediate cost context.
6. **Hero CTAs**: 
   - Primary: Solid Electric Blue button ("اطلب الخدمة الآن").
   - Secondary: Ghost/Outline button with green icon ("تحدث مع فني عبر واتساب").
7. **Hero Image (Optional)**: If present, sits below the text/CTAs on mobile. Aspect ratio 16:9, `rounded-xl`. If absent, the layout tightens up beautifully around the typography.

---

## 3. CTA DESIGN SYSTEM

A unified system for taking action. The user must never be confused about what to click.

- **Primary Button ("اطلب الخدمة الآن")**:
  - Style: Solid `Electric Blue`, white text, `rounded-md`, `font-medium`.
  - Sizing: Large touch target (min-height: 48px). Full width on mobile.
  - Interaction: Slight opacity change on hover/tap. No scaling or bouncing.

- **WhatsApp Button ("تحدث مع فني عبر واتساب")**:
  - Style: Ghost or outline. White background, `border-slate-200`, Deep Slate text.
  - Icon: Native WhatsApp Green icon on the right (RTL).
  - Emergency Override: If `flags.isEmergency` is true, WhatsApp becomes the Primary Button style (Solid Green) and the Request form becomes Secondary.

- **Sticky Mobile CTA**:
  - Appears: Only after scrolling past the Hero.
  - Layout: Fixed to bottom, white background, top border `border-slate-200`, subtle shadow.
  - Content: Side-by-side buttons. 
    - [ WhatsApp Icon Only / Small Text ] (30% width)
    - [ اطلب الخدمة الآن ] (70% width, Primary style).

---

## 4. PRICING DESIGN

One unified visual system capable of handling all 7 pricing types cleanly. 
Typography drives the meaning, not different UI boxes.

- **Fixed**: `[ 500 ]` (Large, Bold) `[ ريال ]` (Small).
- **Starting**: `[ تبدأ من ]` (Small, Slate-500) `[ 150 ريال ]` (Large, Bold).
- **Per Unit**: `[ 100 ريال ]` (Large) `[ / لكل وحدة ]` (Small, Slate-500).
- **Inspection**: `[ رسوم المعاينة ]` (Small) `[ 50 ريال ]` (Large).
- **Quote**: `[ السعر يحدد بعد المعاينة ]` (Medium text, accompanied by an info icon).
- **Unlisted**: Replaces the price block entirely with a secondary CTA: `[ احصل على عرض سعر ]`.
- **Packages**: Horizontal swipeable cards (mobile). Each card has a Title, Price Block, and a minimal list of features.

---

## 5. TRUST, SCOPE, AND OPTIONAL SECTIONS

### Trust Design
- **Visuals**: A clean, borderless horizontal row of 3 stat blocks below the Hero.
- **Content**: Large number + small label (e.g., `+10` / `سنوات خبرة`).
- **Rule**: Factual data only. No star graphics unless linked to an actual review API.

### Service Scope Design ("ماذا تشمل الخدمة؟")
- **Layout**: Two lists (Included vs. Excluded).
- **Included**: `Emerald` checkmark icon, Slate-700 text.
- **Excluded**: `Rose` 'X' or minus icon, Slate-500 text (slightly muted to indicate absence).
- **Interaction**: If > 5 items, show "عرض المزيد" (Show More) to expand inline.

### Benefits Design ("لماذا نحن؟") [OPTIONAL]
- **Visuals**: Simple grid of small cards with a functional icon, short title, and 1 line of description.
- **Rule**: Only appears if data exists. No generic filler text.

### Gallery Design [OPTIONAL]
- **Mobile**: Edge-to-edge horizontal scrolling container. Images `rounded-xl`. The next image peeks in (80% width) to afford scrolling. CSS scroll-snap mandatory.
- **Desktop**: Clean 3-column CSS Grid.

### Process Design ("كيف تتم الخدمة؟") [OPTIONAL]
- **Mobile**: Vertical timeline. Left column: numbered steps (01, 02) with a vertical connecting line. Right column: Title and Description.
- **Visuals**: Numbers are Electric Blue, line is Slate-200.

### FAQ Design [OPTIONAL]
- **Visuals**: Clean accordions. Border-bottom only (`border-slate-200`).
- **Interaction**: Plus/Minus or Chevron icon. Opening one closes the others. Smooth height transition.

---

## 6. REQUEST FORM DESIGN

The form must feel native and frictionless.

### Mobile: Bottom Sheet
- **Interaction**: Slides up over the current view. Background darkens (`bg-slate-900/50`).
- **UI**: Draggable handle at the top. Max height 85vh to allow scrolling within the sheet.
- **Content**: 
  - Header: "طلب خدمة: [Service Title]"
  - Inputs: Large `rounded-md`, `border-slate-300`, floating or clear labels.
  - Submit: Sticky at the bottom of the sheet.
  
### Desktop: Modal
- **Interaction**: Centered modal overlay. Max width ~500px.
- **UI**: Clean padding, distinct close 'X' button in the corner.

---

## 7. HEADER & FOOTER DESIGN

- **Header**: 
  - Minimal. Logo on the right. 
  - Mobile: Hamburger menu (if needed) or direct Phone icon. 
  - Desktop: Standard navigation. Does not compete with the primary Hero CTA.
- **Footer**: 
  - Utility-focused. Clean dark background (`bg-slate-900`), white/gray text.
  - Columns: Company Info, Contact, Quick Links. No heavy marketing graphics.

---

## 8. DESKTOP ADAPTATION

The design system scales elegantly without losing its identity.
- **Max Width**: Content constrained to `max-w-7xl` (1280px) and centered.
- **Hero**: Transitions from stacked to a 50/50 side-by-side layout (Text on Right, Image on Left for RTL).
- **Scope**: Included and Excluded lists sit side-by-side (50/50 grid).
- **Gallery/Packages**: Carousels become standard CSS grids (3 or 4 columns).
- **Sticky CTA**: The mobile sticky bottom bar is disabled on desktop. The header or a sidebar handles persistent action.

---

## 9. ACCESSIBILITY & PERFORMANCE

- **Contrast**: Deep Slate on White ensures WCAG AA compliance. Electric Blue CTAs on white are highly legible.
- **Touch Targets**: All interactive elements are minimum 44x44px.
- **Focus States**: Clear `ring-2 ring-blue-500 ring-offset-2` for keyboard navigation.
- **Performance**: 
  - No heavy JavaScript animations. Use CSS `transition`, `opacity`, and `transform`.
  - Hero image must use `fetchpriority="high"`. Below-the-fold images lazy loaded.

---

## 10. COMPONENT VISUAL CONTRACT

| Component | Purpose | Mobile Visual Behavior | Desktop Visual Behavior | Optional State Handling |
| :--- | :--- | :--- | :--- | :--- |
| **ServiceHero** | Immediate understanding & conversion | Stacked, full-width CTA | 50/50 Side-by-side | If no image: Typography only layout |
| **PricingSection** | Contextualize cost | Typography-driven layout | Typography-driven layout | If `unlisted`: Shows CTA instead of price |
| **ScopeSection** | Manage expectations | Stacked lists, inline expand | 50/50 Side-by-side lists | If no `excludedItems`: Included takes 100% width |
| **TrustSection** | Build credibility | Horizontal row of stats | Horizontal row of stats | Returns `null` if no stats exist |
| **GallerySection** | Visual proof | Horizontal peek carousel | CSS Grid | Returns `null` if no images exist |
| **ProcessSection**| Explain steps | Vertical timeline | Horizontal or Vertical timeline | Returns `null` if no steps exist |
| **FAQSection** | Answer queries | Accordion list | Accordion list | Returns `null` if no FAQs exist |
| **StickyMobileCTA**| Persistent conversion | Fixed bottom bar, fades in | *Hidden* | Adapts color if `isEmergency` |
| **RequestForm** | Data collection | Bottom Sheet overlay | Centered Modal | Inherits Service Title automatically |

---

## 11. ANTI-DESIGN RULES (WHAT WE MUST NEVER DO)

1. **NO Generic Startup SaaS Aesthetics**: No massive blurred glows behind cards, no floating isometric vectors, no extreme `rounded-3xl` shapes.
2. **NO Empty States**: If a service doesn't have FAQs, the FAQ section completely disappears. No "Coming Soon" or empty grey boxes.
3. **NO Misleading Pricing**: Do not use the Fixed price design for an Inspection fee. The typographic prefix/suffix is mandatory.
4. **NO Clashing CTAs**: Never place two solid, brightly colored buttons next to each other. Primary is solid, Secondary is outlined/ghost.
5. **NO Scroll-Jacking**: The page must scroll natively and smoothly. No parallax effects that drop frame rates on mobile.
6. **NO Fake Trust Signals**: No placeholder 5-star graphics or fake customer reviews.

---

## 12. FINAL PAGE VISUAL BLUEPRINT

This is the exact visual sequence rendered when all data is present:

1. **HEADER** (Minimal, sticky on scroll up)
2. **HERO** (Breadcrumb → Badges → H1 → Desc → Price State → CTAs → Image)
3. **TRUST** (3 Global Data Stats in a row)
4. **PRICING CONTEXT** (Detailed pricing block if applicable)
5. **SCOPE** (Included / Excluded checklists)
6. **BENEFITS** (Grid of small icons/text)
7. **PROCESS** (Vertical timeline)
8. **GALLERY** (Swipeable horizontal images)
9. **FAQ** (Clean accordions)
10. **FINAL CTA** (Large CTA block for end-of-page users)
11. **FOOTER** (Utility links)

*(Sticky CTA fades in at bottom of screen once Hero CTAs are passed)*

---

## 13. SERVICE VARIATION TEST

How the exact same design system adapts dynamically:

**A. CCTV (Normal)**
- **Hero**: Deep Slate text, Electric Blue primary CTA (Form). Image of a modern camera on a villa wall.
- **Pricing**: `[ تبدأ من ] 500 ريال`.
- **Scope**: Long list of included hardware and excluded civil works.
- **Result**: Feels like a comprehensive, premium technology installation service.

**B. Plumbing Leak (Emergency)**
- **Hero**: Badges show `[خدمة طوارئ]` in Rose. Primary CTA is solid Green WhatsApp ("اتصل عاجلاً"). No image (loads instantly).
- **Pricing**: `[ رسوم المعاينة ] 100 ريال`.
- **Scope**: Short list.
- **Result**: Feels urgent, immediate, and focused purely on getting a technician on the phone immediately.

**C. Custom Networking (Enterprise)**
- **Hero**: Business context. Primary CTA (Form).
- **Pricing**: `[ احصل على عرض سعر ]` (Unlisted).
- **Gallery**: High-quality server racks.
- **Result**: Feels corporate, consultative, and B2B-ready.

---

## 14. IMPLEMENTATION-READY CHECKLIST

- [x] **Typography**: IBM Plex Sans Arabic / Alexandria chosen.
- [x] **Color Tokens**: Slate, Gray, Electric Blue mapped.
- [x] **Shape System**: `rounded-md` and `rounded-xl` defined.
- [x] **Mobile Sequence**: Frozen (Hero -> Trust -> Pricing -> Scope).
- [x] **Form UX**: Bottom Sheet for Mobile, Modal for Desktop.
- [x] **Emergency Handling**: WhatsApp takes priority styling.
- [x] **Optional Content**: Sections gracefully collapse to `null`.
- [x] **Data Separation**: UI does not invent data, only renders it.

**STATUS**: VISUAL DESIGN SYSTEM IS FROZEN AND READY FOR COMPONENT IMPLEMENTATION.
