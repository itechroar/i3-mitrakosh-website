# Compliance and security audit: I3 Mitrakosh, Admin Mitra, NGO Mitra

Scope: the three public websites and the three admin panels (CMS, employee portal, staff portal, verify page).
Prepared as a working audit, **not legal advice**. All legal text is a draft with sample details. Have a qualified Indian lawyer review it before go-live.

## 1. Where the law stands (13 December 2026)

| Law | Status | What it means for these sites |
|---|---|---|
| DPDP Act 2023 | Passed. DPDP Rules 2025 notified 13 Nov 2025 | Data Protection Board rules are live. Consent Manager rules start 13 Nov 2026. **Notice, consent, safeguards, breach intimation, retention, erasure and rights duties start 13 May 2027.** Build for them now. |
| IT Act 2000 s.43A and SPDI Rules 2011 | In force | Reasonable security practices and a published privacy policy with a grievance officer. |
| CERT-In Directions 2022 | In force | Report cyber incidents within 6 hours. Keep logs 180 days. |
| Consumer Protection Act 2019 and E-Commerce Rules 2020 | In force | Refund and cancellation terms, seller details and a grievance officer must be shown. |
| GST rules | In force | Tax invoice or credit note for every refund. |

## 2. Gap register

Status: **Fixed** means done in the code in this release. **Client** means the client must supply a fact or take an action.

| # | Gap found | Risk | Fix | Status |
|---|---|---|---|---|
| 1 | I3 privacy and terms pages were placeholder drafts with a fake email | High | Full privacy policy (12 sections) and terms (17 sections) written for each business type. Covers DPDP roles, data table, purposes, recipients, transfers, retention, security, children, rights, grievance officer | Fixed |
| 2 | No refund and cancellation policy | High (consumer law) | New page on all three sites, written per business type (NGO version excludes donations). 7-working-day refund timeline, GST credit note | Fixed |
| 3 | No cookie policy | Medium | New cookie policy listing every cookie and storage item by name, purpose and lifetime | Fixed |
| 4 | No cookie or consent banner | High | Banner with equal-weight Allow all, Necessary only and Choose buttons. Shown once per visitor, not on every page. Choice stored with version and date. Reopen any time from the footer "Cookie settings" link | Fixed |
| 5 | Forms collected personal data with no consent | High (DPDP s.6) | Unticked consent box with a link to the notice and a withdrawal route, added to every form. Server refuses the form without it and stores the date and notice version as proof | Fixed |
| 6 | Google Fonts loaded from Google servers on every page (sends visitor IP to Google, no consent) | Medium | All fonts now self-hosted (SIL Open Font License). No request goes to Google. CSP no longer allows Google font hosts | Fixed |
| 7 | Google Maps iframe on the I3 contact page loaded for every visitor | Medium | Map now loads only after the visitor allows "embedded content", with an "Open in Google Maps" link as the alternative | Fixed |
| 8 | No grievance officer section | High (SPDI Rules, DPDP) | Named officer section with 48-hour acknowledgement and one-month resolution, then the Data Protection Board. **Client must name a real person** | Fixed (Client: name) |
| 9 | No retention limit, enquiries kept forever | Medium | Daily purge: enquiries 12 months, job applications 6 months, IP addresses cleared after 180 days, audit log 180 days. Also `node scripts/purge.js`. Periods set in `.env` | Fixed |
| 10 | No way to answer access or erasure requests | Medium | Admin API: export all records for an email, erase all records for an email. Both logged | Fixed (API; no screen yet) |
| 11 | Legal links hard to find; footer "Terms of use" only | Low | Footer "Legal" column: privacy, terms, refund, cookies, grievance officer, cookie settings | Fixed |
| 12 | Email and phone accepted in any format | Medium (bad data, spam, injection) | One strict rule set in browser and server: RFC-style email (lower-cased, no double dots, 254 max), Indian mobile (10 digits starting 6-9, +91 or 0 prefix removed, repeated digits refused, stored as +91XXXXXXXXXX), names (letters only, no markup). Applied to site forms, admin users, staff sign-up, employee records, send-by-email | Fixed |
| 13 | Cross-site request forgery | High | Every state-changing API call must come from the site's own origin (Origin, Referer or Fetch Metadata check), must be JSON or an upload (plain HTML forms are refused), admin and staff also need a per-session token, cookies are SameSite=Strict and HttpOnly | Fixed |
| 14 | Cross-site scripting | High | Strict Content Security Policy (admin and portals: scripts from this site only, no inline scripts). Script tags and HTML in form text are refused. Output is escaped. CSV export neutralises formulas. Company details block `<>"'` characters | Fixed |
| 15 | Prototype pollution, oversized or deep JSON, API flooding | Medium | Dangerous keys stripped, depth capped, body size limits, 600 requests per minute per address on the API plus tighter login and form limits | Fixed |
| 16 | Missing browser security headers | Medium | HSTS in production, Permissions-Policy (camera, microphone, location and others off), Referrer-Policy, same-origin resource policy, nosniff, frame-ancestors | Fixed |
| 17 | Third-party tracking tools | Info | Audited: **none present** (no analytics, pixels, chat widgets, reCAPTCHA, ads). The consent banner is built to gate analytics and marketing scripts if the client adds any later | Fixed |
| 18 | Legal pages not editable by the client | Low | Each section is separate on the page, so the existing page editor can change wording | Fixed |

## 3. Third-party inventory

| Tool | Used? | Notes |
|---|---|---|
| Google Analytics / Tag Manager | No | Add only behind the "analytics" consent category |
| Meta pixel, LinkedIn insight, ads | No | Needs the "marketing" category |
| Google Fonts | **Removed** | Now self-hosted |
| Google Maps | Only after consent (I3 contact page) | Disclosed in the privacy and cookie policies |
| reCAPTCHA | No | The spam check is a built-in question |
| Hosting, database, email sending | Yes, client's providers | Sample names in the policies. Sign a data processing agreement with each |
| GitHub Pages (demo site only) | Demo only | Not for the client's live site |

## 4. What the client must do before go-live

1. Replace every sample value: company name, CIN, GSTIN, registered address, phone, email, officer name and email, city for arbitration, hosting and email providers (edit `details.txt` or the Company details screen).
2. Name a real grievance officer and monitor that mailbox.
3. Have a lawyer read the four policies and adjust the liability, indemnity, arbitration and refund terms to the real business.
4. Host in India if possible and fill in the real hosting region. Sign DPAs with the hosting and email providers.
5. Set `NODE_ENV=production`, a long random `SESSION_SECRET`, HTTPS, `TRUST_PROXY=1` behind a proxy, and (if the site is on another domain) `ALLOWED_ORIGINS`.
6. Schedule `node scripts/purge.js` daily if the server is not kept running.
7. Write down a breach plan: who decides, who tells CERT-In within 6 hours, who tells the affected people and the Data Protection Board. Keep logs 180 days.
8. Before 13 May 2027: confirm notice wording against the final Rules, add a Hindi or other scheduled-language copy of the notice if you serve those users, and decide whether a Consent Manager is needed.
9. If any analytics or advertising tool is added later, load it only through the consent system (`<script type="text/plain" data-consent="analytics" src="...">`) and update the policies.

## 4a. Things to check on the real server

- Run `npm audit` and keep Node and packages updated.
- Back up the database, encrypt backups, and keep them 35 days or less as the policy states.
- Limit database and server access to named people and turn on two-step sign-in at the host.
- Test the contact form, the consent box, the banner and the erase request once on the live domain.

## 5. Not covered

Payment gateway terms (no payments are taken on these sites), a Hindi translation, children's data flows (the sites say they are not for under-18s), and any custom data the client adds later.
