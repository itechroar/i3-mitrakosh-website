# Employee ID cards

Admin: **People > ID cards**. Employee: **Dashboard > ID card** tab.

## How it works
1. The employee registers through the invite link. The form now has a **Photo and signature** section. Both are required.
2. HR opens **ID cards**. Every registered employee with both files appears under *Ready for a card*.
3. HR generates the card (one by one or "Generate all ready"). The card data is copied from the registration: name, employee code, ID number, designation, department, company, joining date, blood group, emergency contact, work email. Nothing is typed by hand.
4. The card starts as **Waiting for approval**. A person with the *Approve, return and revoke ID cards* permission reviews the front and back, can change the template or the valid-until date, and then:
   - **Approve and publish**: the card appears on the employee dashboard at once and the employee gets a notification.
   - **Return for correction**: the employee is told what to fix (for example a clearer photo), uploads a new file, and the card goes back for approval.
   - **Revoke** (after publishing): the card disappears from the dashboard and stops verifying.
5. Published cards can be printed from the dashboard (both sides, standard CR80 size 85.6 x 54 mm; use "Save as PDF" in the print dialog).

## Templates
Corporate blue, Modern minimal, Executive dark (portrait) and Classic landscape. The default is chosen on the ID cards page; each card can use a different one while reviewing. Valid years, office address and helpline (printed on the back) are set on the same page.

## Photo and signature rules
| | Photo | Signature |
|---|---|---|
| Type | JPEG or PNG | JPEG or PNG |
| File size | 15 KB to 2 MB | 2 KB to 500 KB |
| Pixels | at least 300 x 375, at most 4500 x 6000 | at least 200 x 60, at most 2400 x 1200 |
| Shape | portrait 4:5 (35 x 45 mm passport size) | wide, between 3:2 and 6:1 |
The browser checks first for quick feedback. The server checks again by reading the file itself (real PNG or JPEG header, size, undamaged ending), so renaming another file type does not get past it. Files are stored outside the public folder under random names and are shown only to the owner and to staff with ID card access. The photo and signature are locked once a card is published.

## Permissions
`idcards.view` (see), `idcards.manage` (generate, edit, replace files, delete drafts), `idcards.approve` (approve, return, revoke). HR manager gets *manage*; the Administrator has all. Keeping *approve* separate lets you require a second person to check cards.

## Public check
Each card has a code like `I3C-XXXXXXXXXX` (printed on the back, and in the QR code). The public Verify page shows only "Employee ID card", first name and last initial, company and whether the card is valid. No photo or contact details.

## Employee sign-in and registration checks
- Password: at least 10 characters with upper case, lower case and a number; no spaces; not a common password; may not contain the employee's name, code, ID number or email.
- Five wrong passwords lock the account for 15 minutes. The error message is the same for unknown ID, wrong password and locked account.
- Employees can change their password (Account tab). Other signed-in devices are signed out.
- Registration checks: names, emails and mobile numbers in strict formats, PAN, UAN, IFSC, age 18 to 80, date order checks, photo and signature validation.
- HR reset and re-activate also clear any lock.

Sample data only. Review the card wording and the retention of photos with your own legal advisor (photos are personal data under the DPDP Act).

## More templates
There are eight templates: Corporate, Modern, Landscape, Minimal, Ocean, Sunset, Graphite and Royal. Pick the default on the ID cards page; you can still change it for one person while reviewing.
