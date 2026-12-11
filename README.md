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
