/* Professional exit letters, filled in automatically from the employee's record.
   Used by the admin panel, the employee dashboard and the department dashboards. */
(function (root) {
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function h(tag, attrs) {
    var e = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { if (attrs[k] != null && attrs[k] !== false) e.setAttribute(k, attrs[k]); });
    for (var i = 2; i < arguments.length; i++) add(e, arguments[i]);
    return e;
  }
  function add(e, c) { if (c == null || c === false) return; if (Array.isArray(c)) c.forEach(function (x) { add(e, x); }); else e.appendChild(c.nodeType ? c : document.createTextNode(String(c))); }
  function dlong(s) { if (!s || !/^\d{4}-\d{2}-\d{2}/.test(s)) return ''; var p = String(s).slice(0, 10).split('-'); return parseInt(p[2], 10) + ' ' + MONTHS[parseInt(p[1], 10) - 1] + ' ' + p[0]; }
  function today() { return new Date().toISOString().slice(0, 10); }
  var C39 = { '0': 'nnnwwnwnn', '1': 'wnnwnnnnw', '2': 'nnwwnnnnw', '3': 'wnwwnnnnn', '4': 'nnnwwnnnw', '5': 'wnnwwnnnn', '6': 'nnwwwnnnn', '7': 'nnnwnnwnw', '8': 'wnnwnnwnn', '9': 'nnwwnnwnn', A: 'wnnnnwnnw', B: 'nnwnnwnnw', C: 'wnwnnwnnn', D: 'nnnnwwnnw', E: 'wnnnwwnnn', F: 'nnwnwwnnn', G: 'nnnnnwwnw', H: 'wnnnnwwnn', I: 'nnwnnwwnn', J: 'nnnnwwwnn', K: 'wnnnnnnww', L: 'nnwnnnnww', M: 'wnwnnnnwn', N: 'nnnnwnnww', O: 'wnnnwnnwn', P: 'nnwnwnnwn', Q: 'nnnnnnwww', R: 'wnnnnnwwn', S: 'nnwnnnwwn', T: 'nnnnwnwwn', U: 'wwnnnnnnw', V: 'nwwnnnnnw', W: 'wwwnnnnnn', X: 'nwnnwnnnw', Y: 'wwnnwnnnn', Z: 'nwwnwnnnn', '-': 'nwnnnnwnw', '.': 'wwnnnnwnn', ' ': 'nwwnnnwnn', '*': 'nwnnwnwnn', '/': 'nwnwnwnnn' };
  function barcode(text, height) {
    var t = '*' + String(text || '').toUpperCase().replace(/[^0-9A-Z\-\. \/]/g, '') + '*', x = 0, rects = '', n = 1.3, w = 3.4;
    for (var i = 0; i < t.length; i++) { var p = C39[t[i]]; if (!p) continue; for (var j = 0; j < 9; j++) { var wd = p[j] === 'w' ? w : n; if (j % 2 === 0) rects += '<rect x="' + x.toFixed(1) + '" y="0" width="' + wd + '" height="' + height + '"/>'; x += wd; } x += n; }
    var s = document.createElement('span'); s.className = 'ld-bc'; s.innerHTML = '<svg width="' + Math.ceil(x) + '" height="' + height + '" viewBox="0 0 ' + Math.ceil(x) + ' ' + height + '" role="img" aria-label="Barcode" fill="#1a1a1a">' + rects + '</svg>'; return s;
  }

  /* ---------- helpers */
  function inr(n) { var v = parseFloat(String(n == null ? '' : n).replace(/[^0-9.\-]/g, '')); if (isNaN(v)) return ''; var s = Math.abs(v).toFixed(2), p = s.split('.'), a = p[0], last = a.slice(-3), rest = a.slice(0, -3); if (rest) last = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + last; return (v < 0 ? '-' : '') + last + '.' + p[1]; }
  function num(n) { var v = parseFloat(String(n == null ? '' : n).replace(/[^0-9.\-]/g, '')); return isNaN(v) ? 0 : v; }
  var ONES = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'], TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
  function w2(n) { return n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? ' ' + ONES[n % 10] : ''); }
  function w3(n) { return (n >= 100 ? ONES[Math.floor(n / 100)] + ' Hundred' + (n % 100 ? ' ' : '') : '') + (n % 100 ? w2(n % 100) : ''); }
  function words(v) {
    var n = Math.floor(Math.abs(num(v))); if (!n) return 'Zero'; var out = [], cr = Math.floor(n / 10000000); n %= 10000000;
    var lk = Math.floor(n / 100000); n %= 100000; var th = Math.floor(n / 1000); n %= 1000;
    if (cr) out.push(w3(cr) + ' Crore'); if (lk) out.push(w2(lk) + ' Lakh'); if (th) out.push(w2(th) + ' Thousand'); if (n) out.push(w3(n));
    return out.join(' ');
  }
  function money(v) { return v ? 'INR ' + inr(v) + ' (Rupees ' + words(v) + ' only)' : ''; }
  var blank = function (w) { var s = h('span', { 'class': 'ld-blank' }); s.style.minWidth = (w || 120) + 'px'; return s; };
  function val(v, w) { return v ? h('b', null, v) : blank(w); }
  function T() { var a = arguments, out = []; for (var i = 0; i < a.length; i++) out.push(a[i]); return out; }
  function P() { return h('p', null, Array.prototype.slice.call(arguments)); }
  function bullets(arr) { return h('ul', { 'class': 'ld-ul' }, arr.map(function (x) { return h('li', null, x); })); }
  function lc(a) { return a.length ? a.slice(0, -1).join(', ') + (a.length > 1 ? ' and ' : '') + a[a.length - 1] : ''; }
  function table(rows) { return h('table', { 'class': 'ld-kv' }, rows.filter(function (r) { return r[1]; }).map(function (r) { return h('tr', null, h('th', null, r[0]), h('td', null, r[1])); })); }

  /* ---------- catalogue: title, ref code, layout, and the details the issuing department fills in */
  var F = function (k, l, ph) { return { k: k, l: l, ph: ph || '' }; };
  var KINDS = {
    'relieving-letter': { t: 'Relieving Letter', c: 'REL', s: 'letter' },
    'experience-letter': { t: 'Experience Certificate', c: 'EXP', s: 'letter' },
    'offer-letter': { t: 'Offer of Employment', c: 'OFR', s: 'letter', f: [F('designation', 'Designation offered'), F('location', 'Work location'), F('ctc', 'Annual CTC (INR)', '1200000'), F('joining', 'Date of joining', '2026-01-05'), F('probation', 'Probation', '6 months'), F('reporting_to', 'Reporting to'), F('valid_until', 'Offer valid until', '2026-01-02')] },
    'appointment-letter': { t: 'Appointment Letter', c: 'APT', s: 'letter', f: [F('designation', 'Designation'), F('effective', 'Effective from', '2026-01-05'), F('ctc', 'Annual CTC (INR)'), F('probation', 'Probation', '6 months'), F('notice', 'Notice period', '60 days'), F('hours', 'Working hours', '9:30 am to 6:30 pm, Monday to Friday')] },
    'increment-letters': { t: 'Increment Letter', c: 'INC', s: 'letter', f: [F('effective', 'Effective from', '2026-04-01'), F('old_ctc', 'Previous annual CTC (INR)'), F('new_ctc', 'Revised annual CTC (INR)'), F('designation', 'Designation')] },
    'promotion-letter': { t: 'Promotion Letter', c: 'PRM', s: 'letter', f: [F('effective', 'Effective from', '2026-04-01'), F('new_designation', 'New designation'), F('new_grade', 'New grade'), F('new_ctc', 'Revised annual CTC (INR)')] },
    'appraisal-letters': { t: 'Appraisal Letter', c: 'APR', s: 'letter', f: [F('period', 'Review period', 'April 2025 to March 2026'), F('rating', 'Rating', 'Exceeds expectations'), F('remarks', 'Remarks')] },
    'bonus-letters': { t: 'Bonus Letter', c: 'BON', s: 'letter', f: [F('amount', 'Bonus amount (INR)'), F('fy', 'Financial year', '2025-26'), F('paid_on', 'Payout date', '2026-03-31')] },
    'nda-noncompete': { t: 'Non-Disclosure and Non-Compete Agreement', c: 'NDA', s: 'agreement', f: [F('months', 'Non-compete period (months)', '6'), F('area', 'Area covered', 'India')] },
    'confidentiality-agreement': { t: 'Confidentiality Agreement', c: 'CNF', s: 'agreement', f: [F('years', 'Duty of confidence after exit (years)', '2')] },
    'payslips': { t: 'Payslip', c: 'PAY', s: 'statement', f: [F('month', 'Pay month', 'November 2026'), F('days', 'Days paid', '30'), F('basic', 'Basic'), F('hra', 'House rent allowance'), F('special', 'Special allowance'), F('other_earn', 'Other earnings'), F('pf', 'Provident fund'), F('pt', 'Professional tax'), F('tds', 'Income tax (TDS)'), F('other_ded', 'Other deductions'), F('paid_on', 'Paid on', '2026-11-30')] },
    'fnf-settlement': { t: 'Full and Final Settlement Statement', c: 'FNF', s: 'statement', f: [F('salary', 'Salary up to last day'), F('leave', 'Leave encashment'), F('bonus', 'Bonus or incentive'), F('reimb', 'Reimbursements'), F('other_earn', 'Other payments'), F('pf', 'Provident fund'), F('pt', 'Professional tax'), F('tds', 'Income tax (TDS)'), F('notice', 'Notice period shortfall'), F('adv', 'Advances and recoveries'), F('paid_on', 'Payment date', '2027-01-25')] },
    'leave-encashment': { t: 'Leave Encashment Statement', c: 'LVE', s: 'statement', f: [F('days', 'Leave days encashed'), F('per_day', 'Amount per day (INR)'), F('basis', 'Calculation basis', 'Basic salary / 30')] },
    'gratuity': { t: 'Gratuity Statement', c: 'GRT', s: 'statement', f: [F('years', 'Completed years of service'), F('last_basic', 'Last drawn basic plus DA (INR per month)'), F('paid_on', 'Payment date', '2027-01-25')] },
    'form-16': { t: 'Tax Deduction Summary (Form 16 cover)', c: 'F16', s: 'statement', f: [F('fy', 'Financial year', '2026-27'), F('ay', 'Assessment year', '2027-28'), F('gross', 'Gross salary (INR)'), F('deductions', 'Deductions under Chapter VI-A (INR)'), F('taxable', 'Taxable income (INR)'), F('tds', 'Tax deducted (INR)')] },
    'no-dues': { t: 'No Dues Certificate', c: 'NDC', s: 'cert' },
    'pf-documents': { t: 'Provident Fund Exit Confirmation', c: 'PFC', s: 'cert', f: [F('doe', 'Date of exit updated on EPFO', '2027-01-05')] },
    'health-insurance': { t: 'Health Insurance Continuation Note', c: 'HLT', s: 'cert', f: [F('policy', 'Policy number'), F('insurer', 'Insurer'), F('cover_until', 'Cover continues until', '2027-02-04')] },
    'id-card-copy': { t: 'Identity Card and Access Record', c: 'IDC', s: 'cert' },
    'joining-kit': { t: 'Joining Kit Acknowledgement', c: 'JNK', s: 'cert' },
    'form-12bb': { t: 'Investment Declaration Acknowledgement', c: 'IDA', s: 'cert', f: [F('fy', 'Financial year', '2026-27'), F('declared', 'Declared amount (INR)'), F('verified', 'Proofs verified (INR)')] }
  };

  /* ---------- shared page parts */
  function mark(L) { return L.logo ? h('img', { src: L.logo, alt: '', 'class': 'ld-img' }) : h('div', { 'class': 'ld-mark' }, (L.company || 'I3').split(/\s+/).slice(0, 2).map(function (w) { return w[0]; }).join('')); }
  function head(L, ref, date, place) {
    return h('header', { 'class': 'ld-head' },
      h('div', { 'class': 'ld-brand' }, mark(L), h('div', null, h('b', null, L.company), h('span', null, L.address))),
      h('div', { 'class': 'ld-contact' }, [L.cin && 'CIN: ' + L.cin, L.phone, L.email, L.website].filter(Boolean).map(function (t) { return h('span', null, t); })),
      h('div', { 'class': 'ld-ref' }, h('span', null, 'Ref: ', h('b', null, ref)), h('span', null, [L.place, dlong(date)].filter(Boolean).join(', '))));
  }
  function sign(L) {
    return h('div', { 'class': 'ld-sign' },
      h('div', null, L.signature ? h('img', { src: L.signature, alt: '', 'class': 'ld-sig' }) : h('div', { 'class': 'ld-line' }), h('b', null, L.signatory), h('span', null, L.title), h('span', null, 'For ' + L.company)),
      h('div', { 'class': 'ld-seal' }, L.seal ? h('img', { src: L.seal, alt: 'Company seal' }) : h('span', null, 'Company seal')));
  }
  function qr(text) {
    var span = h('span', { 'class': 'ld-qr' });
    try { var q = window.qrcode(0, 'M'); q.addData(text); q.make(); span.innerHTML = q.createSvgTag({ cellSize: 3, margin: 0, scalable: true }); span.firstChild.setAttribute('role', 'img'); span.firstChild.setAttribute('aria-label', 'Verification QR code'); } catch (e) { span.textContent = ''; }
    return span;
  }
  function verifyBlock(R, ref, released, full) {
    var base = location.origin + location.pathname.replace(/\/(admin|portal|staff)(\/.*)?$/, '') + '/verify/';
    if (!R) return h('div', { 'class': 'ld-ver none' }, h('div', { 'class': 'ld-qrph' }, 'QR'), h('div', null, h('b', null, 'Verification'), h('span', null, 'A QR code and verification code are added when the document is released.')));
    return h('div', { 'class': 'ld-ver' + (released ? '' : ' none') }, released ? qr(base + '?c=' + R.code) : h('div', { 'class': 'ld-qrph' }, 'QR'),
      h('div', null, h('b', null, released ? 'Digitally verified document' : 'Not yet released'), h('span', null, 'Verification code: ', h('b', null, R.code)), h('span', null, released ? 'Scan the code, or enter it at ' + base.replace(/^https?:\/\//, '') + ' to confirm this document is genuine.' : 'This copy is valid only after the administrator releases it.')));
  }
  function foot(L, ref, R, released) {
    var ap = released && R && R.approvals && R.approvals.length ? h('div', { 'class': 'ld-appr' }, h('b', null, 'Approved digitally by'), R.approvals.map(function (a) { return h('span', null, a.dept + (a.by ? ': ' + a.by : '') + (a.on ? ', ' + dlong(a.on) : '')); })) : null;
    return h('footer', { 'class': 'ld-foot' }, ap, verifyBlock(R, ref, released), h('div', { 'class': 'ld-fr' }, barcode(ref, 30), h('span', null, 'Computer-generated document. Alteration makes it invalid.')));
  }
  function micro(L) { var t = (L.company || '').toUpperCase() + ' · ORIGINAL · ', s = ''; for (var i = 0; i < 14; i++) s += t; return h('div', { 'class': 'ld-micro', 'aria-hidden': 'true' }, s); }
  function stamp(R, released) { return released ? h('div', { 'class': 'ld-stamp', 'aria-hidden': 'true' }, h('b', null, 'VERIFIED'), h('span', null, R.code)) : null; }

  /* ---------- bodies */
  function bodyOf(key, D, o, d) {
    var R = D.role || null, L = D.letterhead, E = D.employee, nm = E.name, role = E.designation + (E.department ? ' (' + E.department + ')' : ''), pro = E.gender === 'Female' ? ['she', 'her'] : E.gender === 'Male' ? ['he', 'his'] : ['they', 'their'], date = o.date, b = [];
    var dt = function (x) { return dlong(x) || ''; };
    if (key === 'relieving-letter') {
      b.push(P('Dear ' + nm + ','));
      b.push(P('This is to confirm that you were employed with ' + L.company + ' as ', val(role, 120), ' from ', val(dt(E.joining_date), 90), '. You tendered your resignation on ', val(dt(E.resignation_date), 90), E.resignation_accepted_on ? ', which was accepted on ' + dt(E.resignation_accepted_on) : '', '.'));
      b.push(P('You are relieved from your duties at the close of business hours on ', val(dt(E.last_working_day), 90), '. You have completed the handover and returned the company property assigned to you, subject to the clearance records on file.'));
      if (R && R.responsibilities.length) b.push(P('In your role as ' + R.name + ', you were responsible for ' + lc(R.responsibilities.slice(0, 3).map(function (x) { return x.charAt(0).toLowerCase() + x.slice(1); })) + '.'));
      if (R && R.handover.length) { b.push(P('As required for this role, the following handover was completed before you were relieved:')); b.push(bullets(R.handover)); }
      b.push(P('Your full and final settlement will be processed as per company policy and paid to your registered bank account. All other terms of your employment, including confidentiality and non-solicitation, continue to apply after your exit.'));
      b.push(P('We thank you for your contribution and wish you every success in your future endeavours.'));
      b.push(P('Yours sincerely,'));
    } else if (key === 'experience-letter') {
      b.push(P('To whom it may concern,'));
      b.push(P('This is to certify that ' + nm + (E.father_name ? ', ' + (E.gender === 'Female' ? 'daughter' : 'son') + ' of ' + E.father_name + ',' : '') + ' (Employee code ' + (E.code || '______') + ') worked with ' + L.company + ' from ' + (dt(E.joining_date) || '______') + ' to ' + (dt(E.last_working_day) || '______') + (E.tenure ? ', a period of ' + E.tenure : '') + '. Last designation held: ' + (role || '______') + (E.location ? ', based at ' + E.location : '') + '.'));
      if (R) {
        b.push(P('As ' + R.name + ', ' + nm + ' ' + R.summary.charAt(0).toLowerCase() + R.summary.slice(1).replace(/\.$/, '') + '. The main responsibilities of the role were:'));
        b.push(bullets(R.responsibilities));
        var sk = (E.skills ? E.skills.split(/[,;\n]/).map(function (x) { return x.trim(); }).filter(Boolean) : []).concat(R.skills).filter(function (x, i, a) { return a.indexOf(x) === i; }).slice(0, 8);
        if (sk.length) b.push(P('Skills and technologies used in the role include ' + lc(sk) + (R.tools.length ? ', with tools such as ' + lc(R.tools) : '') + '.'));
      }
      else b.push(P(E.skills ? 'During ' + pro[1] + ' tenure, ' + nm + ' worked on ' + E.skills + '.' : 'During ' + pro[1] + ' tenure, ' + nm + ' discharged ' + pro[1] + ' responsibilities diligently.'));
      b.push(P('Conduct and performance were found satisfactory. ' + nm + ' was relieved from duties on ' + (dt(E.last_working_day) || '______') + ' at ' + pro[1] + ' own request.'));
      b.push(P('We wish ' + nm + ' all the best in ' + pro[1] + ' future career.'));
    } else if (key === 'offer-letter') {
      b.push(P('Dear ' + nm + ','));
      b.push(P('We are pleased to offer you the position of ', val(d.designation || E.designation, 120), ' at ' + L.company + (d.location || E.location ? ', based at ' + (d.location || E.location) : '') + '. You will report to ', val(d.reporting_to || E.manager, 100), '.'));
      b.push(table([['Annual CTC', money(d.ctc) || '____________'], ['Date of joining', dt(d.joining || E.joining_date) || '____________'], ['Probation', d.probation || '____________'], ['Offer valid until', dt(d.valid_until) || '____________']]));
      if (R) { b.push(P('Your role of ' + R.name + ' includes the following responsibilities:')); b.push(bullets(R.responsibilities)); var rq = []; if (R.qualification) rq.push('qualification: ' + R.qualification); if (R.min_years) rq.push('at least ' + R.min_years + (R.min_years === 1 ? ' year' : ' years') + ' of relevant experience'); if (R.skills.length) rq.push('skills in ' + lc(R.skills)); if (rq.length) b.push(P('The role expects ' + rq.join('; ') + '.')); }
      b.push(P('This offer is subject to satisfactory background verification and submission of the documents listed in the joining kit. Your detailed terms will be given in the appointment letter.'));
      b.push(P('Please sign and return a copy of this letter by the validity date to confirm your acceptance. We look forward to working with you.'));
      b.push(P('Yours sincerely,'));
    } else if (key === 'appointment-letter') {
      b.push(P('Dear ' + nm + ','));
      b.push(P('Further to our offer, we are pleased to appoint you as ', val(d.designation || E.designation, 120), ' with effect from ', val(dt(d.effective || E.joining_date), 90), ' on the following terms.'));
      b.push(table([['Annual CTC', money(d.ctc) || '____________'], ['Probation', d.probation || '____________'], ['Notice period', d.notice || (E.notice_days ? E.notice_days + ' days' : '____________')], ['Working hours', d.hours || '____________'], ['Place of work', E.location || '____________']]));
      if (R) { b.push(P('As ' + R.name + ', your duties will include:')); b.push(bullets(R.responsibilities)); }
      b.push(P('Your employment is governed by the company policies as amended from time to time, including those on confidentiality, conflict of interest and code of conduct. Please sign the duplicate copy as your acceptance.'));
      b.push(P('Yours sincerely,'));
    } else if (key === 'increment-letters') {
      b.push(P('Dear ' + nm + ','));
      b.push(P('We are pleased to inform you that, in recognition of your performance, your compensation is revised with effect from ', val(dt(d.effective), 90), '.'));
      b.push(table([['Designation', d.designation || E.designation], ['Previous annual CTC', money(d.old_ctc)], ['Revised annual CTC', money(d.new_ctc) || '____________']]));
      b.push(P('All other terms of your employment remain unchanged. Please keep this revision confidential.'));
      b.push(P('Yours sincerely,'));
    } else if (key === 'promotion-letter') {
      b.push(P('Dear ' + nm + ','));
      b.push(P('Congratulations. Based on your performance and contribution, you are promoted to the position of ', val(d.new_designation, 120), ' with effect from ', val(dt(d.effective), 90), '.'));
      b.push(table([['Previous designation', E.designation], ['New designation', d.new_designation], ['Grade', d.new_grade], ['Revised annual CTC', money(d.new_ctc)]]));
      b.push(P('All other terms and conditions of your employment remain unchanged.'));
      b.push(P('Yours sincerely,'));
    } else if (key === 'appraisal-letters') {
      b.push(P('Dear ' + nm + ','));
      b.push(P('This letter records the outcome of your performance review for the period ', val(d.period, 150), '.'));
      b.push(table([['Rating', d.rating], ['Remarks', d.remarks], ['Designation', E.designation]]));
      b.push(P('Thank you for your contribution. We look forward to your continued success.'));
      b.push(P('Yours sincerely,'));
    } else if (key === 'bonus-letters') {
      b.push(P('Dear ' + nm + ','));
      b.push(P('We are pleased to inform you that you are awarded a bonus for the financial year ', val(d.fy, 70), '.'));
      b.push(table([['Bonus amount', money(d.amount) || '____________'], ['Payout date', dt(d.paid_on) || '____________']]));
      b.push(P('The bonus is subject to applicable taxes and will be paid with your salary. It does not form part of your fixed compensation.'));
      b.push(P('Yours sincerely,'));
    } else if (key === 'nda-noncompete' || key === 'confidentiality-agreement') {
      var nc = key === 'nda-noncompete', cl = [];
      b.push(P('This agreement is made on ' + (dt(date) || '______') + ' between ' + L.company + ' (the "Company") and ' + nm + ' (the "Employee", Employee code ' + (E.code || '______') + ').'));
      cl.push('The Employee will keep every confidential, proprietary or client information of the Company secret and will not use it for any purpose other than the Company’s work.');
      cl.push('This duty continues after the employment ends, for ' + (nc ? 'as long as the information remains confidential' : (d.years || '2') + ' years from the last working day') + '.');
      cl.push('On exit, the Employee will return all documents, data, devices and credentials belonging to the Company and will not keep any copy.');
      if (nc) { cl.push('For ' + (d.months || '6') + ' months from the last working day, the Employee will not join or advise a direct competitor in ' + (d.area || 'India') + ' in a role that uses the Company’s confidential information.'); cl.push('The Employee will not solicit the Company’s clients or employees during the same period.'); }
      cl.push('Breach of this agreement may cause the Company serious loss and the Company may seek remedies available under law. The laws of India apply and courts at ' + (L.place || 'the Company’s registered office') + ' have jurisdiction.');
      b.push(h('ol', { 'class': 'ld-cl' }, cl.map(function (c) { return h('li', null, c); })));
    }
    return b;
  }

  function statement(key, D, o, d) {
    var E = D.employee, out = [], row = function (a, v) { return [a, num(v)]; };
    function grid(title, rows, totalLabel) {
      var tot = rows.reduce(function (s, r) { return s + r[1]; }, 0);
      return { tot: tot, el: h('table', { 'class': 'ld-grid' }, h('tr', null, h('th', null, title), h('th', { 'class': 'amt' }, 'Amount (INR)')), rows.map(function (r) { return h('tr', null, h('td', null, r[0]), h('td', { 'class': 'amt' }, r[1] ? inr(r[1]) : h('span', { 'class': 'ld-dash' }, '–'))); }), h('tr', { 'class': 'sub' }, h('td', null, totalLabel), h('td', { 'class': 'amt' }, inr(tot)))) };
    }
    function netBox(label, v) { return h('div', { 'class': 'ld-net' }, h('div', null, h('span', null, label), h('b', null, 'INR ' + inr(v))), h('p', null, 'Rupees ' + words(v) + ' only')); }
    var info = table([['Employee name', E.name], ['Employee code', E.code], ['Designation', E.designation], ['Department', E.department], ['Date of joining', dlong(E.joining_date)], ['Location', E.location], ['PAN', E.pan], ['UAN', E.uan]]);
    if (key === 'payslips') {
      out.push(h('div', { 'class': 'ld-two' }, info, table([['Pay month', d.month], ['Days paid', d.days], ['Paid on', dlong(d.paid_on)], ['Last working day', dlong(E.last_working_day)]])));
      var e = grid('Earnings', [row('Basic', d.basic), row('House rent allowance', d.hra), row('Special allowance', d.special), row('Other earnings', d.other_earn)], 'Gross earnings');
      var x = grid('Deductions', [row('Provident fund', d.pf), row('Professional tax', d.pt), row('Income tax (TDS)', d.tds), row('Other deductions', d.other_ded)], 'Total deductions');
      out.push(h('div', { 'class': 'ld-two' }, e.el, x.el)); out.push(netBox('Net pay', e.tot - x.tot));
      out.push(h('p', { 'class': 'ld-note' }, 'This payslip is generated by the payroll system and does not need a signature.'));
    } else if (key === 'fnf-settlement') {
      out.push(info);
      var e2 = grid('Earnings', [row('Salary up to the last working day', d.salary), row('Leave encashment', d.leave), row('Bonus or incentive', d.bonus), row('Reimbursements', d.reimb), row('Other payments', d.other_earn)], 'Total earnings');
      var x2 = grid('Deductions', [row('Provident fund', d.pf), row('Professional tax', d.pt), row('Income tax (TDS)', d.tds), row('Notice period shortfall', d.notice), row('Advances and other recoveries', d.adv)], 'Total deductions');
      out.push(e2.el, x2.el); out.push(netBox('Net amount payable', e2.tot - x2.tot));
      out.push(h('p', { 'class': 'ld-note' }, (d.paid_on ? 'To be paid on ' + dlong(d.paid_on) + ' to your registered bank account. ' : '') + 'This statement is subject to the final payroll run.'));
    } else if (key === 'leave-encashment') {
      var amt = num(d.days) * num(d.per_day);
      out.push(info, table([['Leave days encashed', d.days], ['Amount per day', d.per_day ? 'INR ' + inr(d.per_day) : ''], ['Basis', d.basis]]), netBox('Leave encashment payable', amt));
    } else if (key === 'gratuity') {
      var g = Math.round(num(d.last_basic) * 15 / 26 * num(d.years));
      out.push(info, table([['Completed years of service', d.years], ['Last drawn basic plus DA (per month)', d.last_basic ? 'INR ' + inr(d.last_basic) : ''], ['Formula', 'Last drawn salary × 15 / 26 × years of service'], ['Payment date', dlong(d.paid_on)]]), netBox('Gratuity payable', g));
    } else if (key === 'form-16') {
      out.push(info, table([['Financial year', d.fy], ['Assessment year', d.ay], ['Gross salary', d.gross ? 'INR ' + inr(d.gross) : ''], ['Deductions under Chapter VI-A', d.deductions ? 'INR ' + inr(d.deductions) : ''], ['Taxable income', d.taxable ? 'INR ' + inr(d.taxable) : ''], ['Tax deducted at source', d.tds ? 'INR ' + inr(d.tds) : '']]));
      out.push(h('p', { 'class': 'ld-note' }, 'This is a summary. The official Form 16 (Part A and Part B) is downloaded from the TRACES portal and must match Form 26AS.'));
    }
    return out;
  }

  function cert(key, D, o, d) {
    var L = D.letterhead, E = D.employee, nm = E.name, b = [], date = o.date;
    if (key === 'no-dues') {
      var items = D.clearance || [];
      b.push(P('This is to certify that ' + nm + ' (Employee code ' + (E.code || '______') + ', ' + (E.designation || '______') + ') has completed the clearance below as of ' + dlong(date) + '.'));
      b.push(h('table', { 'class': 'ld-grid' }, h('tr', null, ['Department', 'Item', 'Status', 'Date'].map(function (x) { return h('th', null, x); })), items.length ? items.map(function (it) { return h('tr', null, h('td', null, it.owner), h('td', null, it.title), h('td', { 'class': it.status === 'cleared' ? 'ok' : '' }, it.status === 'cleared' ? 'Cleared' : it.status === 'na' ? 'Not applicable' : 'Pending'), h('td', null, dlong(it.cleared_on) || '')); }) : h('tr', null, h('td', { colspan: 4 }, 'No clearance items recorded.'))));
      var open = items.filter(function (i) { return i.status === 'pending'; }).length;
      b.push(P(open ? open + ' item(s) are still pending. This certificate is complete only after every item is cleared.' : 'All departments have cleared the employee. The company has no dues outstanding from ' + nm + ', except the full and final settlement if not yet paid.'));
    } else if (key === 'pf-documents') {
      b.push(P('This is to confirm that ' + nm + ' (Employee code ' + (E.code || '______') + ') was a member of the Employees’ Provident Fund during employment with ' + L.company + '.'));
      b.push(table([['UAN', E.uan], ['Date of joining', dlong(E.joining_date)], ['Date of exit', dlong(E.last_working_day)], ['Exit updated on EPFO', dlong(d.doe)]]));
      b.push(P('The date of exit has been updated by the employer. The member may transfer or withdraw the provident fund through the EPFO member portal after completing KYC.'));
    } else if (key === 'health-insurance') {
      b.push(P('This note confirms the group health insurance of ' + nm + ' (Employee code ' + (E.code || '______') + ') with ' + L.company + '.'));
      b.push(table([['Policy number', d.policy], ['Insurer', d.insurer], ['Cover continues until', dlong(d.cover_until)]]));
      b.push(P('After this date, the member may port the cover to an individual policy with the insurer. Please apply within the time the insurer allows.'));
    } else if (key === 'id-card-copy') {
      b.push(P('This is to record that the identity card and access credentials issued to ' + nm + ' (Employee code ' + (E.code || '______') + ') have been returned and deactivated as of ' + dlong(date) + '.'));
      b.push(table([['Employee name', nm], ['Employee code', E.code], ['Designation', E.designation], ['Location', E.location]]));
    } else if (key === 'form-12bb') {
      b.push(P('We acknowledge the investment declaration of ' + nm + ' for the financial year ' + (d.fy || '______') + '.'));
      b.push(table([['Financial year', d.fy], ['Amount declared', d.declared ? 'INR ' + inr(d.declared) : ''], ['Proofs verified', d.verified ? 'INR ' + inr(d.verified) : '']]));
    } else {
      b.push(P('This document confirms the release of ' + (o.title || 'the requested document') + ' to ' + nm + ' (Employee code ' + (E.code || '______') + ') after approval by the concerned departments on ' + dlong(date) + '.'));
      b.push(table([['Employee name', nm], ['Designation', E.designation], ['Department', E.department]]));
    }
    return b;
  }

  /* ---------- build */
  function build(key, D, o) {
    o = o || {}; var meta = KINDS[key] || { t: o.title || 'Document', c: 'DOC', s: 'cert' }, L = D.letterhead, E = D.employee, N = D.numbers || {}, R = D.request || null;
    var released = R ? (R.status === 'released' && !o.draft) : !o.draft, hasR = !!R, d = (R && R.data) || {};
    o.date = o.date || (R && R.released_on) || today();
    var ref = o.ref || ('I3/' + meta.c + '/' + o.date.slice(0, 4) + '/' + (R ? String(R.id).padStart(5, '0') : (N.registration || E.code || '0000')));
    var title = h('h1', { 'class': 'ld-title' }, meta.t), main;
    if (meta.s === 'letter' || meta.s === 'agreement') {
      var b = bodyOf(key, D, o, d);
      var kv = key === 'relieving-letter' || key === 'experience-letter' ? table([['Employee name', E.name], ['Employee code', E.code], ['Designation', E.designation], ['Department', E.department], ['Date of joining', dlong(E.joining_date)], ['Last working day', dlong(E.last_working_day)]]) : null;
      var tail = meta.s === 'agreement' ? h('div', { 'class': 'ld-sign two' }, h('div', null, h('div', { 'class': 'ld-line' }), h('b', null, 'For ' + L.company), h('span', null, L.signatory + ', ' + L.title)), h('div', null, h('div', { 'class': 'ld-line' }), h('b', null, 'Employee'), h('span', null, E.name))) : sign(L);
      var accept = key === 'offer-letter' ? h('div', { 'class': 'ld-accept' }, h('b', null, 'Acceptance'), h('p', null, 'I accept this offer on the terms above.'), h('div', { 'class': 'ld-line' }), h('span', null, 'Signature and date')) : null;
      main = T(title, kv, h('div', { 'class': 'ld-body' }, b), tail, accept);
    } else if (meta.s === 'statement') {
      main = T(title, h('div', { 'class': 'ld-body st' }, statement(key, D, o, d)), key === 'payslips' ? null : sign(L));
    } else {
      main = T(title, h('div', { 'class': 'ld-body' }, cert(key, D, o, d)), sign(L));
    }
    return h('article', { 'class': 'i3doc s-' + meta.s + (released ? '' : ' draft') }, micro(L), head(L, ref, o.date), (hasR ? stamp(R, released) : null), main, foot(L, ref, R, released), micro(L));
  }

  /* ---------- editor for the details the issuing department fills in */
  function openEditor(key, data, save) {
    var meta = KINDS[key]; if (!meta || !meta.f) return false;
    var ov = h('div', { 'class': 'ov', role: 'dialog', 'aria-modal': 'true' }), ins = {}, err = h('p', { 'class': 'err', role: 'alert' });
    var form = h('div', { 'class': 'ld-ed' }, meta.f.map(function (f) { var i = h('input', { type: 'text', maxlength: 200, placeholder: f.ph || '', 'aria-label': f.l }); i.value = (data || {})[f.k] || ''; ins[f.k] = i; return h('label', { 'class': 'f' }, f.l, i); }));
    function close() { ov.remove(); }
    var box = h('div', { 'class': 'box wide' }, h('h2', null, meta.t + ': details'), h('p', { 'class': 'hint' }, 'These details are printed on the document. Dates use YYYY-MM-DD. Amounts are numbers only.'), form, err,
      h('div', { 'class': 'btns' }, h('button', { type: 'button', 'class': 'sec', onclick: close }, 'Cancel'), h('button', { type: 'button', onclick: function () { var o = {}; Object.keys(ins).forEach(function (k) { o[k] = ins[k].value; }); save(o).then(close).catch(function (e) { err.textContent = e.message || 'Could not save.'; }); } }, 'Save details')));
    ov.appendChild(box); ov.addEventListener('mousedown', function (e) { if (e.target === ov) close(); }); document.body.appendChild(ov); return true;
  }
  function print(el) {
    var wrap = h('div', { 'class': 'i3print-root' }); wrap.appendChild(el.cloneNode(true));
    var oldTitle = document.title, ref = el.querySelector('.ld-ref b'), tt = el.querySelector('.ld-title');
    document.title = ((tt ? tt.textContent : 'Document') + ' ' + (ref ? ref.textContent.replace(/\//g, '-') : '')).trim();
    document.body.appendChild(wrap); document.body.classList.add('i3printing');
    function done() { document.title = oldTitle; document.body.classList.remove('i3printing'); wrap.remove(); window.removeEventListener('afterprint', done); }
    window.addEventListener('afterprint', done); setTimeout(function () { window.print(); }, 100);
  }
  root.I3Letters = { build: build, print: print, KINDS: KINDS, openEditor: openEditor, hasTemplate: function (k) { return true; }, hasFields: function (k) { return !!(KINDS[k] && KINDS[k].f); }, dlong: dlong, words: words, inr: inr };
})(window);
