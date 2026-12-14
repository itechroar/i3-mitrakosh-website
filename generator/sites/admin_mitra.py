from gen import *

P = {'pri': '#2F3E9E', 'pri-d': '#1E2A78', 'acc': '#FF6B4A', 'soft': '#E8ECFA', 'ink': '#16204A'}
LOGO = ('<svg viewBox="0 0 40 40" xmlns:x="x"><rect width="40" height="40" rx="11" fill="#2F3E9E"/>'
        '<path d="M11 29 20 10l9 19" fill="none" stroke="#fff" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>'
        '<path d="M14.5 23h11" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/><circle cx="30.5" cy="10.5" r="3.6" fill="#FF6B4A"/></svg>')

SITE = dict(
    name='Admin Mitra', tag='Your back office, handled', legal='Admin Mitra Services Private Limited', logo=LOGO, P=P,
    email='hello@adminmitra.example', phone='+91 99999 00011', address='Plot 14, Business Park, Sector 62, Noida, Uttar Pradesh 201301',
    fonts='https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700;12..96,800&family=Figtree:wght@400;500;600;700&display=swap',
    font_families=['Bricolage Grotesque', 'Figtree'],
    domain='adminmitra.example', legal_cfg={'kind': 'backoffice', 'officer': 'Meera Joshi', 'officer_title': 'Grievance Officer and Data Protection contact', 'city': 'Noida', 'host': 'Sample Cloud Hosting (data centre in India)', 'mailer': 'Sample Email Service', 'host_region': 'data centres in India', 'ck': 'am', 'officer_email': 'grievance@adminmitra.example'},
    cta='Book a walkthrough', form_title='Tell us about your office',
    nav=[('Home', 'index.html'), ('Services', 'services.html'), ('Plans', 'plans.html'), ('About', 'about.html'), ('Contact Admin Mitra', 'contact.html')],
    foot_more=[('Privacy policy', 'privacy.html'), ('Terms and conditions', 'terms.html'), ('Refund and cancellation', 'refund-cancellation.html'), ('Cookie policy', 'cookie-policy.html'), ('Sitemap', 'sitemap.html'), ('Grievance officer', 'privacy.html#grievance-officer')],
    foot_text='Payroll, HR, compliance and everyday office work, run for growing businesses by people who do it every day.',
    vars={'pri': P['pri'], 'pri-d': P['pri-d'], 'acc': P['acc'], 'acc-d': '#F0573A', 'on-acc': '#2B0F08', 'soft': P['soft'], 'ink': P['ink'], 'mute': '#4F5875', 'bg': '#F8F9FE', 'line': '#DDE2F1', 'ok': '#1F9D6B',
          'fd': "'Bricolage Grotesque','Segoe UI',system-ui,sans-serif", 'fb': "'Figtree','Segoe UI',system-ui,sans-serif", 'fw': '800', 'ls': '-.02em', 'r': '16px', 'ri': '12px', 'rb': '12px'},
)

SERV = [
 ('wallet', 'Payroll and payslips', 'Salaries, deductions, PF, ESI and TDS calculated and paid on the date you promise.', ['Monthly payroll run', 'PF, ESI and professional tax', 'Form 16 and reimbursements', 'Payslips on a staff portal']),
 ('users', 'HR and onboarding', 'From offer letter to exit formalities, every employee file stays complete and tidy.', ['Offer and appointment letters', 'Joining kits and ID cards', 'Leave and attendance records', 'Exit and full-and-final documents']),
 ('shield', 'Compliance filings', 'GST, TDS, PF and annual returns filed before the deadline, with a calendar you can see.', ['GST and TDS returns', 'Labour law registers', 'MCA and annual filings', 'Reminders before every due date']),
 ('file', 'Document desk', 'Contracts, certificates and licences scanned, named properly and found in seconds.', ['Digital filing and indexing', 'Renewal alerts', 'Secure sharing with a link', 'Approval trail on every file']),
 ('cart', 'Vendor and purchase desk', 'Quotes compared, purchase orders raised and invoices matched before anything is paid.', ['Quote comparison', 'Purchase orders and approvals', 'Invoice matching', 'Vendor payment schedule']),
 ('headset', 'Reception and helpdesk', 'A trained team for calls, courier, visitors, travel bookings and facility requests.', ['Calls and visitor desk', 'Travel and stay bookings', 'Courier and dispatch log', 'Facility and repair requests']),
]

def build(out):
    av = [avatar('#C98B62', '#2F3E9E', '#2B1B14', 'b', '#E8ECFA'), avatar('#8A5A3B', '#FF6B4A', '#1C130E', 'a', '#FFE3DC'), avatar('#E0B08A', '#16204A', '#4A2E1B', 'c', '#E8ECFA')]
    home = (hero(SITE, 'sprout', 'Back-office support for growing companies', 'Your back office, <span style="color:var(--pri)">handled.</span>',
                 'Payroll, HR, compliance and daily office work, done by one dependable team. You approve the important things. We do the rest, on time, every month.',
                 ['No setup fee', 'Dedicated account manager', 'Cancel any month'], S.admin_hero(P),
                 f'<a class="btn" href="contact.html">Book a free walkthrough {icon("arrow")}</a><a class="btn alt" href="services.html">See what we handle</a>')
     + '<section style="padding:10px 0 50px"><div class="wrap"><h2 class="sr">Our numbers</h2>' + stats([('450+', 'businesses supported'), ('12,000', 'payslips issued every month'), ('99.4%', 'filings made before the due date'), ('4.8 / 5', 'average client rating')]) + '</div></section>'
     + '<section class="alt-bg"><div class="wrap">' + head('What we handle', 'Six desks, one monthly rhythm', 'Take one service or all six. Each desk works from the same shared records, so nothing is asked for twice.')
     + link_cards([(a, b, c, 'services.html') for a, b, c, d in SERV]) + '</div></section>'
     + '<section><div class="wrap">' + split(S.admin_panel(P), head('Approvals', 'One place for every “yes”') + '<p style="color:var(--mute)">Leave, invoices, letters and purchases wait in a single queue. You see who asked, what changed and what is pending, and approve from your phone in a tap.</p>'
         + checks([('Nothing gets lost', 'Every request has an owner and a due date.'), ('A record of who approved what', 'Useful for audits and for peace of mind.'), ('Reminders that actually work', 'We chase the slow replies so you do not have to.')])) + '</div></section>'
     + '<section class="alt-bg"><div class="wrap">' + head('How it works', 'Be up and running in two weeks', c=True)
     + steps([('We learn your office', 'A short call and a look at your current files, people and filing calendar.'), ('We take over the routine', 'Your account manager moves payroll, filings and documents across, one desk at a time.'), ('You review, we deliver', 'A clear monthly report. Questions answered the same working day.')]) + '</div></section>'
     + '<section><div class="wrap">' + head('Clients say', 'Quiet offices run on trust', c=True)
     + quotes([('Our payroll used to take three days of my time. Now I just approve a summary on the 28th.', 'Rohit Malhotra', 'Founder, Brightline Print'), ('They caught a TDS mismatch that would have cost us a penalty. That alone paid for the year.', 'Sunita Verma', 'Finance head, Verma Textiles'), ('New joiners get a clean joining kit on day one. HR finally looks organised.', 'Anil Kapoor', 'Director, Kapoor Logistics')], av) + '</div></section>'
     + '<section class="alt-bg"><div class="wrap">' + head('Questions', 'Things owners ask first', c=True)
     + faq([('Do we need to change our software?', 'No. We work in your current accounting and attendance tools, or set up a simple shared workspace if you have none.'), ('Who sees our salary data?', 'Only the named team on your account. Access is logged and reviewed every quarter, and everyone signs a confidentiality agreement.'), ('Can we start with just payroll?', 'Yes. Most clients start with one desk and add others once they trust the rhythm.'), ('What if a filing is late?', 'We calendar every due date with a safety margin. If we cause a penalty, we cover it.'), ('Is there a long contract?', 'No. Plans renew monthly and you can stop with 30 days notice.')]) + '</div></section>'
     + band(SITE, 'Let us take the paperwork off your desk', 'Book a free 30-minute walkthrough. You will leave with a clear list of what we would take over first.', 'Book a walkthrough'))

    services = (pagehero(SITE, 'Services', 'Everything a busy office needs', 'Six desks that work together. Choose the ones you need today and add more as you grow.', S.admin_team(P))
     + '<section><div class="wrap" style="max-width:940px">' + blocks(SERV) + '</div></section>'
     + band(SITE, 'Not sure where to begin?', 'Tell us what takes up your week. We will suggest the first desk to hand over.', 'Talk to us'))

    plan = lambda name, price, tag, pts, hot=False: (f'<div class="plan{" hot" if hot else ""}">' + ('<span class="tag">Most chosen</span>' if hot else '') + f'<h3>{name}</h3><p style="color:var(--mute)">{tag}</p><div class="price">{price}<small> / month</small></div><ul class="list">' + ''.join(f'<li>{icon("check")}<span style="color:var(--ink)">{p}</span></li>' for p in pts) + f'</ul><a class="btn{"" if hot else " alt"}" href="contact.html">Choose {name}</a></div>')
    yes, no = '<span class="y">✓</span>', '<span class="n">–</span>'
    rows = [('Payroll and payslips', yes, yes, yes), ('Statutory filings (PF, ESI, TDS, GST)', yes, yes, yes), ('HR letters and employee files', no, yes, yes), ('Document desk', no, yes, yes), ('Vendor and purchase desk', no, no, yes), ('Reception and helpdesk', no, no, yes), ('Dedicated account manager', no, yes, yes), ('Quarterly review with a director', no, no, yes)]
    plans = (pagehero(SITE, 'Plans', 'Simple plans, honest prices', 'Pick a plan by team size. No setup fee, no lock-in, and you can change plans any month.', S.admin_panel(P))
     + '<section><div class="wrap"><div class="plans">'
     + plan('Starter', '₹6,999', 'Up to 25 employees', ['Payroll and payslips', 'PF, ESI and TDS filings', 'Email support'])
     + plan('Growth', '₹14,999', 'Up to 100 employees', ['Everything in Starter', 'HR letters and employee files', 'Document desk', 'Dedicated account manager'], True)
     + plan('Business', '₹29,999', 'Up to 400 employees', ['Everything in Growth', 'Vendor and purchase desk', 'Reception and helpdesk', 'Quarterly director review'])
     + '</div><p style="margin-top:20px;color:var(--mute)">Prices are sample figures and exclude GST.</p></div></section>'
     + '<section class="alt-bg"><div class="wrap">' + head('Compare', 'What is in each plan') + '<div class="tblwrap"><table class="cmp"><thead><tr><th>Included</th><th>Starter</th><th>Growth</th><th>Business</th></tr></thead><tbody>'
     + ''.join(f'<tr><td>{a}</td><td>{b}</td><td>{c}</td><td>{d}</td></tr>' for a, b, c, d in rows) + '</tbody></table></div></div></section>'
     + '<section><div class="wrap">' + head('Billing', 'Plan questions', c=True) + faq([('Can we switch plans?', 'Yes, at the start of any month.'), ('Are there extra charges?', 'Only for government fees and courier costs, which we pass on at actuals.'), ('Do you offer a trial?', 'We run your first payroll alongside your current process at no charge, so you can compare.')]) + '</div></section>'
     + band(SITE, 'Want a quote for your team size?', 'Send us your headcount and the services you need.', 'Get a quote'))

    about = (pagehero(SITE, 'About', 'People who like tidy offices', 'Admin Mitra began in 2014 with three colleagues who were tired of watching good companies lose time to paperwork.', S.admin_team(P))
     + '<section><div class="wrap">' + split(S.admin_panel(P), head('Our story', 'From a shared desk to 450 clients') + '<p style="color:var(--mute);margin-bottom:14px">We started by running payroll for friends’ start-ups. Word spread, and so did the list of things people asked us to take over. Today a team of 60 supports businesses across Delhi NCR, Pune and Bengaluru.</p><p style="color:var(--mute)">The idea has not changed: your people should spend their week on customers, not on forms.</p>') + '</div></section>'
     + '<section class="alt-bg"><div class="wrap">' + head('What guides us', 'Four habits we keep', c=True)
     + cards([('clock', 'On time, always', 'We treat your due dates as our own.'), ('shield', 'Careful with data', 'Salary and personal records are access-controlled and logged.'), ('chat' if False else 'headset', 'Plain speaking', 'No jargon. If something is wrong, you hear it from us first.'), ('check', 'Checked twice', 'Every payroll and filing is reviewed by a second person.')], 'g4') + '</div></section>'
     + '<section><div class="wrap">' + head('The team', 'Meet the people on your account', c=True)
     + team([(avatar('#C98B62', '#2F3E9E', '#2B1B14', 'b', '#E8ECFA'), 'Meera Joshi', 'Founder and CEO'), (avatar('#8A5A3B', '#FF6B4A', '#1C130E', 'a', '#FFE3DC'), 'Karan Bedi', 'Head of Compliance'), (avatar('#E0B08A', '#16204A', '#4A2E1B', 'c', '#E8ECFA'), 'Nisha Pillai', 'Payroll lead'), (avatar('#B9774F', '#1F9D6B', '#241812', 'a', '#DFF3EA'), 'Dev Arora', 'Client success')]) + '</div></section>'
     + band(SITE, 'Come and meet us', 'Our door in Noida is open on working days. Tea is on us.', 'Plan a visit'))

    contact = (pagehero(SITE, 'Contact', 'Let us talk about your office', 'Tell us a little and a person, not a bot, will reply within one working day.', S.admin_contact(P))
     + contact_body(SITE, S.admin_contact(P), ['Free walkthrough', 'Payroll', 'Compliance', 'HR and documents', 'Something else']))

    pages = {
     'index.html': ('Admin Mitra | Payroll, HR and compliance for growing businesses', 'Payroll, HR, compliance and daily office work handled by one dependable team. Book a free walkthrough.', home),
     'services.html': ('Services', 'Payroll, HR, compliance, documents, purchasing and reception support for growing companies.', services),
     'plans.html': ('Plans and pricing', 'Simple monthly plans for payroll, HR and compliance support. No setup fee and no lock-in.', plans),
     'about.html': ('About us', 'Meet the team behind Admin Mitra and see how we work with growing companies on payroll, HR and compliance.', about),
     'contact.html': ('Contact Admin Mitra', 'Book a free walkthrough with Admin Mitra or send us a question. We reply within one working day.', contact),
     '404.html': ('Page not found', 'Page not found.', nf(SITE)),
     'terms.html': ('Terms and conditions', 'The terms that apply when you use this website and the services we offer, including fees, liability and how disputes are settled.', terms(SITE)),
     'refund-cancellation.html': ('Refund and cancellation policy', 'When you can cancel a plan or order, how long refunds take, and how tax credit notes are issued if you are refunded.', refund(SITE)),
     'cookie-policy.html': ('Cookie policy', 'The cookies and browser storage this website uses, what each one is for, how long it lasts and how to change your choice.', cookies(SITE)),
     'privacy.html': ('Privacy policy', 'How Admin Mitra collects, uses, keeps and protects personal data under the DPDP Act 2023, and how you can use your rights.', privacy(SITE)),
    }
    write_site(SITE, pages, out)
