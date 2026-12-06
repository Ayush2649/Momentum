# Momentum — Google Stitch prompts, visual edition

Version 2: **The Quiet Ascent**. This supersedes the earlier no-images/no-gradients brief. The owner wants an inspiring, visually rich product with beautiful imagery and a distinctive identity.

Paste the reset and master brief first. Then generate the design system and dashboard. Approve that direction before generating the other screens, one prompt at a time in the same project. Attach the approved dashboard/design-system images if Stitch loses context.

For every screen request separate phone 390×844, tablet 820×1180 and laptop 1440×1024 frames, plus phone dark mode. Include full-resolution images, design tokens and interaction notes. An available HTML/CSS export can help later implementation. Mockups of future capabilities do not mean those capabilities already work.

## Reset — replace the earlier direction

~~~text
Reset Momentum's previous visual direction. Keep the functional requirements and responsive behavior, but replace its restrained, generic dashboard appearance. The earlier instruction to avoid images and gradients is superseded.

I want an image-rich, beautifully art-directed personal workspace: cinematic photography, strong editorial typography, layered surfaces, forest-green and warm ivory, subtle atmospheric gradients, and thoughtful composition. It should feel inspiring every time I open it.

Do not merely place a stock banner above the old layout. Recompose the hierarchy, image crops, proportions, type and cards as one complete visual system. Produce a finished-looking product screen, not a wireframe. Follow the master brief below.
~~~

## 00 — Master visual brief

~~~text
Act as an experienced product art director. Design Momentum, a private personal operating system for reflection, goals, creative projects and professional growth. It is used primarily on a PHONE, then tablet and laptop.

CONCEPT: THE QUIET ASCENT. Small intentional actions moving toward a meaningful horizon. The experience combines the beauty of an editorial journal, the atmosphere of a cinematic creative studio and the precision of a modern app. Make it visually memorable, warm, confident and personal.

COMPOSITION: one dominant visual moment per screen, with quieter supporting details. Mix image-led feature cards, crisp working lists, elegant progress graphics and intentional whitespace. Use asymmetrical but balanced desktop layouts and carefully paced phone sections. Avoid both empty generic forms and a wall of decorative widgets.

PALETTE: warm ivory #F5F2EB, pale stone #E9E5DC, ink #172B25, deep forest #12382F, emerald #2E6A54 and restrained brass #C6A66A. Dark mode: deep pine #0D1714, layered #16251F surfaces, soft ivory text and small warm highlights. These are starting tokens; validate functional color pairings for contrast. Brass is mainly decorative, not small text on white. Use subtle forest gradients, very faint grain and soft directional shadows for depth. A gently frosted navigation surface is acceptable if legible; do not apply glass to every panel.

TYPOGRAPHY: Manrope or a similarly confident sans-serif for UI, with a restrained editorial serif such as Newsreader for one short hero phrase or journal heading. Keep controls, numbers and navigation sans-serif. Phone hero headings around 32–40px; desktop 44–60px. Body/input text at least 16px. Strong hierarchy, expressive dates, beautiful line spacing, no thin gray body text. Supply fallback fonts.

PHOTOGRAPHY IS REQUIRED. Put actual high-quality photographs or generated imagery in the mockups if your tools support them. Choose misty sunrise ridgelines, sunlit trails, still water, architectural light, creative studios, books and tactile materials. Consistent warm-neutral grading, forest shadows, realistic light, restrained saturation. Images should evoke possibility, curiosity and steady progress. Avoid cheesy handshake photos, trophies, neon collages and repetitive motivational posters. If you cannot obtain imagery, label intended assets clearly and supply exact briefs rather than pretending images are present.

IMAGE TREATMENT: desktop covers use 16:9 or 21:9; phone has independently chosen 4:3 or 3:2 crops. Reserve negative space for headlines. Put text beside photographs or over a controlled scrim; never place small text directly on busy imagery. Use consistent radii and grading. Curated decorative imagery must never imply an actual user achievement. Do not invent personal photos or require image uploads to use a feature.

MOTIVATION: use occasional short original lines: “Make room for what matters,” “Build a little. Become a little,” or “Your next chapter starts with today.” One appropriate hero line, not a quote on every card. Rest is part of progress. No “no excuses,” guilt language or punitive streaks.

BRAND: Momentum. Optional tagline: A little, every day. Explore an M shaped from a rising path or connected horizon peaks, paired with a carefully spaced wordmark. It must work at 16px and in monochrome. No detailed mountain landscape inside the logo.

NAVIGATION: Overview, Calendar, Journal, Goals, Bit by Bit, Teleorithm, TeleoTales, Professional Growth, Reports, Settings. Phone bottom navigation: Overview, Calendar, Journal, Goals, More. More exposes all remaining modules. Tablet has an accessible expandable rail. Laptop uses a rich pine sidebar and a deliberate content grid. Future modules must fit.

RESPONSIVE CONTRACT: every screen needs separate phone 390×844, tablet 820×1180 and laptop 1440×1024 frames, plus phone dark mode. Adapt composition rather than shrinking a desktop screenshot. Annotate 320px, 768px, 1024px landscape and large-display behavior. No page-level horizontal overflow. Every button, filter, chart, legend, input, row, overlay and empty state must adapt. Wrap long text/actions. Use at least 44px touch targets, 16px input text, safe-area padding and keyboard-safe controls. Support 200% text zoom. Tablet split-view uses the phone layout when narrow.

PHONE PRIORITY: at 390×844, show the primary daily action and the beginning of useful content without scrolling. A photographic hero is generally 160–220px, not a full-screen introduction. Editors use full-height panels with accessible Save/Close above the keyboard. Decorative headers recede when writing. On larger displays, bound forms and reading width.

CRAFT: approximately 20–28px radii on major image surfaces, 12–16px on smaller cards/controls, fine borders, consistent spacing. One primary action per region. Use brief 160–240ms transitions, restrained content entrances and tactile press states. No autoplay video or distracting parallax. Respect reduced motion.

TRUTH: any year is selectable; do not bake 2027 into navigation. Distinguish neutral missing entries from planned rest. Never fabricate productivity scores, analytics or YouTube connections. Sample records/numbers belong in mockups only, labeled Fictional sample in the handoff. Never use confidential employer information.

DELIVERY: populated, empty, loading and failure states where relevant; keyboard focus, validation and disabled states; exact tokens, image crop rules and component notes. Include missing-image/reduced-data variants using attractive solid or gradient surfaces. Reserve image space to prevent layout shifts. Keep functionality usable without images. Target WCAG 2.2 AA; static mockups do not prove compliance. Preserve all functional requirements while making the product visually exceptional.
~~~

## 01 — Moodboard, design system and logo

~~~text
Create Momentum's foundation board using The Quiet Ascent brief. Begin with actual image references: sunrise ridge, warm studio, architectural light, paper/stone textures and still water. Demonstrate how photography, a serif hero phrase, forest palette and tactile cards work together in a single composition. Do not deliver just swatches and buttons.

Show three hero compositions within this SAME visual family, recommend one and carry it into the dashboard. Include image grading, desktop/phone crop pairs, dark-mode treatment and text-overlay rules. Show the M mark/wordmark, monochrome logo, 16/32px favicon and 192/512px app icon.

Define colors, typography, spacing, radii, shadows and motion. Design image-led cards, quiet working panels, buttons, inputs with eye toggles, toggles, chips, date controls, progress graphics, notifications and empty states. Include focus/pressed/disabled/error variants, phone navigation, tablet rail and desktop sidebar. The output must feel like an art-directed product system.
~~~

## 02 — Flagship Overview dashboard

~~~text
Create Momentum's flagship dashboard. A cinematic sunrise ridge forms the main image-led hero. Set “Make room for what matters” in an expressive editorial heading over the quiet side of the image with a controlled forest scrim. Add a small local date and a clear Reflect on today action.

Beneath it, compose a warm ivory Today panel with up to three priorities, a rich green reflection card, a slim milestone journey and a beautifully detailed calendar preview. Laptop: an intentional asymmetrical 8/4-column composition; tablet: balanced two-column sections where readable; phone: compact 160–220px image hero followed immediately by useful content. No long stack of oversized pictures or identical KPI boxes.

Use refined typography, layered surfaces and controlled depth. Show an independently art-directed dark version. Include empty new account, populated fictional sample, planned-rest day, loading and retry. “Take today at your pace” suits a rest day. No invented productivity score. Priorities/milestones are planned features; mark their implementation status in handoff notes.
~~~

## 03 — Calendar as a personal almanac

~~~text
Design the Calendar like a beautiful annual almanac: oversized typographic year/month, a shallow panoramic landscape crop, a warm paper grid and a rich forest selected-day panel with an elegant date and reflection excerpt. Never put the grid over photography.

Include year navigation, Today, module filter and Month/Year control. Laptop Year view uses a readable GitHub-style annual grid. Phone defaults to a large tappable month with details below; annual overview may stack months rather than shrinking 365 targets. Keep the photograph shallow on phone.

Distinguish empty, recorded reflection, planned rest, today, selected and future dates with more than color. Include leap day, empty year, errors and tap/keyboard alternatives to hover. Rest can have a gentle moon/leaf motif; it is never failure. Do not invent intensity levels without real activity quantities.
~~~

## 04 — Daily reflection as a premium journal

~~~text
Design an intimate daily writing space: a shallow crop of sunlit paper or quiet water, an expressive date, “A moment for yourself,” warm page tones and beautiful writing spacing. Photography remains in the header; all writing sits on clean solid surfaces.

Phone full-height editor, tablet panel, laptop drawer. Date navigation, close, module selection, independent rest toggle and explicit Save with server-confirmed status. Eight optional prompts: What went well? What was challenging? What did I learn? What am I grateful for? What gave me energy? What drained my energy? What will I improve? What matters tomorrow? Final wording may follow implementation.

Progressively disclose optional prompts. Recede decorative header when keyboard opens. Show empty/partial/saving/saved/failed-save, expired-session and conflict states with preserved drafts, and unsaved-exit confirmation. Future dates allow rest planning but not completed reflection. Do not imply autosave.
~~~

## 05 — Editorial Journal library and reader

~~~text
Make Journal feel like an elegant personal archive. Use an architectural-light header image, large month dividers, confident date numerals and subtly paper-toned entry surfaces. The first-use empty state features a beautiful open-notebook still-life and “Your story can start with a sentence.”

Chronological entries have year/module filters, date, preview and rest marker. Phone opens a full-page reader; larger displays may use list/detail. Reader typography should feel like a well-typeset essay. Include long text and entries answering only two prompts; omit unanswered prompts when reading. Curated cover imagery is decorative, not an invented personal photo. Search/deletion remain planned. Show loading, no-results and retry.
~~~

## 06 — Weekly review ritual

~~~text
Design a planned weekly review with warm late-afternoon imagery and “Look back. Move forward.” Use a modest image-led opening, a graceful three-step indicator and a fine timeline of recorded moments. Writing steps prioritize generous solid surfaces.

Flow: choose week, review reflections/milestones, capture learnings, select up to three next-week priorities. Phone is comfortable for a ten-minute session; desktop can place supporting notes beside writing. End with a beautiful next-week summary, not confetti or a score. Show empty-week, partial draft and failed-save states. Missing entries/rest remain neutral.
~~~

## 07 — Goals as an aspiration board

~~~text
Design a purposeful aspiration board. Feature one goal with an atmospheric landscape cover; supporting goals use smaller consistently graded crops or refined illustration/color covers. A trail can represent a long project, a studio creative work, and a library learning. Use substantial titles, precise progress tracks and visible next milestones.

Active/Completed/Archived and module filters; Create goal with title, optional description/module/date and milestone names/dates. Phone covers stay modest so next actions remain visible. No deadline is valid. No milestones means Add milestones, not an invented percentage. Curated covers are optional planned enhancements. Include empty, long-title, validation and unsaved states.
~~~

## 08 — Goal detail and milestone journey

~~~text
Use a compact cinematic goal cover, strong editorial title and an elegant vertical milestone path. Highlight the next milestone in emerald, completed milestones with restrained indicators and an optional small brass detail. The actual checklist matters more than the cover.

Include status, optional target date, description, next action and linked reflections. Completion is reversible. Offer Edit, Archive and separately placed Delete with clear confirmation. Phone titles wrap below the image. Show completed/undated/neutral overdue states, no linked notes and failed save. Progress must expose its milestone denominator; no milestones means no percentage.
~~~

## 09 — Bit by Bit creator studio

~~~text
Design a premium creator workspace with a carefully lit desk/camera/editing-studio cover, emerald shadows and warm highlights. Main content uses intentional 16:9 fictional thumbnail studies, clear titles and refined status pills. It should feel creative and visual.

Header: Bit by Bit, Manual tracking, Add content idea. Pipeline: Idea, Research, Script, Production, Editing, Scheduled, Published. Items show type, next action and optional date. Phone uses compact thumbnail/text rows grouped by status; tablet/laptop can offer List/Board with bounded horizontal scrolling and a list alternative. Include a beautiful no-thumbnail fallback. No invented YouTube metrics or sample content presented as published. Show empty, loading and unavailable analytics.
~~~

## 10 — Teleorithm creative atmosphere

~~~text
Create Teleorithm as a sibling of the approved Bit by Bit workspace, sharing exact components and responsive behavior. Its cover uses cinematic ripples of light, sculptural shadows and twilight-blue/forest tones. Abstract rhythm suggests atmosphere without assuming the channel's actual genre.

Use the same image ratios, typography, pipeline and card hierarchy. The subtle accent and cover supply personality without creating a separate product. Keep Manual tracking visible. Show empty, populated fictional content, missing thumbnails and loading at every device size. No fabricated channel statistics.
~~~

## 11 — Content detail and script workspace

~~~text
Feature a beautiful 16:9 thumbnail/artwork preview with a tidy status treatment, followed by an editorial script workspace. Use fine chapter dividers, readable typography and a polished production checklist. A quiet metadata panel supports desktop writing; phone prioritizes title/status/next action and modest preview size.

Fields: channel, type, pipeline status, optional planned/published dates, idea notes, script outline, checklist, optional video URL and linked goal. Advanced metadata may collapse. Include new/read/edit, long-script, unsaved exit, failure, archive and deletion states. Use fictional or clearly placeholder artwork. Do not imply publishing, API connections or analytics exist.
~~~

## 12 — Professional Growth learning studio

~~~text
Make this feel like a curated learning studio. Cover imagery: natural light across books, architectural stairs or a quiet study. Heading: “Keep becoming.” Combine an image-led current focus, elegant learning rows and a fine accomplishment timeline.

Sections: learning focus, developing skills, activities and sanitized accomplishments. Actions: Add learning activity, Add skill, Record accomplishment, with one contextually primary. Use tasteful course-cover placeholders, no fake certificates or expertise percentages. Include “Keep confidential workplace information out of this workspace.” Phone remains a readable progression of sections; show empty, long names and failure.
~~~

## 13 — Learning, skill and accomplishment details

~~~text
Use a compact editorial title region with a small thematic crop, beautifully aligned forms and an evidence section resembling a personal portfolio. A restrained brass rule can distinguish accomplishments; never use an unearned certification emblem.

Design learning activity (title, optional provider/link, status, notes, skill), skill (name, focus, linked learning/evidence), and accomplishment (date, sanitized summary, outcome, related goal, optional public link). Show read/edit and all device variants. Forms remain beautiful without images. Include optional labels, keyboard-safe actions, validation and unsaved changes. Never invent numeric expertise or confidential work examples.
~~~

## 14 — Reports as an annual editorial

~~~text
Design a beautiful personal report: narrow photographic chapter header, expressive date-range typography, refined chart panels, fine gridlines and a forest/brass/stone palette with accessible series differentiation. Photography stays OUTSIDE chart plot areas.

Filters: range/module. Show explainable recorded reflection days, planned rest, completed milestones, pipeline totals and learning activities. Every metric names its source/range. A large hero metric is allowed only with a defined real source. Include chart summaries and list/table alternatives; tap/focus tooltips and wrapping phone legends.

Empty report: a small atmospheric cover and “Your patterns will emerge with time,” not fake charts. Missing data is unknown, not failure. YouTube metrics remain Not connected. Label mockup figures Fictional sample.
~~~

## 15 — Cinematic sign-in and signup

~~~text
Create a memorable entry experience. Laptop: cinematic sunrise trail across roughly half the composition, with Momentum and “Make room for what matters” over a controlled quiet image region; a beautifully bounded form sits on warm ivory beside it. Tablet adapts the split. Phone uses a compact image crop/logo above the form, with primary controls easy to reach; image recedes when keyboard opens. Dark mode evokes an evening landscape with softly lit surfaces.

Sign-in: email, password with eye/eye-off, Sign in, Create account link, recovery guidance. Signup: email, password, confirmation, independent visibility toggles, 12-character hint and Create account. Controls are at least 44px. Show mismatches, generic invalid/duplicate account, submitting, rate-limit and server-error states without layout jumps.

Signup goes to sign-in; successful sign-in goes directly to Overview. Already signed-in visitors skip auth pages. No social-login buttons or fake email-reset promise. Local recovery uses operator instructions until email recovery is implemented. Imagery must never obscure inputs, errors or actions.
~~~

## 16 — Beautiful Settings and account security

~~~text
Design a refined personal settings space: slim landscape cover, initials-based identity tile, generous section headings and theme-preview cards showing actual light/dark Momentum designs. Precise separators and control alignment, no invented user portrait.

Sections: Appearance, Planning preferences, Account security, Data & recovery. Timezone/week-start/year controls are planned where not implemented. Account includes current/new password with eye toggles, Change password, Sign out, Sign out all devices, and explanation that password changes end sessions. No invented device inventory.

Explain database storage versus browser appearance preference. Local backups use operator commands; do not invent Backup now behavior, successful timestamps or cloud protection. Phone uses sections/drill-downs; desktop may use settings sub-navigation. Show validation/failure. Export/deletion remain future.
~~~

## 17 — Data controls and deliberate confirmations

~~~text
Apply Momentum's premium typography and surfaces to planned own-data export/deletion. Use a small refined archive/document illustration for export. Keep destructive confirmations on plain solid surfaces without distracting inspirational photography.

Export: format, included modules, preparation/download and failure. Deletion: clear affected scope, deliberate confirmation and reauthentication. Backup retention text remains a policy placeholder for review, not an invented promise. Phone full-page confirmation; bounded larger dialogs with focus containment/restoration. Show cancelled/processing/failed states and mark future scope.
~~~

## 18 — Shared states with personality

~~~text
Create one cohesive small illustration family inspired by a horizon, notebook, trail and growing branch. Subtle paper/sculptural depth in forest/ivory/brass; avoid generic oversized cartoon people.

Design loading, empty account, offline, server error/Retry, expired session, missing page, denied access, conflict and unsaved-exit states. Offline saving needs a connection; no invented automatic sync. Failure preserves in-memory drafts and never says Saved. Practical errors must not be obscured by motivational copy.

Show missing-image fallback, image skeleton and reduced-data variants. Reserve image space to prevent jumps. Check keyboard-open phone, long titles, short landscape, 200% text zoom, safe areas and reduced motion. Sticky navigation/actions must never cover content.
~~~

## 19 — Art-direction and responsive quality review

~~~text
Review every screen together. Does the first screen feel unmistakably Momentum? Are images beautiful, purposeful, consistently graded and properly cropped? Is typography expressive, spacing intentional and dark mode independently considered? Remove random stock images, repetitive quotes, excessive cards and phone covers that bury useful content.

Produce a contact sheet proving cohesion. Check logo, palette, type, image radii, navigation and button hierarchy. Test design behavior at 320/390/768/820/1024/1440px with long content, keyboard and 200% text zoom. Every component needs an adaptation rule.

Check contrast, focus, touch targets, chart alternatives, non-color status, dialog focus and reduced motion. Remove fabricated analytics and guilt language. Deliver screen index, tokens, asset list/crops and unresolved decisions. Static designs still require browser/device validation during implementation.
~~~

## 20 — Image asset briefs

Use these to request imagery inside Stitch if supported, or in an image-generation tool. They are decorative product assets, not personal records. Do not bake text, logos, UI or watermarks into images.

~~~text
Create a cohesive six-image collection for Momentum, a premium personal-growth workspace. Photorealistic editorial photography, warm-neutral grading, realistic light, muted forest shadows and restrained golden highlights. Sophisticated and aspirational, not oversaturated stock advertising. No text, watermarks or recognizable faces. Provide wide desktop compositions and separate phone crops with focal-point guidance.

A. DASHBOARD / AUTH: layered mountain ridgelines at dawn, thin morning mist, a winding trail, soft warm light on the distant horizon. Leave dark quiet negative space on the left for a short ivory headline. The feeling is possibility and calm forward motion.

B. JOURNAL: natural window light across an open blank notebook and textured linen, a quiet shadow pattern and one small plant. No readable writing. Intimate, tactile, unforced composition.

C. GOALS: a sunlit path curving through a forest toward an opening, understated perspective and realistic foliage. Suggest a journey without dramatic cliff danger or a triumphal summit pose.

D. CREATOR STUDIO: an elegant lived-in desk with camera equipment, blank/indistinct monitor, warm side light and subtle emerald shadows. No brands, private screen content or fake analytics.

E. TELIORHYTHM: abstract photographic study of light rippling over dark water or sculptural translucent material, twilight blue, pine green and a restrained warm reflection. Suggest rhythm without defining a music genre.

F. LEARNING: architectural daylight across bookshelves and a quiet reading desk, geometric shadows, natural materials, warm ivory and forest tones. No visible institutional logos or readable personal documents.

For each image provide an accessible usage note, desktop 21:9 or 16:9 crop, phone 4:3 or 3:2 crop, focal point and safe text area. Images must also work without overlaid text.
~~~

Before production, track each asset's origin and usage rights. Prefer bundled optimized AVIF/WebP with responsive sizes, local font assets where permitted, and no third-party image tracking. This is implementation guidance, not proof that assets have already been generated or licensed.

## 21 — If Stitch still produces something basic

~~~text
This is still too generic. Keep Momentum's approved functional structure, but do a full art-direction refinement of THIS screen. Replace placeholder imagery with a striking, purposeful photographic crop; increase the contrast between editorial heading and UI typography; improve the composition and spacing; introduce subtle layered depth; and give the main action a clear focal position.

Do not solve this by adding more widgets, more quotes or more colors. Show craft through image choice, typography, balanced proportions, surface treatment and consistent details. Preserve the phone's immediately usable primary action and all accessibility requirements. Return one fully resolved version at phone/tablet/laptop sizes with a coordinated dark treatment.
~~~

## Handoff order

1. Reset + 00 + 01: settle art direction and components.
2. 02: approve the flagship dashboard in phone/light/dark first, then tablet/laptop.
3. 03–05 and 15–16: calendar, reflection, journal, authentication and settings.
4. 07–13: goals, channels and professional growth.
5. 06, 14, 17–19: review, reports, data controls and edge states.
6. 20: create/finalize assets; 21: use only when a generated screen needs a stronger art-direction pass.

Send separate readable full-resolution frames (for example 02-overview-phone-light.png), not only tiny montage images. Include tokens and interaction notes. Upcoming module mockups remain design targets; implementation follows approved images incrementally.

## Additional channel: TeleoTales
Reuse the approved channel workspace components and responsive behavior for TeleoTales. Include the same read-only connection, report periods, graphs, tables, empty/loading/error states and journal controls. Do not invent metrics or assume a channel genre.
