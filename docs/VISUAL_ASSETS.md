# Quiet Ascent assets

The implementation follows the owner-supplied 01_moodboard_design_system_logo_the_quiet_ascent.html design board. Its inline Tailwind CDN runtime was not imported into Angular. Colors, type choices, spacing, composition and rising-path logo were translated into the existing application.

## Images

The board's Google-hosted image URLs returned a Google sign-in HTML page, not image bytes. Those unusable downloads were removed. Two original decorative assets were generated with the built-in image generation tool and saved in apps/web/public/images:

- ascent.jpg and ascent-small.jpg: forest ridgelines at dawn, mist, a path and warm horizon, with quiet dark space for text.
- journal.jpg and journal-small.jpg: blank notebook, linen, pale stone, soft window light and green pen.

These are generated decorative scenes, not photos of the owner or evidence of achievements. The project includes optimized JPEG desktop versions and 720px phone versions. Originals remain in the local generated-image library.

Generation brief for ascent: photorealistic editorial panorama of pine-covered mountain ridgelines at dawn, delicate mist, subtle winding trail to the right, pale warm sunrise toward the upper-right horizon, deep forest shadows, warm ivory mist, restrained brass light; dark quiet left half; no text, logos, people, UI or watermark.

Generation brief for journal: photorealistic editorial still life of a blank ivory notebook on natural linen and pale stone, dark green pen, warm window light and geometric shadows, small out-of-focus branch; wide composition with quiet negative space on the left; no writing, logos, people or UI.

## Fonts and logo

Manrope and Newsreader are bundled locally from Google Fonts; their SIL Open Font License files are included in public/fonts. source.css records the original font URLs. The active @font-face definitions live in src/ascent.css, using local files only. No third-party font/image request is needed at runtime.

momentum.svg translates the supplied board's rising-path M and brass corner detail into a scalable favicon/navigation mark.

## Implementation boundary

This is an application of the supplied design system to existing working screens, not a literal copy of the multi-section moodboard as the application. Screen-specific Stitch designs can refine the layouts later. Existing module placeholders remain honest about planned functionality. Image fallbacks use solid forest/paper surfaces; images are decorative and screen-reader neutral.
2026-12-06: Refined momentum.svg to a rounded M monogram with a higher right peak and brass progress dot. Original vector paths and local gradient; no remote asset or image-generation dependency.
