# Abu Rama Mobile-First UX & Customer Journey Blueprint

This document defines the exact mobile user experience, information hierarchy, and customer journey for Abu Rama's dynamic Service Pages. It strictly adheres to the frozen Service Architecture and Data Model.

## 1. The Mobile Customer Journey

The journey prioritizes fast understanding and low-friction conversion for Google Ads traffic.

- **Page Open → First Impression**: Customer needs to instantly verify they are in the right place. They see the Service Title, a 1-2 line description, and immediate action buttons.
- **Service Understanding**: If they scroll, they need to know what is covered. They see a concise "Scope" (Included/Excluded) section.
- **Price**: They need to know the cost. They see the Pricing block early in the flow.
- **Trust & Proof**: They need to feel safe. They see Global Stats (Years of Experience), a clear Process, and Gallery images.
- **Questions**: Any lingering doubts are resolved via FAQs.
- **CTA / Request**: They decide to act. The Request Form is instantly accessible without leaving the page, or WhatsApp opens immediately.

## 2. Above-the-Fold Information Hierarchy

The first screen must not overwhelm. The customer should see:
1. **Header**: Logo (Left), Simple Menu or Phone Icon (Right).
2. **Breadcrumbs**: Small text (e.g., Home > Plumbing) to orient the user.
3. **Service Title (H1)**: Bold and clear.
4. **Trust/Status Badges**: Derived from `flags` (e.g., "خدمة طوارئ" or "ضمان").
5. **Short Description**: Maximum 2 lines.
6. **Pricing State**: E.g., "تبدأ من 150 ريال" (Prominent).
7. **Primary CTA**: "اطلب الخدمة الآن" (Solid Button).
8. **Secondary CTA**: "تحدث مع فني عبر واتساب" (Outlined/Ghost Button).

## 3. Definitive Mobile Section Order

1. **Header** (Sticky on scroll up only)
2. **Hero** (Title, Badges, Desc, Price State, CTAs, Optional Image)
3. **Trust** (Global Stats: Years, Projects)
4. **Pricing** (Moved UP: Mobile users bounce if they can't find pricing quickly)
5. **Scope** (Included/Excluded)
6. **Benefits** (Why choose Abu Rama)
7. **Process** (How it works)
8. **Gallery** (Horizontal swipe)
9. **FAQ** (Accordions)
10. **Final CTA** (Large visual block)
11. **Footer**
12. **Sticky Bottom CTA** (Appears ONLY after scrolling past the Hero CTAs)

## 4. Emergency vs Normal Services (`flags.isEmergency`)

The exact same page component adapts to urgency:
- **Emergency (e.g., Plumbing Leak)**: 
  - Hero may apply a warning/urgent accent color to badges.
  - WhatsApp becomes the **Primary** CTA in the Hero and Sticky Bar ("اتصل الآن" or "واتساب عاجل"). 
  - Focus is purely on immediate contact.
- **Normal (e.g., CCTV Installation)**: 
  - Brand colors apply.
  - The Form CTA is primary. 
  - Focus is on reading Scope, Process, and Gallery before committing.

## 5. Mobile CTA Strategy

- **Hero CTAs**: Stacked or Side-by-Side. Primary is highly visible.
- **Sticky Bottom CTA**: A fixed bar at the bottom of the viewport (~10% height). It remains hidden at the top of the page and fades in once the Hero CTA is scrolled out of view. It prevents the user from having to scroll back up.
- **Final CTA**: Catches users who read the entire page.

## 6. Request Form UX

- **Interaction**: Opens as a **Bottom Sheet** (slides up over the content), NOT a new page.
- **Frictionless**: 
  - **Required**: Name, Phone (with numeric `type="tel"` keyboard).
  - **Optional**: Time preference, Neighborhood.
  - **Hidden/Pre-filled**: Service ID and Title. The user is NEVER asked to select the service again.
- **Goal**: Submit in < 15 seconds.

## 7. WhatsApp UX

- **Interaction**: Opens native WhatsApp via a direct `wa.me` link.
- **Message Generation**: Automatically injects the service title: "مرحباً، أريد الاستفسار عن خدمة [Title]".
- **Usage**: Highly prominent for Emergency services; serves as an alternative to the form for users who prefer chatting.

## 8. Long Content Management

- **Lists (Scope/Benefits)**: Truncate after 5 items. Show a "عرض المزيد" (Show More) button to expand inline.
- **Process**: Rendered as a vertical timeline.
- **FAQs**: Accordions. Opening one closes the others to prevent infinite scrolling.

## 9. Gallery UX

- **If images exist**: Displayed as a horizontal swipeable carousel. The next image "peeks" in by 10% from the edge of the screen to indicate scrollability without needing arrows.
- **If no images exist**: The section returns `null` and seamlessly disappears from the layout.

## 10. Trust UX

- Use strictly real data (`GlobalConfig.stats`).
- Placed immediately below the Hero as a horizontal row of 3 icons (e.g., +10 Years, +500 Projects).
- If no stats exist, the row collapses silently. No fake reviews or ratings are allowed.

## 11. Pricing UX (Based on `pricing.type`)

- **Fixed**: "500 ريال" (Large).
- **Starting**: "تبدأ من" (Small) "500 ريال" (Large).
- **Per Unit**: "150 ريال" (Large) "/ لكل وحدة" (Small).
- **Inspection**: "رسوم المعاينة" (Small) "100 ريال" (Large).
- **Quote**: "السعر بعد المعاينة" (No numbers displayed).
- **Packages**: Swipeable horizontal cards showing basic/pro/vip.
- **Unlisted**: Replaces the price with a "احصل على عرض سعر" (Get a Quote) button.

## 12. Service-Specific UX without New Templates

The page is a pure `<ServicePage data={serviceData} />` wrapper. The experience transforms based on data:
- Missing `gallery` or `faqs` collapses those sections.
- Missing `heroImage` switches to a clean typography and brand-pattern layout.
- `pricing.type` swaps out the pricing UI block automatically.

## 13. Mobile Accessibility & Usability

- **Touch Targets**: Min 44x44 pixels.
- **Typography**: 16px minimum for inputs to prevent iOS auto-zoom.
- **Inputs**: Use proper input types (`tel` for phone).
- **Errors**: Inline validation in red text (no popups).

## 14. Speed & Performance UX

- **LCP Optimization**: Hero text and background must load instantly. Hero image `loading="eager"`.
- **Lazy Loading**: Gallery, Trust icons, and below-the-fold content load only when scrolling.
- **Animations**: Limited to CSS transitions (opacity, transform) for the Bottom Sheet and Accordions. No heavy scroll-jacking.

## 15. Desktop vs Mobile

- **Keep Same**: Content, Data, Section Order.
- **Change on Desktop**:
  - Hero layout becomes Side-by-Side.
  - Sticky Bottom CTA is removed (replaced by sticky header).
  - Gallery and Packages become Grid layouts instead of swipeable carousels.
  - Form opens as a Modal instead of a Bottom Sheet.
