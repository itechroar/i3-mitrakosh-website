# I3 Mitrakosh Infotech website

Website and admin panel for I3 Mitrakosh Infotech Private Limited. All company details and figures are sample data; replace them before publishing.

| Folder | What it holds |
| --- | --- |
| `admin-panel/` | Node.js, Express and PostgreSQL app that serves the site and the admin panel (pages, requests, images, design, users, exit and clearance). Start with its `README.md`. |
| `static-site/` | The plain HTML, CSS and JavaScript site, ready to upload to any web host. |
| `generator/` | Python scripts that generate the pages (`rebuild.sh`). Only needed to change the design in code. |

Quick start for the admin app: `cd admin-panel && cp .env.example .env`, fill in `DATABASE_URL` and `SESSION_SECRET`, then `npm install && npm run migrate && npm run create-admin && npm start`.

## Screenshots (sample data)

| Admin dashboard | Admin: employee page |
|---|---|
| ![Admin dashboard](docs/screenshots/admin-dashboard.png) | ![Admin employee](docs/screenshots/admin-employee.png) |

| Employee sign-in | Employee dashboard |
|---|---|
| ![Portal sign-in](docs/screenshots/portal-sign-in.png) | ![Portal dashboard](docs/screenshots/portal-dashboard.png) |

The admin panel and employee portal need Node.js and PostgreSQL (see `admin-panel/README.md`); GitHub Pages serves only `static-site/`.

## Live demo (GitHub Pages)

`static-site/demo/` is a read-only copy of the admin panel and employee dashboard that runs in the browser on sample data (no server, nothing saved): `/demo/`, `/demo/admin/`, `/demo/portal/`.

## Downloads

Ready-made packages are in the [`downloads/`](downloads/) folder:

- `I3-Mitrakosh-Website-with-Admin.zip`: website plus the Node.js and PostgreSQL admin panel, departments, employee portal and verification page.
- `I3-Mitrakosh-Website.zip`: the static website only.

## Sister sites: Admin Mitra and NGO Mitra

Two more sample websites built the same way, each with its own fonts, colours and drawn illustrations. They are live next to the demo (`/admin-mitra/` and `/ngo-mitra/` on GitHub Pages) and the zips are in `downloads/`. Rebuild them with `python3 generator/sites/build.py` (sources in `generator/sites/`).

Each sister site also has its own copy of the full admin panel (pages editor, enquiries inbox, exit documents, employee portal, department approvals, notifications, verification), branded for that site with its own default colours and ID prefixes:

- `admin-mitra-panel/` and `downloads/Admin-Mitra-Website-with-Admin.zip`
- `ngo-mitra-panel/` and `downloads/NGO-Mitra-Website-with-Admin.zip`

Run one the same way as `admin-panel/` (see the README inside): `npm install`, set `DATABASE_URL` and `SESSION_SECRET`, `npm run migrate`, `npm run create-admin`, `npm start`. Each needs its own PostgreSQL database. `generator/sites/make_clone.py` regenerates the panels from `admin-panel/`.

## Legal compliance and security (December 2026)

See `docs/COMPLIANCE-AUDIT.md` for the gap register. Every site now has a privacy policy, terms, refund and cancellation policy, cookie policy, a consent banner, consent tick-boxes on forms, self-hosted fonts and no third-party trackers. Email, Indian mobile and name checks run in the browser and again on the server. The admin API refuses cross-site requests and markup in form text. The legal text is a draft with sample details: fill in real details and have a lawyer review it before go-live.

## Roles and access

The admin panel uses role-based access control: built-in and custom roles, checked on the server for every request. See `docs/RBAC.md`.

Employee ID cards (templates, photo and signature, approval, employee dashboard): see `docs/ID-CARDS.md`.

Notice period and automatic dashboard lock after the last working day: see `docs/NOTICE-PERIOD.md`.
Offer letters (templates, approval, email or link, versions): see `docs/OFFER-LETTERS.md`.
IT roles (catalogue that shapes exit and employment letters): see `docs/IT-ROLES.md`.
Photo slots for the home and inner pages: see `docs/PHOTOS.md`.
