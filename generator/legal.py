"""Legal page content for the three sites. One source, rendered into each site's markup.
All company names, addresses and officer details come from the cfg dict and are sample values to replace.
This is a working draft prepared for review by the client's own lawyer; it is not legal advice."""

def ul(items): return '<ul>' + ''.join(f'<li>{i}</li>' for i in items) + '</ul>'
def table(head, rows):
    return '<div class="lt-wrap"><table class="lt"><thead><tr>' + ''.join(f'<th>{h}</th>' for h in head) + '</tr></thead><tbody>' + ''.join('<tr>' + ''.join(f'<td>{c}</td>' for c in r) + '</tr>' for r in rows) + '</tbody></table></div>'

def fill(s, c):
    for k, v in c.items():
        s = s.replace('[[' + k + ']]', str(v))
    return s

def privacy(c):
    k = c['kind']
    portal_rows = {
        'software': ('Employee and staff portals (only if you are one of our team or a former team member)', 'Name, work and personal contact details, address, emergency contact, bank account for final settlement, nominee details, documents you upload', 'Managing employment and exit formalities, issuing letters and certificates'),
        'backoffice': ('Client and employee portals (only if you are a client user or an employee we handle for a client)', 'Name, contact details, employee identifiers, salary and statutory details your employer shares with us', 'Running payroll, HR and compliance work that the client has asked us to do'),
        'ngo': ('Member and staff portals (only if you use our software on behalf of an NGO)', 'Name, work email, role, and the donor, volunteer or beneficiary records your NGO enters', 'Providing and supporting the software your NGO has subscribed to'),
    }[k]
    S = []
    S.append(('About this policy', f'''<p>[[company]] ("we", "us") runs this website and decides why and how the personal data described here is used. Under the Digital Personal Data Protection Act, 2023 ("DPDP Act") we are the <strong>Data Fiduciary</strong>. You are the <strong>Data Principal</strong>. This policy also serves as the privacy policy required by the Information Technology Act, 2000 and the rules made under it.</p><p>It applies to this website, our contact and enquiry forms, our email and phone contact, and the portals listed below. It was last updated on [[effective]] (version [[version]]). Earlier versions are available on request. We can provide this notice in Hindi or another language listed in the Eighth Schedule to the Constitution; write to [[email]].</p>'''))
    S.append(('What personal data we collect and why', table(['Where it comes from', 'What we collect', 'Why we use it'], [
        ('Contact, enquiry and quote forms', 'Name, email address, phone number, company, your message and the choices you make in the form (for example service or budget)', 'To reply to you and to prepare the proposal or answer you asked for'),
        ('Job applications (if a careers form is shown)', 'Name, contact details, resume or portfolio link, and anything you include in your message', 'To assess your application and contact you about it'),
        (portal_rows[0], portal_rows[1], portal_rows[2]),
        ('Security and technical logs', 'IP address, browser type, date and time of requests, and the page requested', 'To keep the website secure, prevent spam and abuse, and investigate incidents'),
        ('Your browser (stored on your device)', 'Your cookie choice and display preferences', 'To remember your choices. See the cookie policy'),
    ]) + '<p>We do not ask for sensitive details such as passwords, card numbers, health records, caste, religion or political views through the website forms. Please do not include them in free-text boxes. We collect only what is needed for the purpose stated above.</p>'))
    S.append(('Our basis for using your data', '''<p>We use your data in one of two ways permitted by the DPDP Act:</p>''' + ul([
        '<strong>Your consent.</strong> We ask you to tick an unticked box, beside a clear statement, before any form is sent. Consent is free, specific, informed and given for the purpose shown next to the box.',
        '<strong>Certain legitimate uses.</strong> For example, replying to a request you made voluntarily and have not asked us to stop, complying with a law or court order, keeping the records a law requires, and, for our own team, purposes related to employment.',
    ]) + '<p>We keep a record of when and how you gave consent, including the version of this policy that applied.</p>'))
    S.append(('Withdrawing consent', '''<p>You can withdraw consent as easily as you gave it. Write to [[email]] with the subject "Withdraw consent", or use the Cookie settings link in the footer for browser choices. After you withdraw, we stop using your data for that purpose and erase it, unless a law requires us to keep it. Withdrawal does not affect what we did lawfully before. If a service depends on the data, we will tell you what will stop working.</p>'''))
    S.append(('Who receives your data', '''<p>We do not sell personal data and we do not share it with advertisers. We use a small number of service providers (Data Processors) who handle data only on our instructions, under a written contract, with security obligations:</p>''' + table(['Provider', 'What they do', 'Data they handle'], [
        ('[[host]]', 'Hosts the website, the admin panel and the database', 'Everything submitted through the website'),
        ('[[mailer]]', 'Delivers email notifications and replies', 'Your name, email address and message'),
        ('Google LLC (Google Maps), only if you press "Load" on an embedded map', 'Shows an interactive map', 'Your IP address and browser details. This happens only after you choose to load the map'),
    ]) + '<p>We may also disclose data where a law, court or government authority requires it, or to our professional advisers under a duty of confidence.</p>'))
    S.append(('Transfers outside India', '''<p>Our website and database are hosted in [[host_region]]. If we ever transfer personal data outside India, we will do so only to countries or territories that the Central Government has not restricted, and we will update this policy first.</p>'''))
    S.append(('How long we keep your data', table(['Data', 'How long'], [
        ('Enquiries and quote requests', '[[ret_enq]] months after our last contact with you, then erased'),
        ('Job applications', '[[ret_job]] months after the role closes, then erased, unless you ask us to keep your profile longer'),
        ('Server and security logs including IP addresses', 'Up to 180 days, then erased'),
        ('Portal and employment records', 'For as long as the relationship lasts and for the period that tax, labour, company and other laws require after that'),
        ('Backups', 'Up to 35 days, after which erased data leaves the backups'),
    ]) + '<p>When the purpose is over and no law requires us to keep the data, we erase it or make it anonymous.</p>'))
    S.append(('How we protect your data', ul([
        'Connections to the website and admin panel use HTTPS.',
        'Staff sign in with individual accounts. Passwords are stored only as salted hashes.',
        'Access is limited by role, and important actions are written to an audit log.',
        'Forms are protected against spam and automated misuse, and the system limits repeated attempts.',
        'Uploaded files are kept outside the public web folder and are served only to people who are allowed to see them.',
    ]) + '''<p>If a personal data breach occurs, we will inform each affected person and the Data Protection Board of India as the law requires, and we will report the incident to CERT-In within the time the law sets. The message will say what happened, which data was involved, what we have done and what you can do.</p>'''))
    S.append(('Children', '''<p>This website is for adults and organisations. We do not knowingly collect personal data of anyone under 18. If a parent or lawful guardian tells us that a child has sent us data, we will erase it. If we ever need a child's data, we will first obtain verifiable consent from the parent or lawful guardian, and we will not track children or show them targeted advertising.</p>'''))
    S.append(('Your rights', '''<p>Under the DPDP Act you have the right to:</p>''' + ul([
        '<strong>Access</strong> a summary of the personal data we hold about you, what we have done with it, and who we have shared it with.',
        '<strong>Correct, complete or update</strong> your data.',
        '<strong>Erase</strong> your data when it is no longer needed for the purpose, or when you withdraw consent, unless a law requires us to keep it.',
        '<strong>Get your grievance addressed</strong> by us and then, if you are not satisfied, by the Data Protection Board of India.',
        '<strong>Nominate</strong> another person to exercise your rights if you die or become unable to do so.',
    ]) + '<p>To use a right, write to [[email]] from the address you used with us. We may ask for details to confirm it is you, and we will reply within 30 days. Please give accurate information, and do not make false or frivolous complaints. The Act asks the same of every Data Principal.</p>'))
    S.append(('Grievance officer', '''<p>If you have a concern about your data, or about how we handled a request, please contact:</p><p><strong>[[officer]]</strong>, [[officer_title]]<br>[[company]], [[address]]<br>Email: <a href="mailto:[[officer_email]]">[[officer_email]]</a><br>Phone: [[phone]] (Monday to Friday, 10:00 am to 6:00 pm)</p><p>We acknowledge every complaint within 48 hours and aim to resolve it within one month. If we have not resolved it to your satisfaction, you may complain to the Data Protection Board of India.</p>'''))
    S.append(('Changes to this policy', '''<p>When we change how we use personal data, we will update this page, change the version and date, and ask for fresh consent where the law requires it. Material changes will be shown on the website before they take effect.</p>'''))
    return S

def terms(c):
    k = c['kind']
    S = []
    S.append(('Agreement and eligibility', '''<p>These terms are a legal agreement between you and [[company]] ("we", "us") for the use of this website and our services. By using the website you accept them. If you use it for a business, you confirm that you can bind that business. You must be at least 18 years old and capable of entering into a contract under the Indian Contract Act, 1872.</p>'''))
    S.append(('What we offer', {'software': '<p>[[company]] provides software development, websites, mobile apps, ERP and CRM systems, automation and support services. Information on this website is general and is not an offer capable of acceptance. A project, product or support plan starts only when both sides sign a written proposal, work order or agreement ("Order"). If an Order conflicts with these terms, the Order prevails for that work.</p>',
        'backoffice': '<p>[[company]] provides payroll, HR, compliance, document and purchase support services to businesses. Information on this website is general and is not an offer capable of acceptance. A service starts only when both sides sign a written proposal, plan or agreement ("Order"). If an Order conflicts with these terms, the Order prevails for that service.</p>',
        'ngo': '<p>[[company]] provides software and support to non-profit organisations for donations, receipts, grants, volunteers, programmes and reports. Information on this website is general and is not an offer capable of acceptance. A subscription starts only when both sides accept a written plan or agreement ("Order"). If an Order conflicts with these terms, the Order prevails.</p>'}[k]))
    S.append(('Using the website', '<p>You agree to use the website lawfully. You must not:</p>' + ul(['attempt to gain unauthorised access to the website, the admin panel or any account, or interfere with its working, which can be an offence under the Information Technology Act, 2000;', 'send malware, scrape the site in bulk, or overload it;', 'submit false, misleading or unlawful content, or personal data of someone else without their permission;', 'use our name, logo or content in a way that suggests we endorse you.'])))
    S.append(('Fees, invoices and taxes', '''<p>Fees are stated in the Order. They are in Indian rupees and exclude GST and other taxes unless the Order says otherwise. We issue tax invoices as the GST law requires. Payment is due by the date on the invoice. We may pause work on an overdue invoice after written notice. Cancellations and refunds are covered in our <a href="[[refund_page]]">Refund and cancellation policy</a>, which forms part of these terms.</p>'''))
    S.append(('Intellectual property', '''<p>The content of this website, including text, design, logos and illustrations, belongs to [[company]] or its licensors and is protected by Indian copyright and trade mark law. You may view and share pages for personal or internal business use. Ownership of work created for you is set out in the Order. Unless the Order says so, we keep ownership of our pre-existing tools, libraries and know-how and give you a licence to use them as part of the deliverable.</p>'''))
    S.append(('Your data and our role', '<p>We use personal data from this website as described in our <a href="[[privacy_page]]">Privacy policy</a>.</p>' + {'software': '<p>If we process personal data for you while building or supporting your systems, you are the Data Fiduciary and we are your Data Processor. We will process it only on your documented instructions, under a data processing clause in the Order, with reasonable security safeguards, and we will help you meet your own duties under the Digital Personal Data Protection Act, 2023.</p>',
        'backoffice': '<p>When we handle employee, vendor or customer data for a client, the client is the Data Fiduciary and we are its Data Processor. We process it only on the client\'s written instructions, under a data processing clause in the Order, with reasonable security safeguards, and we help the client meet its duties under the Digital Personal Data Protection Act, 2023. The client remains responsible for having a lawful basis, and for giving notice and obtaining consent from its own employees and contacts where needed.</p>',
        'ngo': '<p>When an NGO enters donor, volunteer, beneficiary or staff data into our software, that NGO is the Data Fiduciary and we are its Data Processor. We process it only on the NGO\'s instructions, under a data processing clause in the Order, with reasonable security safeguards. The NGO is responsible for its own notices and consents, and for the registrations, receipts and reports required under laws such as the Income-tax Act (Sections 12A and 80G) and, where applicable, the Foreign Contribution (Regulation) Act, 2010. We do not collect donations ourselves and are not a charity.</p>'}[k]))
    S.append(('Confidentiality', '''<p>Each side will keep the other's non-public business information confidential, use it only for the Order, and protect it with the care it uses for its own. This does not apply to information that is public, already known, independently developed, or that the law requires us to disclose.</p>'''))
    S.append(('Third-party links and services', '''<p>This website may link to or load content from other companies. We do not control them and are not responsible for their content or privacy practices. Their own terms apply when you use them.</p>'''))
    S.append(('Disclaimers', '''<p>The website is provided "as is" and "as available". We try to keep it accurate and available, but we do not promise it will be error-free or uninterrupted. Nothing on it is legal, tax, financial or professional advice. Please check requirements with your own adviser. Express warranties, if any, are only those in the Order.</p>'''))
    S.append(('Limit on liability', '''<p>To the extent the law allows, we are not liable for indirect, incidental or consequential loss, or for loss of profit, revenue, data or goodwill. Our total liability for any claim connected with an Order is limited to the fees you paid for the service that caused the claim in the twelve months before the claim arose. Nothing in these terms limits liability that cannot be limited by law, including for fraud or wilful misconduct.</p>'''))
    S.append(('Indemnity', '''<p>You will compensate us for losses, claims and reasonable costs arising from your unlawful use of the website, your breach of these terms, or content or data you give us that you had no right to give.</p>'''))
    S.append(('Suspension and ending', '''<p>We may suspend or end access to the website if you break these terms or the law. Either side may end an Order as it says. Clauses on payment, intellectual property, confidentiality, liability and disputes continue after the Order ends.</p>'''))
    S.append(('Electronic communication and records', '''<p>You agree that we may contact you and give notices by email and through the website. Electronic records and electronic signatures are valid for these terms and for Orders, as recognised by the Information Technology Act, 2000.</p>'''))
    S.append(('Events beyond our control', '''<p>Neither side is liable for delay or failure caused by events outside its reasonable control, such as natural disaster, war, strike, government order, power or network failure, or failure of a major public cloud or telecom provider. The affected side will tell the other promptly and resume as soon as it can.</p>'''))
    S.append(('Governing law and disputes', '''<p>These terms are governed by the laws of India. The parties will first try to settle any dispute by discussion within 30 days of a written notice. If that fails, the dispute will be referred to a sole arbitrator appointed by agreement, or, failing that, as the Arbitration and Conciliation Act, 1996 provides. The seat and venue will be [[city]], the language will be English, and the award will be final and binding. Subject to that, the courts at [[city]] have exclusive jurisdiction.</p>'''))
    S.append(('Complaints and notices', '''<p>For a complaint about the website, its content or a service, write to our grievance officer, [[officer]] ([[officer_title]]), at <a href="mailto:[[officer_email]]">[[officer_email]]</a> or [[address]]. We acknowledge within 48 hours and aim to resolve within one month. If you believe content on the website infringes your rights, send the details to the same address.</p>'''))
    S.append(('General', '''<p>If a part of these terms is found invalid, the rest continues. These terms and the Order are the whole agreement for the matter they cover. You may not transfer your rights without our written consent. A delay in enforcing a right is not a waiver of it. We may update these terms by changing this page and its date; continued use after a change means you accept it. Last updated on [[effective]] (version [[version]]).</p>'''))
    return S

def refund(c):
    k = c['kind']
    S = []
    if k == 'software':
        S.append(('Who this applies to', '<p>This policy applies to fees you pay to [[company]] for projects, products, subscriptions and support plans. The signed Order controls. If it says something different, the Order prevails.</p>'))
        S.append(('Cancelling a project', table(['When you cancel', 'What you get back'], [
            ('Before work starts', 'Full refund of any advance, less bank or payment-gateway charges that we cannot recover'),
            ('After work starts but before a milestone is delivered', 'Refund of the unused part of the advance, after we deduct the work done to the date of cancellation, charged at the Order\'s rates'),
            ('After a milestone is delivered and accepted', 'No refund for that milestone. Later milestones that have not started are not charged'),
            ('Third-party costs already bought for you (domains, licences, hosting, app store fees)', 'Not refundable, because we cannot recover them from the supplier'),
        ])))
        S.append(('Subscriptions and support plans', ul(['You may cancel at any time by written notice. Cancellation takes effect at the end of the period already paid.', 'We do not refund a period that has started, except where we failed to provide the service as agreed.', 'We will remind you by email before a yearly plan renews, so you can cancel first.'])))
        S.append(('If something is wrong', '<p>If a deliverable does not match the agreed specification, tell us in writing within the acceptance period in your Order. We will fix it free of charge. If we cannot fix it within a reasonable time, we will refund the fee for the affected part.</p>'))
    elif k == 'backoffice':
        S.append(('Who this applies to', '<p>This policy applies to fees you pay to [[company]] for payroll, HR, compliance, document and purchase services. The signed Order controls. If it says something different, the Order prevails.</p>'))
        S.append(('Cancelling a service', table(['When you cancel', 'What you get back'], [
            ('Before onboarding starts', 'Full refund of any setup fee or advance, less bank or payment-gateway charges that we cannot recover'),
            ('During onboarding', 'Refund of the setup fee minus the work already done, at the rates in your Order'),
            ('Monthly plans after go-live', 'Give 30 days\' written notice. Fees are payable until the notice ends. The month in which you cancel is not refunded, and any advance beyond the notice period is returned'),
            ('Statutory filings already made on your behalf', 'Not refundable. Government fees, penalties and interest are not ours to refund'),
        ])))
        S.append(('Mistakes on our side', '<p>If we miss a filing deadline or make an error that we are responsible for, we will correct it at our cost and, where the Order says so, bear the late fee or interest that results. Tell us as soon as you notice and send us the details.</p>'))
    else:
        S.append(('Who this applies to', '<p>This policy applies to subscription and service fees you pay to [[company]] for the software and support. It does <strong>not</strong> cover donations: [[company]] does not collect donations. If you gave a donation to an NGO through a page built with our software, refunds are decided by that NGO under its own policy, and the NGO\'s receipt shows how to reach it.</p>'))
        S.append(('Cancelling a subscription', table(['When you cancel', 'What you get back'], [
            ('Within 7 days of first purchase, if you have not gone live', 'Full refund of the first payment, less bank or payment-gateway charges that we cannot recover'),
            ('Monthly plans', 'Cancel any time. The plan runs to the end of the month paid for and does not renew. No refund of the current month'),
            ('Yearly plans', 'Cancel any time before renewal. After the first 7 days, we refund the unused full months, after deducting any discount that was given for paying yearly'),
            ('Training or data-import work already done', 'Not refundable'),
        ])))
        S.append(('Your data after you cancel', '<p>You can export your records before you cancel. After the plan ends we keep your data for 30 days so you can come back, and then we erase it unless a law requires us to keep it.</p>'))
    S.append(('How to ask for a cancellation or refund', '<p>Write to <a href="mailto:[[email]]">[[email]]</a> from your registered address, with your invoice number and the reason. We will confirm in writing within 2 working days.</p>'))
    S.append(('How and when we refund', ul(['Approved refunds are paid to the same account, card or UPI ID you paid from, within 7 working days of approval. Your bank may take a few more days to show it.', 'We issue a GST credit note for the refunded amount where the law requires.', 'We do not charge a fee to process a refund.'])))
    S.append(('If you are not satisfied', '<p>Write to our grievance officer, [[officer]] ([[officer_title]]), at <a href="mailto:[[officer_email]]">[[officer_email]]</a>. We acknowledge within 48 hours and aim to resolve within one month. Consumers also have the right to approach the consumer commission under the Consumer Protection Act, 2019.</p>'))
    S.append(('Changes', '<p>We may change this policy for future orders. The version in force when you placed the Order applies to it. Last updated on [[effective]] (version [[version]]).</p>'))
    return S

def cookies(c):
    rows = [('cc_consent', 'Browser storage (localStorage)', 'This website', 'Remembers your cookie and privacy choice', 'Until you clear it. We ask again if this notice changes'),]
    if c.get('theme_key'):
        rows.append((c['theme_key'], 'Browser storage (localStorage)', 'This website', 'Remembers the colour theme you picked, only if you pick one', 'Until you clear it'))
    rows.append(('[[ck]]sid, [[ck]]emp, [[ck]]staff', 'Cookie (HTTP only, same site)', 'This website', 'Keeps you signed in to the admin, employee or staff portal. Set only after you sign in', 'Ends when you sign out or after 2 to 8 hours of inactivity'))
    S = []
    S.append(('What this page covers', '<p>Cookies and similar technologies are small pieces of data that a website stores on your device or reads from it. This page lists what [[company]] uses on this website and why. It is part of our <a href="[[privacy_page]]">Privacy policy</a>.</p>'))
    S.append(('What we use', table(['Name', 'Type', 'Set by', 'Purpose', 'How long'], rows) + '<p>These are strictly necessary for the site or for something you asked for. They contain no tracking identifier.</p>'))
    S.append(('What we do not use', ul(['No analytics or visitor-tracking tools.', 'No advertising, retargeting or social-media pixels.', 'No fingerprinting or sale of data to data brokers.'])))
    S.append(('Content from other companies', table(['Item', 'Company', 'When it loads', 'What happens'], [
        ('Embedded map', 'Google LLC', 'Only after you choose "Load" on the map or allow embedded content in Cookie settings', 'Google receives your IP address and browser details and may set cookies. See <a href="https://policies.google.com/privacy" rel="noopener" target="_blank">Google\'s privacy policy</a>'),
    ]) + '<p>Fonts, icons and scripts on this website are hosted by us. Your browser does not contact Google or any other font service when you read these pages.</p>'))
    S.append(('Your choices', '<p>Use the <strong>Cookie settings</strong> link in the footer at any time to change what the website may load. You can also delete site data in your browser settings; the website will then ask again. If we add a new tool in future, it will stay switched off until you allow it, and this page will be updated first.</p>'))
    S.append(('Contact', '<p>Questions about this page can be sent to <a href="mailto:[[email]]">[[email]]</a>. Last updated on [[effective]] (version [[version]]).</p>'))
    return S

DOCS = {
    'privacy': ('Privacy policy', 'How [[company]] collects, uses and protects personal data under the DPDP Act, 2023.', privacy),
    'terms': ('Terms and conditions', 'The terms that apply when you use this website and our services.', terms),
    'refund': ('Refund and cancellation policy', 'When you can cancel, what we refund and how long it takes.', refund),
    'cookies': ('Cookie policy', 'What this website stores on your device and what it loads from others.', cookies),
}

def build(cfg):
    out = {}
    for key, (title, lead, fn) in DOCS.items():
        secs = [(fill(h, cfg), fill(b, cfg)) for h, b in fn(cfg)]
        out[key] = (title, fill(lead, cfg), secs)
    return out
