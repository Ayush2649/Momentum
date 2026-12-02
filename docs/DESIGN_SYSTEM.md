# Momentum design system
The workspace uses neutral surfaces, a muted green accent, subtle borders and generous whitespace. No images, gradients or decorative graphics.
Tokens live in apps/web/src/styles.css: bg, side, text, muted, line, soft, accent, active and cell. Both light and dark themes use the same semantic tokens.
Typography uses the system sans-serif stack with Inter preferred if available; no external font requests. Titles are 27–32px, section headings 18px and controls 14px. Secondary metadata uses 11–12px. Body defaults to 16px.
Desktop sidebar is 232px and collapses to 70px; narrow layouts use a 60px icon rail with accessible titles. Content maximum width is 1240px.
Buttons, form fields, notices and section headers share common classes. Tailwind is available through its PostCSS plugin; semantic CSS handles the application layout.
Calendar cells show neutral empty days, muted-green recorded days, a dotted rest marker, a current-day outline and reduced-opacity future dates. Color is supplemented with labels and tooltips.
Reduced-motion preference removes transitions. The day drawer supports initial focus, Tab containment and Escape. Manual accessibility and mobile checks remain required before release.

