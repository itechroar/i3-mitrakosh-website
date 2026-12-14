from gen import *

P = {'pri': '#14614A', 'pri-d': '#0E4535', 'acc': '#F4B63F', 'soft': '#E7F3EA', 'ink': '#1B2B25', 'clay': '#D9633B'}
LOGO = ('<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="20" fill="#14614A"/>'
        '<path d="M20 31s-9-5.4-9-12a5.2 5.2 0 0 1 9-3.2A5.2 5.2 0 0 1 29 19c0 6.6-9 12-9 12z" fill="#F4B63F"/>'
        '<path d="M8 33c6-3 18-3 24 0" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></svg>')

SITE = dict(
    name='NGO Mitra', tag='Less paperwork, more good', legal='NGO Mitra Foundation Services', logo=LOGO, P=P,
    email='hello@ngomitra.example', phone='+91 99999 00022', address='12, Gandhi Marg, Lajpat Nagar, New Delhi 110024',
    fonts='https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=Source+Sans+3:wght@400;500;600;700&display=swap',
    font_families=['Fraunces', 'Source Sans 3'],
    domain='ngomitra.example', legal_cfg={'kind': 'ngo', 'officer': 'Asha Menon', 'officer_title': 'Grievance Officer and Data Protection contact', 'city': 'New Delhi', 'host': 'Sample Cloud Hosting (data centre in India)', 'mailer': 'Sample Email Service', 'host_region': 'data centres in India', 'ck': 'nm', 'officer_email': 'grievance@ngomitra.example'},
    cta='Get a demo', form_title='Say hello to our team',
    nav=[('Home', 'index.html'), ('Solutions', 'solutions.html'), ('Impact reports', 'impact.html'), ('About', 'about.html'), ('Contact NGO Mitra', 'contact.html')],
    foot_more=[('Privacy policy', 'privacy.html'), ('Terms and conditions', 'terms.html'), ('Refund and cancellation', 'refund-cancellation.html'), ('Cookie policy', 'cookie-policy.html'), ('Sitemap', 'sitemap.html'), ('Grievance officer', 'privacy.html#grievance-officer')],
    foot_text='Donor receipts, grants, volunteers and impact reports in one calm place, built for Indian NGOs of every size.',
    vars={'pri': P['pri'], 'pri-d': P['pri-d'], 'acc': P['acc'], 'acc-d': '#E5A428', 'on-acc': '#2B2208', 'soft': P['soft'], 'ink': P['ink'], 'mute': '#475A52', 'bg': '#FBFCFA', 'line': '#D9E6DD', 'ok': '#1F8F57',
          'fd': "'Fraunces',Georgia,serif", 'fb': "'Source Sans 3','Segoe UI',system-ui,sans-serif", 'fw': '600', 'ls': '-.01em', 'r': '26px', 'ri': '16px', 'rb': '999px'},
    css='.hero{background:linear-gradient(180deg,var(--soft),var(--bg) 92%)}.card,.step,.quote,.plan,.form{box-shadow:0 1px 0 #fff inset}body{font-size:18px}.stat{border-left-color:var(--acc)}',
)

SOL = [
 ('heart', 'Donations and receipts', 'A donation page that works on a phone, UPI and card payments, and an 80G receipt sent within a minute.', ['Branded donation page and links', 'Automatic 80G receipts', 'Monthly giving and reminders', 'Thank-you messages that feel personal']),
 ('book', 'Grants and FCRA', 'Track every proposal, deadline and utilisation report, with FCRA records kept ready for audit.', ['Proposal and deadline tracker', 'Utilisation certificates', 'FCRA quarterly records', 'Funder-wise budgets']),
 ('hand', 'Volunteers', 'Invite, schedule and thank volunteers. Hours are logged and certificates issued in one click.', ['Sign-up form and roster', 'Shift reminders on WhatsApp', 'Hours and certificates', 'Skills and availability list']),
 ('sprout', 'Programmes and beneficiaries', 'Keep a respectful, secure record of the people you serve and the support each one received.', ['Beneficiary registers', 'Attendance and visits', 'Consent and privacy controls', 'Field app that works offline']),
 ('chart', 'Impact reports', 'Turn field data into clear reports for donors and boards, with charts and short stories.', ['Ready annual report layout', 'Donor-wise impact pages', 'Photo and story library', 'Export to PDF in minutes']),
 ('users', 'Training and support', 'Hands-on training for your team and a helpline that answers in Hindi and English.', ['Two-day onboarding', 'Short videos for volunteers', 'Helpline in Hindi and English', 'Yearly health check of your data']),
]

def build(out):
    av = [avatar('#C98B62', '#14614A', '#2B1B14', 'b', '#E7F3EA'), avatar('#8A5A3B', '#D9633B', '#1C130E', 'a', '#FBE4DA'), avatar('#E0B08A', '#F4B63F', '#4A2E1B', 'c', '#FDF1D6')]
    wave = f'<svg class="wave" viewBox="0 0 1440 80" preserveAspectRatio="none" aria-hidden="true"><path d="M0 40C240 90 480 0 720 30s480 60 720 10v40H0z" fill="{P["soft"]}"/></svg>'
    home = (hero(SITE, 'heart', 'Built for Indian NGOs', 'Spend your hours on people, <span style="color:var(--pri)">not paperwork.</span>',
                 'NGO Mitra brings donations, 80G receipts, grants, volunteers and impact reports into one calm place, so a small team can do the work of a large one.',
                 ['Free for the first 3 months', 'Training included', 'Hindi and English support'], S.ngo_hero(P),
                 f'<a class="btn" href="contact.html">Get a free demo {icon("arrow")}</a><a class="btn alt" href="solutions.html">See the solutions</a>')
     + '<section style="padding:10px 0 50px"><div class="wrap"><h2 class="sr">Our numbers</h2>' + stats([('320+', 'NGOs on NGO Mitra'), ('₹48 crore', 'donations received through us'), ('1.9 lakh', '80G receipts sent'), ('26', 'states and union territories')]) + '</div></section>'
     + wave + '<section class="alt-bg" style="padding-top:20px"><div class="wrap">' + head('Solutions', 'Everything your NGO runs on', 'Start with donations and add the rest when you are ready. Every part shares the same records, so nothing is typed twice.')
     + link_cards([(a, b, c, 'solutions.html') for a, b, c, d in SOL]) + '</div></section>'
     + '<section><div class="wrap">' + split(S.ngo_panel(P), head('From the first rupee', 'Every donation, followed to the field') + '<p style="color:var(--mute)">Donors like to know where their gift went. NGO Mitra links each donation to a programme, sends the receipt, and later shows the donor what it helped achieve.</p>'
         + checks([('Receipts without the rush', 'Sent automatically, with the right 80G details.'), ('Donors who stay', 'Gentle reminders and thank-you notes lift repeat giving.'), ('Reports in a click', 'Funders get clear numbers, and you keep your weekends.')])) + '</div></section>'
     + '<section class="alt-bg"><div class="wrap">' + head('How it works', 'Ready for your next donor in a week', c=True)
     + steps([('Tell us about your NGO', 'We set up your name, registration numbers, 80G and 12A details, and your programmes.'), ('Bring your records', 'We import donor lists and old receipts from your spreadsheets. Nothing is lost.'), ('Start with confidence', 'Your team gets two days of friendly training, then a helpline for as long as you need.')]) + '</div></section>'
     + '<section><div class="wrap">' + head('Voices', 'What NGO teams tell us', c=True)
     + quotes([('Our annual report used to take six weeks. This year we had it ready in three days.', 'Kavita Menon', 'Director, Asha Shiksha Trust'), ('Donors now get receipts in a minute. Our monthly giving doubled within six months.', 'Imran Sheikh', 'Founder, Roshni Health Society'), ('Our field staff use it in villages with no signal. Everything syncs later.', 'Latha Reddy', 'Programme lead, Gram Utthan')], av) + '</div></section>'
     + '<section class="alt-bg"><div class="wrap">' + head('Questions', 'Good things to ask', c=True)
     + faq([('Is it suitable for a very small NGO?', 'Yes. Many of our members have fewer than five staff. You can start with just donation receipts.'), ('Do you support FCRA reporting?', 'You can keep FCRA records and generate the quarterly statements. Your auditor still files them.'), ('Where is our data kept?', 'On secure servers in India. Beneficiary records are private by default and every view is logged.'), ('What does it cost?', 'The first three months are free. After that it starts at ₹1,500 per month, with a discount for NGOs under ₹25 lakh a year.'), ('Can volunteers use it on a phone?', 'Yes. Everything works on a phone, and the field app works without internet.')]) + '</div></section>'
     + band(SITE, 'See how much time you could win back', 'Book a 30-minute demo. We will use your own donation and programme examples.', 'Get a demo'))

    solutions = (pagehero(SITE, 'Solutions', 'Tools that respect your mission', 'Six connected parts. Use one today, add another next quarter.', S.ngo_team(P))
     + '<section><div class="wrap" style="max-width:940px">' + blocks(SOL) + '</div></section>'
     + band(SITE, 'Want to see it with your own data?', 'We will set up a free sandbox with your NGO’s name and programmes.', 'Ask for a sandbox'))

    def story(i, who, place, text):
        return f'<div class="quote"><div class="art-box">{av[i]}</div><h3>{who}</h3><span style="color:var(--mute);font-size:.95rem">{place}</span><p>{text}</p></div>'
    impact = (pagehero(SITE, 'Impact', 'Good work, clearly shown', 'Numbers matter to funders. Stories matter to everyone. Here is what our members achieved last year.', S.ngo_panel(P))
     + '<section><div class="wrap">' + stats([('₹48 crore', 'raised by member NGOs'), ('7.4 lakh', 'people reached'), ('62%', 'less time spent on receipts'), ('3 days', 'to a finished annual report')]) + '</div></section>'
     + '<section class="alt-bg"><div class="wrap">' + head('Stories', 'Three NGOs, three differences', c=True)
     + '<div class="grid g3">' + story(0, 'Asha Shiksha Trust', 'Jaipur, Rajasthan', 'Moved 40 evening classes online for tracking. Attendance went up 18% once parents got automatic reminders.')
     + story(1, 'Roshni Health Society', 'Lucknow, Uttar Pradesh', 'Monthly donors grew from 90 to 410 after thank-you messages and simple pledge reminders.')
     + story(2, 'Gram Utthan', 'Koraput, Odisha', 'Field workers record household visits offline. Quarterly funder reports now take an afternoon.') + '</div></div></section>'
     + '<section><div class="wrap">' + split(S.ngo_team(P), head('How we measure', 'Numbers with context') + '<p style="color:var(--mute)">We never publish a member’s data without permission. Figures here are sample values for this demonstration site, and your own numbers will replace them.</p>'
         + checks([('Counted at the source', 'Field entries, not estimates.'), ('Shown with the story', 'A number helps. A name and a place helps more.'), ('Checked by you', 'Nothing goes to a donor until you approve it.')]), True) + '</div></section>'
     + band(SITE, 'Let your own story be next', 'Share what you do. We will show how it could look in a donor report.', 'Start the conversation'))

    about = (pagehero(SITE, 'About', 'Made by people who have worked in NGOs', 'NGO Mitra began in a small Delhi office in 2016. Our founders had spent ten years in the sector and kept seeing the same problem: good people, buried in forms.', S.ngo_team(P))
     + '<section><div class="wrap">' + split(S.ngo_hero(P), head('Our story', 'A friend for every small NGO') + '<p style="color:var(--mute);margin-bottom:14px">“Mitra” means friend. We built the first version for one education trust that could not afford a finance team. A year later 40 other NGOs asked for it.</p><p style="color:var(--mute)">Today 45 of us work from Delhi, Bhubaneswar and Pune. Several of us still volunteer on weekends, which keeps us honest.</p>') + '</div></section>'
     + '<section class="alt-bg"><div class="wrap">' + head('What we believe', 'Four promises', c=True)
     + cards([('heart', 'People first', 'Beneficiary dignity comes before any dashboard.'), ('shield', 'Trust is earned', 'Your data stays yours, and we say clearly how it is protected.'), ('hand', 'Fair to small NGOs', 'Discounts and free training for those who need them most.'), ('globe', 'Open and plain', 'Simple language, honest prices, no surprise bills.')], 'g4') + '</div></section>'
     + '<section><div class="wrap">' + head('The team', 'People you will speak to', c=True)
     + team([(avatar('#C98B62', '#14614A', '#2B1B14', 'b', '#E7F3EA'), 'Anjali Rao', 'Co-founder and CEO'), (avatar('#8A5A3B', '#D9633B', '#1C130E', 'a', '#FBE4DA'), 'Faisal Qureshi', 'Co-founder, Product'), (avatar('#E0B08A', '#F4B63F', '#4A2E1B', 'c', '#FDF1D6'), 'Lakshmi Iyer', 'Head of Training'), (avatar('#B9774F', '#0E4535', '#241812', 'a', '#E7F3EA'), 'Sandeep Das', 'Member support')]) + '</div></section>'
     + band(SITE, 'Come and have a cup of chai with us', 'Our Lajpat Nagar office is open to visiting NGO teams.', 'Plan a visit'))

    contact = (pagehero(SITE, 'Contact', 'We would love to hear about your NGO', 'Write to us. A real person replies within one working day, in Hindi or English.', S.ngo_contact(P))
     + contact_body(SITE, S.ngo_contact(P), ['Get a demo', 'Donations and receipts', 'Grants and FCRA', 'Volunteers', 'Something else']))

    pages = {
     'index.html': ('NGO Mitra | Donations, grants and volunteers for Indian NGOs', 'Donor receipts, grants, volunteers and impact reports in one calm place, built for Indian NGOs.', home),
     'solutions.html': ('Solutions', 'Donations and 80G receipts, grants and FCRA records, volunteers, beneficiaries and impact reports.', solutions),
     'impact.html': ('Impact reports', 'What NGOs achieved with NGO Mitra and how we measure impact, from donor retention to volunteer hours and reports.', impact),
     'about.html': ('About us', 'The story and team behind NGO Mitra, and why we build calm, dependable software for Indian NGOs.', about),
     'contact.html': ('Contact NGO Mitra', 'Book a demo of NGO Mitra or send us a question about donations, grants or volunteers. We reply within a working day.', contact),
     '404.html': ('Page not found', 'Page not found.', nf(SITE)),
     'terms.html': ('Terms and conditions', 'The terms that apply when you use this website and the services we offer, including fees, liability and how disputes are settled.', terms(SITE)),
     'refund-cancellation.html': ('Refund and cancellation policy', 'When you can cancel a plan or order, how long refunds take, and how tax credit notes are issued if you are refunded.', refund(SITE)),
     'cookie-policy.html': ('Cookie policy', 'The cookies and browser storage this website uses, what each one is for, how long it lasts and how to change your choice.', cookies(SITE)),
     'privacy.html': ('Privacy policy', 'How NGO Mitra collects, uses, keeps and protects personal data under the DPDP Act 2023, and how you can use your rights.', privacy(SITE)),
    }
    write_site(SITE, pages, out)
