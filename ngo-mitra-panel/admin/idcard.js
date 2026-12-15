// Draws an employee ID card (front and back) from card data. Shared by the admin panel and the
// employee dashboard so both always show exactly the same card. CR80 size: 85.6 x 54 mm.
(function (root) {
  'use strict';
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null && text !== '') e.textContent = text; return e; }
  function put(parent) { for (var i = 1; i < arguments.length; i++) if (arguments[i]) parent.appendChild(arguments[i]); return parent; }
  function dmy(s) { var p = String(s || '').slice(0, 10).split('-'); return p.length === 3 && p[0] ? parseInt(p[2], 10) + ' ' + MON[parseInt(p[1], 10) - 1] + ' ' + p[0] : ''; }
  function initials(n) { return String(n || '?').trim().split(/\s+/).slice(0, 2).map(function (x) { return x[0]; }).join('').toUpperCase(); }
  function row(k, v) { if (!v) return null; var r = el('div', 'idc-r'); put(r, el('span', 'idc-k', k), el('span', 'idc-v', v)); return r; }
  function qr(text) {
    var s = el('span', 'idc-qr');
    try { var q = root.qrcode(0, 'M'); q.addData(text); q.make(); s.innerHTML = q.createSvgTag({ cellSize: 3, margin: 0, scalable: true }); var svg = s.firstChild; svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'QR code to verify this card'); }
    catch (e) { s.textContent = 'QR'; }
    return s;
  }
  function photo(d, o, cls) {
    var w = el('div', 'idc-photo ' + (cls || ''));
    if (o.photo) { var i = el('img'); i.src = o.photo; i.alt = 'Photo of ' + (d.name || 'employee'); w.appendChild(i); } else w.appendChild(el('b', '', initials(d.name)));
    return w;
  }
  function brand(d) { var b = el('div', 'idc-brand'); put(b, el('i', '', String(d.company || 'NM').replace(/[^A-Za-z0-9]/g, '').slice(0, 2).toUpperCase() || 'NM'), el('span', '', d.company || 'Company')); return b; }
  function verifyUrl(c) { return (root.location ? root.location.origin : '') + '/verify/?c=' + encodeURIComponent(c.verify_code || ''); }

  function front(c, o) {
    var d = c.data || {}, t = c.template, root_ = el('div', 'idc-face idc-front');
    var name = el('div', 'idc-name', d.name), role = el('div', 'idc-role', d.designation), dept = el('div', 'idc-dept', d.department);
    var rows = el('div', 'idc-rows'); put(rows, row('Employee ID', d.code), row('ID no.', d.id_no), row('Joined', dmy(d.joined)), row('Blood group', d.blood_group));
    var foot = el('div', 'idc-foot'); put(foot, el('span', '', c.card_no), el('span', '', c.valid_until ? 'Valid until ' + dmy(c.valid_until) : ''));
    if (t === 'landscape' || t === 'royal') {
      put(root_, put(el('div', 'idc-top'), brand(d)), put(el('div', 'idc-main'), photo(d, o), put(el('div', 'idc-info'), name, role, dept, rows)), foot);
    } else if (t === 'modern' || t === 'graphite') {
      put(root_, el('div', 'idc-stripe'), put(el('div', 'idc-body'), brand(d), photo(d, o), name, role, dept, rows), foot);
    } else {
      put(root_, put(el('div', 'idc-top'), brand(d)), put(el('div', 'idc-body'), photo(d, o), name, role, dept, rows), foot);
    }
    return root_;
  }
  function back(c, o) {
    var d = c.data || {}, f = el('div', 'idc-face idc-backface');
    var sign = el('div', 'idc-sign'); if (o.signature) { var i = el('img'); i.src = o.signature; i.alt = 'Signature of ' + (d.name || 'employee'); sign.appendChild(i); } put(sign, el('small', '', 'Signature of holder'));
    var emerg = el('div', 'idc-rows'); put(emerg, row('Emergency', d.emergency_name), row('Phone', d.emergency_phone), row('Blood group', d.blood_group), row('Email', d.work_email));
    var ver = el('div', 'idc-ver'); put(ver, qr(verifyUrl(c)), put(el('div', ''), el('b', '', 'Scan to verify'), el('span', '', c.verify_code || ''), el('span', '', 'Issued ' + dmy(c.issued_on))));
    var rules = el('p', 'idc-small', 'This card belongs to ' + (d.company || 'the company') + ' and must be carried at work. If found, please return it to the address below.');
    put(f, el('div', 'idc-bar', 'Employee identity card'), put(el('div', 'idc-body'), emerg, sign, rules, el('div', 'idc-addr', [d.company, d.address, d.helpline ? 'Helpline: ' + d.helpline : ''].filter(Boolean).join(' · ')), ver));
    return f;
  }
  // side: 'front' or 'back'. o: { photo: url, signature: url, scale: pixels per mm }
  function render(c, side, o) {
    o = o || {}; var t = c.template || 'corporate';
    var w = el('div', 'idc idc-' + t + (t === 'landscape' || t === 'royal' ? ' idc-land' : ' idc-port'));
    w.style.setProperty('--u', (o.scale || 4) + 'px'); w.setAttribute('data-side', side);
    w.appendChild(side === 'back' ? back(c, o) : front(c, o));
    return w;
  }
  function pair(c, o) { var p = el('div', 'idc-pair'); put(p, render(c, 'front', o), render(c, 'back', o)); return p; }
  function print(c, o) {
    var holder = el('div', 'idc-printroot'); holder.appendChild(pair(c, Object.assign({}, o, { scale: 3.78 })));
    document.body.appendChild(holder); document.body.classList.add('idc-printing');
    var done = function () { document.body.classList.remove('idc-printing'); holder.remove(); root.removeEventListener('afterprint', done); };
    root.addEventListener('afterprint', done); setTimeout(function () { root.print(); }, 60); setTimeout(done, 60000);
  }
  root.I3Card = { render: render, pair: pair, print: print, dmy: dmy, KEYS: ['corporate', 'modern', 'executive', 'landscape', 'ocean', 'sunset', 'graphite', 'royal'] };
})(window);
