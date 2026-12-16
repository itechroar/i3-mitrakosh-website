// Draws an offer letter (A4) from the letter fields. Used by the admin panel, the HR panel and the candidate page.
(function (root) {
  'use strict';
  var MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null && x !== '') e.textContent = x; return e; }
  function put(p) { for (var i = 1; i < arguments.length; i++) if (arguments[i]) p.appendChild(arguments[i]); return p; }
  function dmy(s) { var p = String(s || '').slice(0, 10).split('-'); return p.length === 3 && p[0] ? parseInt(p[2], 10) + ' ' + MON[parseInt(p[1], 10) - 1] + ' ' + p[0] : ''; }
  function inr(n) { return 'Rs. ' + Number(n || 0).toLocaleString('en-IN'); }
  var ONES = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'], TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
  function two(n) { return n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? ' ' + ONES[n % 10] : ''); }
  function three(n) { return (n >= 100 ? ONES[Math.floor(n / 100)] + ' Hundred' + (n % 100 ? ' ' : '') : '') + (n % 100 ? two(n % 100) : ''); }
  function words(n) { // Indian system: thousand, lakh, crore
    n = Math.floor(Number(n) || 0); if (!n) return 'Zero';
    var out = [], parts = [[10000000, 'Crore'], [100000, 'Lakh'], [1000, 'Thousand']];
    parts.forEach(function (p) { if (n >= p[0]) { var q = Math.floor(n / p[0]); out.push((q >= 100 ? words(q) : two(q)) + ' ' + p[1]); n %= p[0]; } });
    if (n) out.push(three(n)); return out.join(' ');
  }
  function paras(t) { var f = document.createDocumentFragment(); String(t || '').split(/\n{2,}|\n/).forEach(function (x) { if (x.trim()) f.appendChild(el('p', '', x.trim())); }); return f; }
  function kv(rows) { var t = el('table', 'of-kv'); rows.forEach(function (r) { if (!r[1]) return; var tr = el('tr'); put(tr, el('th', '', r[0]), el('td', '', r[1])); t.appendChild(tr); }); return t; }

  function keyRows(d) { return [['Position', d.position], ['Department', d.department], ['Reporting to', d.reporting_to], ['Work location', d.location], ['Type of employment', d.employment_type], ['Date of joining', dmy(d.joining_date)],
    ['Probation', d.probation_months ? d.probation_months + ' months' : 'None'], ['Notice period', d.notice_days != null ? d.notice_days + ' days' : ''], ['Working hours', d.working_hours]]; }
  function safeImg(u) { return /^\/uploads\/[a-f0-9]+\.(png|jpg|webp|gif)$/.test(String(u || '')) ? u : ''; }
  function logoMark(d) {
    var u = safeImg(d.company_logo);
    if (u) { var i = el('img', 'of-mark of-logo'); i.src = u; i.alt = d.company + ' logo'; return i; }
    return put(el('div', 'of-mark'), el('b', '', String(d.company || 'AM').replace(/[^A-Za-z0-9]/g, '').slice(0, 2).toUpperCase()));
  }
  function contactLine(d) { return [d.company_phone, d.company_email, d.company_website].filter(Boolean).join('   |   '); }
  function addrBlock(d) {
    var a = el('div', 'of-addr');
    if (d.company_tagline) a.appendChild(el('div', 'of-tag', d.company_tagline));
    if (d.company_address) a.appendChild(el('div', '', d.company_address));
    var c = contactLine(d); if (c) a.appendChild(el('div', 'of-contact', c));
    return a;
  }
  function foot(d) {
    var f = el('footer', 'of-foot'), ids = [d.company_cin ? 'CIN ' + d.company_cin : '', d.company_gstin ? 'GSTIN ' + d.company_gstin : ''].filter(Boolean).join('   |   ');
    put(f, el('div', 'of-fl', 'Registered office: ' + (d.company_address || '')), ids ? el('div', '', ids) : null, contactLine(d) ? el('div', '', contactLine(d)) : null);
    return f;
  }
  function header(d, t) {
    var h = el('div', 'of-head'), name = el('div', 'of-co', d.company), adr = addrBlock(d);
    var mono = logoMark(d);
    if (t === 'executive') put(h, put(el('div', 'of-hd'), name, adr), mono);
    else if (t === 'elegant') put(h, mono, name, adr, el('div', 'of-title', 'Letter of offer'));
    else if (t === 'corporate') put(h, mono, put(el('div', 'of-hd'), name, adr), put(el('div', 'of-refbox'), el('small', '', 'Offer ref'), el('b', '', d._ref || '')));
    else if (t === 'royal') put(h, mono, name, adr, put(el('div', 'of-orn'), el('i'), el('b', '', '\u25C6'), el('i')), el('div', 'of-title', 'Offer of Employment'));
    else if (t === 'minimal') put(h, put(el('div', 'of-hd'), name, adr), el('div', 'of-title', 'Offer letter'));
    else if (t === 'swiss') put(h, put(el('div', 'of-sq')), put(el('div', 'of-hd'), name, adr), el('div', 'of-title', 'Offer of employment'));
    else if (t === 'sunrise') put(h, mono, put(el('div', 'of-hd'), name, adr));
    else if (t === 'legal') put(h, name, adr, el('div', 'of-rule2'), el('div', 'of-title', 'Letter of Offer'));
    else if (t === 'tech') put(h, put(el('div', 'of-hd'), name, adr), el('div', 'of-title', 'Offer letter'));
    else if (t === 'formal') put(h, mono, put(el('div', 'of-hd'), name, adr), el('div', 'of-title', 'Offer of Employment'));
    else put(h, name, adr);
    if (safeImg(d.company_logo) && !h.querySelector('.of-logo')) {
      var lg = logoMark(d), sq = h.querySelector('.of-sq');
      if (sq) h.replaceChild(lg, sq); else h.insertBefore(lg, h.firstChild);
    }
    return h;
  }
  function comp(d) {
    var w = el('div', 'of-comp'), t = el('table', 'of-tbl'); put(t, put(el('thead'), put(el('tr'), el('th', '', 'Component'), el('th', 'n', 'Per month'), el('th', 'n', 'Per year'))));
    var tb = el('tbody'); (d.components || []).forEach(function (c) { put(tb, put(el('tr'), put(el('td', ''), el('span', '', c.name), c.note ? el('small', 'of-cn', c.note) : null), el('td', 'n', inr(Math.round(c.annual / 12))), el('td', 'n', inr(c.annual)))); });
    put(tb, put(el('tr', 'tot'), el('td', '', 'Total cost to company (CTC)'), el('td', 'n', inr(Math.round(d.ctc / 12))), el('td', 'n', inr(d.ctc)))); t.appendChild(tb);
    put(w, t, el('p', 'of-words', 'Annual CTC in words: Rupees ' + words(d.ctc) + ' only.'), el('p', 'of-note', 'The amounts are before income tax and other deductions required by law. Statutory benefits such as provident fund apply as per the rules in force.'));
    return w;
  }
  function sign(d) {
    var s = el('div', 'of-sign'), sg = safeImg(d.company_signature), sl = safeImg(d.company_seal), area = el('div', 'of-sigarea');
    if (sg) { var i = el('img', 'of-sigimg'); i.src = sg; i.alt = 'Signature'; area.appendChild(i); }
    put(s, el('p', '', 'For ' + d.company), area, el('div', 'of-line'), el('b', '', d.signatory_name), el('span', '', d.signatory_title));
    if (sl) { var k = el('img', 'of-seal'); k.src = sl; k.alt = 'Company seal'; s.appendChild(k); }
    return s;
  }
  function accept(d, o) {
    var a = el('div', 'of-accept'); put(a, el('h4', '', 'Acceptance'), el('p', '', 'I, ' + d.candidate_name + ', have read and accept this offer and its terms. I will join on ' + dmy(d.joining_date) + '.'));
    if (o && o.accepted) put(a, el('p', 'of-done', 'Accepted online by ' + o.accepted.name + ' on ' + dmy(o.accepted.at) + '.'));
    else put(a, put(el('div', 'of-two'), put(el('div'), el('div', 'of-line'), el('span', '', 'Signature of candidate')), put(el('div'), el('div', 'of-line'), el('span', '', 'Date'))));
    return a;
  }
  // offer: { ref_no, template, data, accepted? }
  function render(offer, o) {
    o = o || {}; var d = Object.assign({}, offer.data || {}), t = offer.template || 'classic'; d._ref = offer.ref_no || 'Draft';
    var sheet = el('div', 'of of-' + t); sheet.style.setProperty('--m', (o.scale || 3.78) + 'px');
    var p1 = el('section', 'of-page of-p1'), p2 = el('section', 'of-page of-p2');
    var meta = put(el('div', 'of-meta'), el('span', '', 'Ref: ' + (offer.ref_no || 'Draft')), el('span', '', dmy(d.offer_date)));
    var to = put(el('div', 'of-to'), el('b', '', d.candidate_name), d.candidate_address ? el('div', '', d.candidate_address) : null, d.candidate_email ? el('div', '', d.candidate_email) : null);
    var body = el('div', 'of-body');
    put(body, meta, el('div', 'of-conf', 'Private and confidential'), to, el('h2', 'of-sub', 'Offer of employment: ' + (d.position || '')), el('p', '', 'Dear ' + String(d.candidate_name || '').split(' ')[0] + ','), paras(d.intro));
    if (t === 'modern') {
      put(body, el('p', '', 'Your annual cost to the company will be ' + inr(d.ctc) + '. The details are in Annexure A. This offer is valid until ' + dmy(d.valid_until) + '.'));
      var side = el('aside', 'of-side'); put(side, safeImg(d.company_logo) ? logoMark(d) : null, el('div', 'of-co', d.company), addrBlock(d), el('h3', '', 'Key terms'), kv(keyRows(d)));
      put(p1, side, put(el('div', 'of-main'), body));
    } else {
      put(body, el('h3', 'of-h3', 'Key terms'), kv(keyRows(d)), el('p', '', 'Your annual cost to the company will be ' + inr(d.ctc) + '. The details are in Annexure A. This offer is valid until ' + dmy(d.valid_until) + '.'));
      put(p1, header(d, t), body);
    }
    var tail = el('div', 'of-tail'); put(tail, el('p', '', d.closing), sign(d)); (t === 'modern' ? p1.querySelector('.of-main') : body).appendChild(tail);
    var inner = t === 'modern' ? el('div', 'of-main2') : el('div', 'of-body');
    put(inner, el('h3', 'of-h3', 'Annexure A: Compensation'), comp(d));
    var L = 'B';
    function lst(title, arr, cls) { if (!(arr || []).length) return; put(inner, el('h3', 'of-h3', title)); var u = el(cls || 'ul', 'of-list'); arr.forEach(function (x) { u.appendChild(el('li', '', x)); }); inner.appendChild(u); }
    if ((d.responsibilities || []).length) { lst('Annexure ' + L + ': Role and responsibilities', d.responsibilities); L = String.fromCharCode(L.charCodeAt(0) + 1); }
    if ((d.terms || []).length) { put(inner, el('h3', 'of-h3', 'Terms and conditions')); var ol = el('ol', 'of-terms'); d.terms.forEach(function (x) { var li = el('li'); put(li, x.title ? el('b', 'of-tt', x.title) : null, el('span', 'of-tx', x.text || '')); ol.appendChild(li); }); inner.appendChild(ol); }
    if ((d.benefits || []).length) { lst('Annexure ' + L + ': Benefits', d.benefits); L = String.fromCharCode(L.charCodeAt(0) + 1); }
    if ((d.documents || []).length) { lst('Annexure ' + L + ': Documents to bring on the joining date', d.documents); L = String.fromCharCode(L.charCodeAt(0) + 1); }
    lst('What happens next', d.next_steps, 'ol');
    inner.appendChild(accept(d, o));
    if (t !== 'modern') p2.appendChild(el('div', 'of-run', d.company + ' · ' + (offer.ref_no || 'Draft') + ' · ' + d.candidate_name));
    p2.appendChild(inner);
    p1.appendChild(foot(d)); p2.appendChild(foot(d));
    put(sheet, p1, p2); return sheet;
  }
  function print(offer, o) {
    var h = el('div', 'of-printroot'); h.appendChild(render(offer, Object.assign({}, o, { scale: 3.78 }))); document.body.appendChild(h); document.body.classList.add('of-printing');
    var done = function () { document.body.classList.remove('of-printing'); h.remove(); root.removeEventListener('afterprint', done); }; root.addEventListener('afterprint', done); setTimeout(function () { root.print(); }, 80); setTimeout(done, 60000);
  }
  root.I3Offer = { render: render, print: print, words: words, inr: inr, dmy: dmy };
})(window);
