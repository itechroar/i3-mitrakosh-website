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
  var KINDS = { 'relieving-letter': ['Relieving Letter', 'REL'], 'experience-letter': ['Experience Certificate', 'EXP'], 'no-dues': ['No Dues Certificate', 'NDC'], 'fnf-settlement': ['Full and Final Settlement Statement', 'FNF'] };

  function head(L, ref, date) {
    var logo = L.logo ? h('img', { src: L.logo, alt: '', 'class': 'ld-img' }) : h('div', { 'class': 'ld-mark' }, (L.company || 'I3').split(/\s+/).slice(0, 2).map(function (w) { return w[0]; }).join(''));
    return h('header', { 'class': 'ld-head' }, h('div', { 'class': 'ld-brand' }, logo, h('div', null, h('b', null, L.company), h('span', null, L.address))),
      h('div', { 'class': 'ld-contact' }, [L.cin && 'CIN: ' + L.cin, L.phone, L.email, L.website].filter(Boolean).map(function (t) { return h('span', null, t); })),
      h('div', { 'class': 'ld-ref' }, h('span', null, 'Ref: ', h('b', null, ref)), h('span', null, [L.place, dlong(date)].filter(Boolean).join(', '))));
  }
  function sign(L, who) {
    return h('div', { 'class': 'ld-sign' },
      h('div', null, L.signature ? h('img', { src: L.signature, alt: '', 'class': 'ld-sig' }) : h('div', { 'class': 'ld-line' }), h('b', null, L.signatory), h('span', null, L.title), h('span', null, 'For ' + L.company)),
      h('div', { 'class': 'ld-seal' }, L.seal ? h('img', { src: L.seal, alt: 'Company seal' }) : h('span', null, 'Company seal')));
  }
  function table(rows) { return h('table', { 'class': 'ld-kv' }, rows.filter(function (r) { return r[1]; }).map(function (r) { return h('tr', null, h('th', null, r[0]), h('td', null, r[1])); })); }
  function para(t) { return h('p', null, t); }
  var blank = function (w) { return h('span', { 'class': 'ld-blank', style: 'min-width:' + (w || 120) + 'px' }); };

  function build(kind, D, o) {
    o = o || {}; var L = D.letterhead, E = D.employee, N = D.numbers || {}, date = o.date || today();
    var def = KINDS[kind] || [o.title || 'Document release note', 'DOC'];
    var ref = o.ref || 'I3/HR/' + def[1] + '/' + (N.registration || E.code || '0000');
    var pro = E.gender === 'Female' ? ['she', 'her'] : E.gender === 'Male' ? ['he', 'his'] : ['they', 'their'];
    var nm = E.name, role = E.designation + (E.department ? ' (' + E.department + ')' : '');
    var body = [];
    if (kind === 'relieving-letter') {
      body.push(para('Dear ' + nm + ','));
      body.push(para('This is to confirm that you were employed with ' + L.company + ' as ' + (role || '______') + ' from ' + (dlong(E.joining_date) || '______') + '. You tendered your resignation on ' + (dlong(E.resignation_date) || '______') + (E.resignation_accepted_on ? ', which was accepted on ' + dlong(E.resignation_accepted_on) : '') + '.'));
      body.push(para('You are relieved from your duties at the close of business hours on ' + (dlong(E.last_working_day) || '______') + '. You have completed the handover and returned the company property assigned to you, subject to the clearance records on file.'));
      body.push(para('Your full and final settlement will be processed as per company policy and paid to your registered bank account. All other terms of your employment, including confidentiality and non-solicitation, continue to apply after your exit.'));
      body.push(para('We thank you for your contribution and wish you every success in your future endeavours.'));
      body.push(para('Yours sincerely,'));
    } else if (kind === 'experience-letter') {
      body.push(para('To whom it may concern,'));
      body.push(para('This is to certify that ' + nm + (E.father_name ? ', ' + (E.gender === 'Female' ? 'daughter' : 'son') + ' of ' + E.father_name + ',' : '') + ' (Employee code ' + (E.code || '______') + ') worked with ' + L.company + ' from ' + (dlong(E.joining_date) || '______') + ' to ' + (dlong(E.last_working_day) || '______') + (E.tenure ? ', a period of ' + E.tenure : '') + '. Last designation held: ' + (role || '______') + (E.location ? ', based at ' + E.location : '') + '.'));
      body.push(para(E.skills ? 'During ' + pro[1] + ' tenure, ' + nm + ' worked on ' + E.skills + '. ' : 'During ' + pro[1] + ' tenure, ' + nm + ' discharged ' + pro[1] + ' responsibilities diligently. '));
      body.push(para('Conduct and performance were found satisfactory. ' + nm + ' was relieved from duties on ' + (dlong(E.last_working_day) || '______') + ' at ' + pro[1] + ' own request.'));
      body.push(para('We wish ' + nm + ' all the best in ' + pro[1] + ' future career.'));
    } else if (kind === 'no-dues') {
      body.push(para('This is to certify that ' + nm + ' (Employee code ' + (E.code || '______') + ', ' + (E.designation || '______') + ') has completed the clearance below as of ' + dlong(date) + '.'));
      var items = D.clearance || [];
      body.push(h('table', { 'class': 'ld-grid' }, h('tr', null, ['Department', 'Item', 'Status', 'Date'].map(function (x) { return h('th', null, x); })),
        items.length ? items.map(function (it) { return h('tr', null, h('td', null, it.owner), h('td', null, it.title), h('td', { 'class': it.status === 'cleared' ? 'ok' : '' }, it.status === 'cleared' ? 'Cleared' : it.status === 'na' ? 'Not applicable' : 'Pending'), h('td', null, dlong(it.cleared_on) || '')); }) : h('tr', null, h('td', { colspan: 4 }, 'No clearance items recorded.'))));
      var open = items.filter(function (i) { return i.status === 'pending'; }).length;
      body.push(para(open ? open + ' item(s) are still pending. This certificate is issued only after every item is cleared.' : 'All departments have cleared the employee. The company has no dues outstanding from ' + nm + ' except the full and final settlement, if not yet paid.'));
    } else if (kind === 'fnf-settlement') {
      body.push(table([['Employee', nm + ' (' + (E.code || '') + ')'], ['Designation', role], ['Date of joining', dlong(E.joining_date)], ['Last working day', dlong(E.last_working_day)], ['Service', E.tenure], ['PAN', E.pan], ['UAN', E.uan]]));
      var money = function (t, r) { return h('table', { 'class': 'ld-grid' }, h('tr', null, h('th', null, t), h('th', { 'class': 'amt' }, 'Amount (INR)')), r.map(function (x) { return h('tr', null, h('td', null, x), h('td', { 'class': 'amt' }, blank(70))); })); };
      body.push(money('Earnings', ['Salary up to the last working day', 'Leave encashment', 'Bonus or incentive', 'Reimbursements', 'Other payments']));
      body.push(money('Deductions', ['Provident fund', 'Professional tax', 'Income tax (TDS)', 'Notice period shortfall', 'Advances and other recoveries']));
      body.push(h('table', { 'class': 'ld-grid total' }, h('tr', null, h('th', null, 'Net amount payable'), h('td', { 'class': 'amt' }, blank(70)))));
      body.push(para('Amounts are entered by Payroll and Finance. This statement is a computer-generated summary and is subject to the final payroll run.'));
    } else {
      body.push(para('Dear ' + nm + ','));
      body.push(para('We confirm that the following document has been released to you after approval by the concerned departments: ' + (o.title || def[0]) + '. You can download it from your dashboard.'));
      body.push(para('Yours sincerely,'));
    }
    var needsSign = kind !== 'no-dues' || true;
    var sheet = h('article', { 'class': 'i3doc' + (o.draft ? ' draft' : '') },
      o.draft ? null : null,
      head(L, ref, date),
      h('h1', { 'class': 'ld-title' }, def[0]),
      kind === 'relieving-letter' || kind === 'experience-letter' ? table([['Employee name', nm], ['Employee code', E.code], ['Designation', E.designation], ['Department', E.department], ['Date of joining', dlong(E.joining_date)], ['Last working day', dlong(E.last_working_day)]]) : null,
      h('div', { 'class': 'ld-body' }, body),
      needsSign ? sign(L) : null,
      h('footer', { 'class': 'ld-foot' }, h('span', null, 'This is a computer-generated document. Verify the reference number with the HR department.'), barcode(ref, 34)));
    return sheet;
  }
  function print(el) {
    var wrap = h('div', { 'class': 'i3print-root' }); wrap.appendChild(el.cloneNode(true));
    document.body.appendChild(wrap); document.body.classList.add('i3printing');
    function done() { document.body.classList.remove('i3printing'); wrap.remove(); window.removeEventListener('afterprint', done); }
    window.addEventListener('afterprint', done); setTimeout(function () { window.print(); }, 100);
  }
  root.I3Letters = { build: build, print: print, KINDS: KINDS, hasTemplate: function (k) { return !!KINDS[k]; }, dlong: dlong };
})(window);
