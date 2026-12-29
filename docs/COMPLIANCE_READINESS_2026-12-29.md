# Orbita Compliance Readiness

Updated: 2026-12-29

This is an implementation and review tracker, not a legal certification. The policy pages are operational drafts and must not be represented as lawyer-approved final terms.

## Checklist mapped from the 20-point reference

| # | Requirement | Current state | Remaining work |
|---|---|---|---|
| 1 | Privacy Policy | Draft page at /privacy | Confirm legal operator identity, actual data inventory, subprocessors, retention, user rights workflow and contact channel. |
| 2 | Terms & Conditions | Draft page at /terms | Approve legal entity, acceptable use, cancellation, liability, dispute venue and effective date. |
| 3 | Cookies Policy | Draft page at /cookies | Inventory actual cookies and browser storage in production, including auth and hosting cookies. |
| 4 | Cookies Consent | Implemented banner with accept, reject, customize and persistent browser preference | Verify behavior in production and ensure any future optional trackers are gated by the stored consent before loading. |
| 5 | Refund Policy | Draft page at /refunds | Business owner must decide actual refund/cancellation rules and align them with the payment flow. |
| 6 | Form Consents | Required terms checkbox and privacy-notice acknowledgement added to signup UI | Server-side immutable consent evidence and policy-version audit record are not implemented. Do not claim this is a complete consent audit trail. |
| 7 | Data Minimization | Privacy draft describes purpose limitation and minimum necessary data | Audit every form, API payload, database column, log and retention path; remove fields without a documented purpose. |
| 8 | Analytics Tracking | No analytics or marketing scripts were identified by the targeted repository search | Keep optional tracking disabled until a provider, data map and consent gate are approved. |
| 9 | Third-party Embeds | No embed integration was identified by the targeted repository search | Re-check the deployed site and any future embeds; block non-essential embeds until the required consent is obtained. |
| 10 | Accessibility | Public landing page has semantic landmarks, descriptive nav, visible focus and reduced-motion support per the existing UI/UX audit | Full keyboard and screen-reader testing is still required across authenticated pages, forms, dialogs and mobile layouts. |
| 11 | Image Alt Text | Landing page currently uses product UI elements and local SVG icons rather than remote stock images | Audit every uploaded/customer image and all future media; provide contextual alt text or mark decorative media appropriately. |
| 12 | Color Contrast | Shared theme tokens and visible focus styles exist | Run measured WCAG contrast checks in both themes for text, controls, disabled states, alerts and charts. |
| 13 | Keyboard Navigation | Landing page accessibility improvements are documented | Test all interactive controls and flows end-to-end, including signup, login, dashboard, chat and settings. |
| 14 | Button Names | Primary landing actions have visible text; decorative marks are hidden from assistive technology | Audit every icon-only action and form control in the authenticated app for accessible names. |
| 15 | Fake Reviews | No testimonial/review section was found in the landing page source reviewed | Do not add fabricated reviews, customer counts, ratings or endorsements. Verify any future proof before publication. |
| 16 | Unsupported Claims | Landing copy avoids fabricated performance metrics and guarantees in the existing UI/UX audit | Review all marketing copy, agent descriptions, pricing claims and generated content against shipped capabilities. |
| 17 | License Information | Draft page at /licenses | Generate a complete direct/transitive dependency license inventory from the lockfile and retain required notices. |
| 18 | Image Rights | No external landing-page imagery is loaded according to the existing audit | Maintain an asset provenance and permission register for every image, icon, font, logo and customer-provided media. |
| 19 | Local Laws | Draft policies mention local legal review without asserting compliance | Obtain qualified Egyptian legal review and assess applicable privacy, consumer, e-commerce, tax and sector rules for the actual operator and customers. |
| 20 | Secondary Legal Risks | AI limitations, human review and unverified payment integrations are disclosed in draft terms | Complete security, data processing, IP, marketing, billing, consumer protection and incident-response reviews. |

## Verified product context used in the drafts

- The repository uses Next.js 15, Supabase Auth/Database and OpenRouter for Orbita Chat.
- The signup API creates an auth user and records company metadata. The signup UI now requires a terms checkbox and sends policy version fields, but server-side durable consent evidence has not been added.
- Product documentation says invoices are drafts, not certified tax e-invoices.
- WhatsApp delivery, Fawry API collection, automatic InstaPay verification and automatic subscription billing were documented as inactive in the reviewed product baseline.
- The landing page UI/UX audit dated 2026-12-25 documents semantic structure, focus visibility, reduced motion and no external image requests on that page. It explicitly says authenticated routes still need live QA.

## Release gates

1. Complete the operator identity and support contact fields.
2. Have Egyptian counsel review and approve the policy text.
3. Add an immutable server-side consent event store before treating signup consent as auditable evidence.
4. Test the banner in fresh, returning, private-browsing and storage-disabled sessions.
5. Test keyboard, screen reader, mobile, dark and light modes across all public and authenticated flows.
6. Generate dependency license notices and an asset-rights inventory.
7. Verify actual production cookies, network requests, embeds and analytics before publishing final disclosures.

No legal-compliance or WCAG-conformance certification is claimed by this implementation.
