# Offer letters

All names, addresses and clauses are sample text. Have your lawyer review the terms before real use.

## Who does what
| Step | Who | Where |
|---|---|---|
| Prepare and edit the letter | HR (department panel, "Offer letters" tab) or admin | Admin panel > Offer letters |
| Send for approval | HR or admin | Editor, "Send for approval" |
| Approve or return with a note | Admin only (permission `offers.approve`) | Editor |
| Send to the candidate | HR or admin, once approved | "Send to candidate": by email or by link |
| Accept or decline | The candidate, on a private page `/offer/#token` | No sign-in; typed full name is the signature |

Admins are notified in the bell when an offer needs approval, is sent, or the candidate answers. HR is notified when an offer is approved or returned, and when the candidate answers.

## Editing as many times as needed
Every save creates a new version (v1, v2, v3...) kept in the database with who saved it and a short change note. You can restore any older version into the editor and save it again. Saving a pending, approved or sent letter puts it back to Draft so the change is approved again. If it was already sent, the candidate keeps seeing the version you sent until you send the new one, and cannot answer until then. The same link keeps working.

Accepted, declined and withdrawn offers are frozen. Use Duplicate to start a new draft from them.

## Templates
Twelve designs: Classic, Modern sidebar, Formal boxed, Executive navy, Elegant bordered, Corporate band, Tech gradient, Royal crest, Minimal mono, Swiss grid, Sunrise warm and Legal formal. Each letter has: a two-paragraph opening, a key-terms table, Annexure A (salary with a plain-language explanation under each component, monthly and yearly amounts, CTC in words), a role and responsibilities annexure, 16 detailed numbered clauses (probation, pay and tax, variable pay, transfer and remote work, leave, confidentiality, IP, conflict of interest, background checks, DPDP data protection, conduct and POSH, notice and exit, entire agreement, acceptance, governing law), benefits, documents to bring, a numbered "What happens next" list, and an acceptance block. Every part is editable or removable. Each prints to A4 with "Print or save as PDF". The salary annexure shows monthly and yearly amounts, total CTC and the amount in words (Indian system).

## Email
Email needs the SMTP lines in `.env`. Without SMTP, choose "Get a link" and share it yourself. The link holds a 32-character random token; anyone with it can read and answer the offer, so send it only to the candidate. Pages under `/offer/` are hidden from search engines.

## Settings
"Letter settings" holds the default company, address, signatory and how many days an offer stays valid.
