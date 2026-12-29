# Orbita — Website launch checklist (from the 18-point reference)
Updated: 2026-12-29

This is a QA tracker, not a claim that every production integration has been tested. A code change or repository inspection is not a substitute for a live browser test.

| # | Check | Repository finding / implementation | Verification still required |
|---|---|---|---|
| 1 | Broken links | Reviewed public routes and added a branded 404 page. | Crawl every public and authenticated route in the deployed site; verify external destinations. |
| 2 | Every button | Primary landing and signup controls are wired in the reviewed source. | Click every control in each role and record failures; repository inspection cannot prove runtime behavior. |
| 3 | Mobile menu | Landing navigation is horizontally scrollable on small screens; dashboard subnav also scrolls. | Test on narrow Android/iOS widths, keyboard, touch and browser zoom. |
| 4 | Horizontal overflow | Added global overflow containment and responsive media/form constraints. | Inspect all authenticated screens at 320, 360, 390 and tablet widths; fix any clipped content. |
| 5 | Image compression | No comprehensive asset optimization audit has been run. | Convert large raster assets to WebP/AVIF where suitable; use responsive sizing and lazy loading for below-fold media. |
| 6 | RTL | Root document and landing shell declare Arabic RTL. | Check mixed Arabic/English fields, tables, charts, dialogs, dates and icons on every route. |
| 7 | Arabic fonts | Existing system font stack uses Segoe UI/Tahoma/Arial fallbacks. | Verify glyph coverage and line wrapping on Android, iOS, Windows and macOS; choose a licensed webfont only if needed. |
| 8 | Placeholder text | No global placeholder rewrite performed. | Review each field's placeholder for accuracy, clarity and localization; placeholders must not replace labels. |
| 9 | Spelling | No automated Arabic/English copy proofread completed. | Proofread all visible copy, validation errors, email/WhatsApp templates and empty states. |
| 10 | Favicon | Added an Orbita SVG favicon at /icon.svg and wired metadata. | Confirm browser tab, Android install shortcut and production cache behavior. |
| 11 | Page titles | Root title template exists; signup has route metadata. | Check every route has a unique, accurate title and no duplicate suffix. |
| 12 | Social preview | Added a 1200×630 generated Open Graph image and summary-large-image metadata. | Validate actual LinkedIn, WhatsApp, Facebook and X previews after deployment; re-scrape cached previews. |
| 13 | WhatsApp | Existing reviewed product baseline marks WhatsApp delivery inactive. | Configure an approved WhatsApp Business provider, credentials, templates and webhook; then send/receive a real test. Do not claim this is live yet. |
| 14 | Form destinations | Signup posts to /api/auth/signup; other forms require per-route inspection. | Submit every form and confirm the intended API/database/email destination, validation and error handling. |
| 15 | Confirmation messages | Signup displays errors and redirects after successful account creation. | Test success/failure confirmations for all forms and verify any email/WhatsApp receipt only after provider setup. |
| 16 | 404 page | Added branded Arabic not-found page. | Test unknown paths and broken internal links in production. |
| 17 | Privacy policy | /privacy draft exists; repository compliance notes say operator identity, data inventory, retention and legal review remain open. | Complete factual data map and obtain qualified Egyptian legal review before treating as final. |
| 18 | Copyright year | No blanket year replacement made. | Search footer, templates and generated exports; use the correct business/legal owner and current year where appropriate. |

## Release blockers / external dependencies
- WhatsApp sending is not activated by this code-only pass. It requires provider configuration and credentials.
- Live end-to-end button, form, email, WhatsApp, mobile and social-preview tests require deployed access and the relevant test accounts.
- Legal policy wording must reflect the actual operator and processing practices and be reviewed by qualified counsel.
- Do not mark the site "100% ready" until the verification column has evidence for each item.
