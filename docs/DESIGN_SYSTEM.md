# Momentum design system

## Implemented direction — Quiet Ascent

The owner superseded the earlier restrained art direction with an image-rich, inspiring design. The proposed direction is The Quiet Ascent: cinematic natural-light photography, forest/ivory/brass colors, editorial headlines, tactile layered surfaces and purposeful motion. Images and subtle gradients are explicitly welcome. See STITCH_PROMPTS.md version 2 for the full brief, individual screens and image asset prompts.

The owner supplied the Stitch foundation board and requested implementation. The running UI now applies its visual system through src/ascent.css: forest/ivory and dark-pine colors, local Manrope/Newsreader fonts, photographic headers, a rising-path logo, rounded surfaces and editorial authentication layouts. Screen-specific compositions can be refined with subsequent Stitch exports. Image and font provenance is documented in VISUAL_ASSETS.md.

## Earlier baseline (historical)

The current workspace uses neutral surfaces, a muted green accent, subtle borders and generous whitespace. Its lack of imagery describes the old implementation, not a constraint on the approved redesign.
Tokens live in apps/web/src/styles.css: bg, side, text, muted, line, soft, accent, active and cell. Both light and dark themes use the same semantic tokens.
Typography uses the system sans-serif stack with Inter preferred if available; no external font requests. Titles are 27–32px, section headings 18px and controls 14px. Secondary metadata uses 11–12px. Body defaults to 16px.
Desktop sidebar is 232px and collapses to 70px; narrow layouts use a 60px icon rail with accessible titles. Content maximum width is 1240px.
Buttons, form fields, notices and section headers share common classes. Tailwind is available through its PostCSS plugin; semantic CSS handles the application layout.
Calendar cells show neutral empty days, muted-green recorded days, a dotted rest marker, a current-day outline and reduced-opacity future dates. Color is supplemented with labels and tooltips.
Reduced-motion preference removes transitions. The day drawer supports initial focus, Tab containment and Escape. Manual accessibility and mobile checks remain required before release.


## Phone-first responsive contract
The owner primarily uses a phone. Below 768px use full-width content and labeled bottom navigation, keeping all modules available through More. At 768–1199px use a compact rail; larger desktop screens support full and collapsed sidebars. Form controls use 16px text and ordinary controls target at least 44px height. Very narrow monthly calendar cells may be narrower than 44px while retaining at least 40px height. The dense annual heatmap is an optional overview; the month calendar and date picker provide touch alternatives.
Use minmax(0,1fr), wrapping controls and bounded form widths. Never hide substantive content solely because the screen is small. Respect safe-area insets, dynamic viewport height and reduced motion. New features must pass phone/tablet/desktop checks before completion.
Logo source: apps/web/public/momentum.svg. Three rounded rising arches form a restrained monogram; vector geometry keeps it sharp without external assets or font dependencies.
