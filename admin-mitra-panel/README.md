# Admin Mitra website and admin panel

Sample website for **Admin Mitra Services Private Limited** with the full admin panel: editable pages, enquiries inbox, employee exit documents, employee portal, department portal with approvals, notifications and document verification. Everything below applies to this site. All names and figures are sample data.

A Node.js and PostgreSQL app. It serves your 14 site pages and an admin panel at `/admin/`.

## What the admin can do

| Area | What you can do |
|---|---|
| Requests | Every quote request and form message is saved. Set status (new, in progress, done, spam), add private notes, search, reply by email, download all as CSV. |
| Pages | Edit any text on any page, one by one, or apply a change to every page. Revert to the original at any time. Edit the search engine title and description. Show, hide and **reorder** sections. **Create brand-new pages** (own address, title, sections, optional footer link, publish or keep as a draft). |
| Added sections | Add new blocks to any page: cards (clients, team, news), lists, questions and answers, or paragraphs. Choose where they appear. Cards can have pictures. |
| Company details | Replace the sample phone, email, address, CIN, team names and so on with real values, on every page at once. |
| Images | Upload pictures (PNG, JPG, WebP, GIF, up to 5 MB) to use in added sections. |
| Design | Change the main and accent colours, choose a font pair, add extra CSS. Applies to every page. |
| Users | Administrators and editors. Editors can change content and answer requests but cannot manage users, settings or the activity log. |
| Settings | Email notification address with a **Send a test email** button, spam question on/off, maintenance mode. |
| Activity | The last 200 changes, with who made them. |
| Exit documents | Administrators only. Four sections: **Overview** (employee record, progress, items needing attention, key dates), **Registration form** (IT-industry exit registration with validation; submitting gives a number like EXIT-2026-0001 and a printable A4 form), **Documents** (the 13 documents to collect, with status, due date from the last working day, issuer, key-details checklist, notes and a draft request email; export to CSV or print) and **Clearance** (13 asset and access sign-offs by IT, Engineering, Delivery, Admin, Finance and HR). The form's PAN, UAN, bank and tenure details appear next to the documents that need them. |

Changes appear on the live site straight away. The original page files in `site/` are never changed, so you can always revert.

## Departments, applications and RBAC

- **Departments** (admin > Departments): each has its own sign-in and dashboard at `/staff/`. A department owns clearance items and/or specific exit documents; the admin can change the mapping at any time. Default departments are created by `node scripts/migrate.js`.
- **Members** join by an invite link, by open sign-up (the admin approves each request), or with a temporary password the admin creates. Sign-up page: `/staff/#/signup/<department-slug>`.
- **Roles**: head (view, edit, approve, upload, manage team), approver (view, edit, approve, upload), member (view, edit, upload), viewer (view only). The admin can do everything.
- **Flow**: employee applies from the portal (Applications tab) > the request reaches every department that owns that document > when all approve it appears under admin > Applications > the admin approves and releases > the employee sees it in Documents and can view or print the auto-filled letter.
- **Uploads**: every application and every department has a file space (PDF, PNG, JPG, Word; 5 MB). Files are stored in `private/workflow/`, not publicly served.
- **Letterhead**: admin > Applications > Letterhead and signature (logo, seal, signature picked from the image gallery or uploaded).
- **Colours**: the floating Colours button switches between palettes on every page.
- **Document details**: for payslips, offer letters, settlement statements and similar, the issuing department or admin fills in the amounts and dates (Application > Document details). Totals and amounts in words are worked out automatically.
- **Verification**: every released document carries a QR code and a code like `AMV-000012-9F3A1C`. Anyone can check it at `/verify/` (it shows only the document type, first name, company and date).
- Optional env: `STAFF_LOGIN_LIMIT`, `PORTAL_LOGIN_LIMIT`.

## Set up

You need Node.js 18 or newer and a PostgreSQL database.

1. Copy `.env.example` to `.env` and fill in `DATABASE_URL` and `SESSION_SECRET`.
2. `npm install --omit=dev`
3. `npm run migrate` (creates the tables)
4. `npm run create-admin` (asks for your email and a password of at least 10 characters)
5. `npm start`, then open `http://localhost:3000/admin/`

### Putting it online

- Put it behind HTTPS (nginx, Caddy, or a host such as Render or Railway). Set `NODE_ENV=production` and `TRUST_PROXY=1`. Without HTTPS the admin login cookie will not be sent.
- Keep the `uploads/` folder on storage that survives restarts (a disk or volume), or uploaded pictures will be lost.
- Back up the database regularly (`pg_dump`) and the `uploads/` folder.
- To get an email for each new request, fill in the `SMTP_` lines in `.env` and set the notification address in Admin > Settings. Requests are saved even without email.

## Replacing the sample details

Open Admin > Company details. The list comes from `data/details.txt`. Type the real value next to each sample and press Save.

## Security notes

- Passwords are stored with bcrypt. Sign in is limited to 10 attempts per 15 minutes per address.
- Every change needs a session token (CSRF) and a same-site check. Cookies are HttpOnly and SameSite strict.
- Text you type in the admin is always saved as plain text, never as HTML, so it cannot add scripts to the site.
- Uploads are checked by file type and by their real content. SVG files are not accepted.
- The admin has a strict content security policy. Public form submissions are limited to 8 per hour per address.
- Please still: use long passwords, give editors only what they need, and keep Node.js and the packages updated (`npm audit`).

## Spam protection

Every form asks the visitor a quick sum ("What is 4 times 7?") before it is sent. The answer is checked on the server, can be used only once and expires after 10 minutes. No outside service is needed. Turn it off in Admin > Settings if you prefer. Submissions are also limited to 8 per hour per address (change with `SUBMIT_RATE_LIMIT`). You can still mark requests as spam in the inbox.

## Check your server

Run `npm run doctor`. It lists anything that still needs fixing: secrets, HTTPS settings, database tables, an administrator account, the uploads folder and the email server.

## Docker (optional)

`docker-compose.yml` starts the app and PostgreSQL together. See the comments at the top of the file. These files could not be run in the place where this project was built, so test them once before relying on them.

## Limits to know

- New pages use the same look as the inner pages (title bar, then your sections). A completely different page layout still needs a developer.
- The design controls change colours, fonts and extra CSS. They do not move the menu, header or footer around.
- Replacement company details cannot contain the characters < > " ' ` \ or &.
- Email alerts need the SMTP lines in `.env`. Without them, requests are only saved in the admin.

## Tests

`npm test` runs 108 checks against an empty PostgreSQL database. Set `DATABASE_URL` to a test database first, because the test clears its tables.

## Folders

- `site/` original pages and assets (kept unchanged)
- `Dockerfile`, `docker-compose.yml` optional container setup
- `admin/` the admin panel pages
- `src/` server code, `scripts/` setup commands, `test/` tests
- `data/details.txt` list of sample company details
- `uploads/` pictures you upload


### About the exit registration data
The registration form stores PAN and UAN in full, and only the last 4 digits of the Aadhaar number and the salary account. It is visible to administrators only. Keep database backups private and turn on disk encryption on your host.

### Numbers issued on submission
The first time the registration is submitted it is given two identifiers that never change afterwards: an application / registration number (`AM-APP-2026-000001`, one number used for both names) and an ID number (`AM-EMP-001001`, also the sign-in name). Numbers already issued in the old format (`EXIT-…`, `AM-EX-…`) keep working and are not renamed. They show on the Overview tab, the registration tab, the receipt and the printed form. There is no employee sign-in screen yet.

### Several employees

The Exit documents tab opens on a list of employees (search by name, code or number). *Add employee* creates a new file; each employee has their own registration, registration and ID numbers, documents, clearance and employee file. Removing an employee deletes their data and attached files.

### Employee portal

Open an employee in *Exit documents* and use the **Employee portal** card to create a private registration link (valid 14 days, stops working once used; *Copy link* or *Email the link*). The employee opens `/portal/#/register/<token>`, fills in the registration form, chooses a password and submits. Their data is saved in the database and appears under **Exit documents > Employee registrations**, where an admin can view, edit and remove it.

After submitting, the employee signs in at `/portal/` with their **ID number** and password. Their dashboard is completely read only: overview with notice countdown and receipt, their registration (PAN and UAN partly hidden), clearance status, and documents. A document appears there automatically when you mark it **Ready** or **Taken** in the Employee file tab, and the attached file becomes downloadable. Pull it back to Pending and it disappears again.

Admins can **suspend** an account (the employee is signed out at once and cannot sign in), **activate** it again (the dashboard returns, still read only), **reset the password** (a one-time temporary password is shown to you), or remove the employee. For employees HR registered itself, *Create sign-in* gives them a password.

Optional `.env` settings: `PORTAL_LOGIN_LIMIT` (sign-in attempts per 15 minutes per IP, default 10) and `PORTAL_INVITE_LIMIT`. Employee sessions last 2 hours and use their own cookie.

### Employee file

The **Employee file** tab lists every document in an employee's file (offer letter, appointment letter, payslips, increment letters, exit documents and more) with a status of Pending, Ready, Taken or N/A, plus dates and a reference. Attach a PDF, PNG, JPG or Word file (5 MB) to any item; files are kept in `private/employee-file/`, which is not served publicly and is excluded from git. Items that are ready can be emailed (needs the SMTP lines in `.env`; otherwise use *Open in my mail app*) or printed. *Print statement* gives a one-page list of what is taken and what is left.

## Enhancements in this version

- **Application insights** on the admin dashboard: status mix, 30-day trend, per-department workload, most requested documents, average days to release.
- **Applications screen**: search, department filter, **Export CSV**, and **Issue to several** (create the same application for many employees at once).
- **Email on release**: when SMTP is configured in Settings, the employee gets an email when a document is released.
- **PDF**: every document preview has "Print or save as PDF" (use the browser's Save as PDF; the file name is set from the document and reference).
- **Public site**: scroll progress bar, back-to-top button, an FAQ section (sample text, edit in `enhance.js`), and icons on headings.

## Dark mode, notifications, sign-off and phones

- **Dark mode:** the round button above the Colours button switches light and dark on the admin, employee and department apps. The choice is remembered per browser. Printed documents always stay white.
- **Notifications:** a bell shows updates for each audience. Departments are told about new applications, the administrator when an application is ready for release, and employees when an application is returned or released. Run `node scripts/migrate.js` once to add the `notifications` table.
- **Approval sign-off:** a released document lists the departments that approved it, with the date, above its verification code. The signatory's signature image and company seal are set under Applications, Letterhead and signature.
- **Phones:** the admin menu becomes a scrolling bar, tables scroll sideways, and the employee and department headers wrap.

## Reporting manager approval before release

Every document now also needs approval from the employee's **reporting manager**. The full chain is: the departments that handle the document (HR for letters, Finance for payroll documents, and so on), the reporting manager, and finally the administrator. Nothing reaches the employee until all of them have approved, and the administrator can no longer skip a missing approval.

- New installs include a **Reporting Managers** department marked "Required for every document". Add each manager as a member of it (sign-up link or invite).
- On an existing install, create a department called Reporting Managers under Departments and tick **Required for every document**. Open applications get the manager step added too.
- If a manager has no account, the administrator can record their approval on the application screen, with a note.
- Run `node scripts/migrate.js` when upgrading.
