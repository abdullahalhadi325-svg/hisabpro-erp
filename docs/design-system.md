# HisabPro ERP — Design System (v2, mobile-first redesign 2026-12-26)

Hadi's verdict on v1: design not beautiful enough; concept must be more beautiful and
operable/manageable well on mobile first, desktop also usable. His Huawei P30 is the verdict device.

UI/UX Pro Max was re-run (`--design-system`, query: "mobile-first shop ERP POS inventory due
ledger Bangladesh thumb navigation bottom sheet"). It again recommended App Shell + data tables
with a generic slate/blue palette; the pattern is kept for desktop, the palette is overridden
(brand wins). Palette follows the color_psychology two-colour rule: one base + one accent,
everything else tinted neutrals derived from them. Skills shaping v2: premium_website_builder
(design-system first, anti-generic gate), mobile_native (safe areas, 16px inputs, tap feedback,
dvh, hover gating), make_interfaces_feel_better (press states, tabular numbers, sheet motion),
website_production_work (screenshot-first QA, phone verdict).

## Palette (two colours)
- Base: deep forest green #0E3524 (hero, sidebar, bottom-nav FAB gradient to #0E6B3C)
- Accent: leaf green #178A50 / bright #2FBF71 (CTA, active states, chart today bar, logo tile)
- Warm neutrals tinted toward the base: paper #F7F3EA, card #FFFFFF, ink #17231C,
  muted #5E6E63, line #E7E0CF, tint #E4F2E8, sand #F0E9D8
- Semantic only: warning amber #B45309/#FEF3C7 (due, low stock), danger #B42318/#FEF3F2.
  No third decorative hue, no purple-blue gradient, no rainbow icon backgrounds.
- Contrast: ink on paper/card > 12:1; muted #5E6E63 on white ≈ 5.4:1; white on accent
  gradient ≥ 4.5:1 at button sizes; #B9D2C2 on pine ≈ 7:1.

## Shape, type, motion
- Radius rhythm: cards 20px, controls 14px, chips/badges pill, sheets 26px top (mobile).
- Soft layered shadows; borders light. Hero surfaces use green-family radial glow + dot
  texture + ring motif (CSS only, no images, P30-safe).
- Type: Plus Jakarta Sans (English/numbers, tabular money) + Noto Sans Bengali.
  Never letter-spacing Bengali; headline line-height ≥ 1.2. Inputs 16px on mobile (no zoom).
- Motion: transform/opacity only, 150–350ms ease-out, staggered rise on entry/dashboard,
  sheet slide-up, chart bars grow. prefers-reduced-motion respected. Press feedback :active
  scale .96–.98; hover styles gated behind (hover:hover) and (pointer:fine).

## Mobile-first shell
- Slim top bar: shop name + module, language, reset. Bottom nav: Dashboard, Products,
  raised center POS FAB, Customers, More (sheet with remaining modules, role switch, credit).
- Safe-area padding on bottom nav, cart bar and sheets; viewport-fit=cover; 100dvh shell.
- Tap targets ≥ 48px; sticky search/filter toolbars; card lists on mobile, tables ≥ md.
- POS: 2-column product grid, sticky cart bar above bottom nav, cart as bottom sheet.
  Desktop: refined sidebar + POS split view with sticky cart column.
- Forms: bottom sheets on mobile, centered modals on desktop; grab handle; scroll contained.
- Guided tour: slim collapsible progress strip, not a hero card.
- Credits unchanged: entry "Concept demo by Abdullah Al Hadi", in-app footer/sidebar
  "Designed & Developed by Abdullah Al Hadi" → portfolio, invoice footer, meta author.
  Concept Project / sample-data labels stay visible.
