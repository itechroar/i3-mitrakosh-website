(function () {
  'use strict';
  var app = document.getElementById('app');
  function h(tag, attrs) {
    var el = document.createElement(tag), i = 2;
    if (attrs) Object.keys(attrs).forEach(function (k) {
      var v = attrs[k]; if (v == null || v === false) return;
      if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v); else if (k === 'class') el.className = v; else el.setAttribute(k, v === true ? '' : v);
    });
    for (; i < arguments.length; i++) add(el, arguments[i]);
    return el;
  }
  function add(el, c) { if (c == null || c === false) return; if (Array.isArray(c)) c.forEach(function (x) { add(el, x); }); else el.appendChild(c.nodeType ? c : document.createTextNode(String(c))); }
  function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); }
  function toast(msg, bad) { var t = h('div', { 'class': 'toast' + (bad ? ' bad' : ''), role: 'status' }, msg); document.body.appendChild(t); setTimeout(function () { t.remove(); }, 4000); }
  function api(method, url, body) {
    var opt = { method: method, headers: {}, credentials: 'same-origin' };
    if (body !== undefined) { opt.headers['content-type'] = 'application/json'; opt.body = JSON.stringify(body); }
    return fetch('/api/portal' + url, opt).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) {
      if (!r.ok) { var e = new Error(j.error || 'Something went wrong.'); e.status = r.status; e.data = j; throw e; } return j; }); });
  }
  function today() { return new Date().toISOString().slice(0, 10); }
  function dayDiff(iso) { return Math.round((new Date(iso + 'T00:00:00Z') - new Date(today() + 'T00:00:00Z')) / 86400000); }
  function dshort(iso) { return iso ? new Date(String(iso).slice(0, 10) + 'T00:00:00Z').toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }) : '—'; }
  function plural(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }
  function xicon(path, size, color) {
    var s = document.createElement('span'); s.style.display = 'inline-flex';
    s.innerHTML = '<svg width="' + (size || 16) + '" height="' + (size || 16) + '" viewBox="0 0 24 24" fill="none" stroke="' + (color || 'currentColor') + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + path + '"/></svg>';
    return s.firstChild;
  }
  var CHECK = 'M5 12.5l4.5 4.5L19 7.5', LOCK = 'M7 11V8a5 5 0 0110 0v3M5 11h14v10H5z', DOC = 'M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h5';
var C39 = {"0":"101000111011101","1":"111010001010111","2":"101110001010111","3":"111011100010101","4":"101000111010111","5":"111010001110101","6":"101110001110101","7":"101000101110111","8":"111010001011101","9":"101110001011101","A":"111010100010111","B":"101110100010111","C":"111011101000101","D":"101011100010111","E":"111010111000101","F":"101110111000101","G":"101010001110111","H":"111010100011101","I":"101110100011101","J":"101011100011101","K":"111010101000111","L":"101110101000111","M":"111011101010001","N":"101011101000111","O":"111010111010001","P":"101110111010001","Q":"101010111000111","R":"111010101110001","S":"101110101110001","T":"101011101110001","U":"111000101010111","V":"100011101010111","W":"111000111010101","X":"100010111010111","Y":"111000101110101","Z":"100011101110101","-":"100010101110111",".":"111000101011101"," ":"100011101011101","$":"100010001000101","/":"100010001010001","+":"100010100010001","%":"101000100010001"}, C39E = '100010111011101';

  function barcodeSvg(text, height) {
    var t = String(text || '').toUpperCase().replace(/[^0-9A-Z\-. $\/+%]/g, '-'), bits = C39E + '0';
    t.split('').forEach(function (ch) { bits += C39[ch] + '0'; });
    bits += C39E;
    var q = 1.7, x = 0, rects = '', i = 0;
    while (i < bits.length) { var j = i; while (j < bits.length && bits[j] === bits[i]) j++; if (bits[i] === '1') rects += '<rect x="' + (x).toFixed(1) + '" y="0" width="' + ((j - i) * q).toFixed(1) + '" height="' + height + '"/>'; x += (j - i) * q; i = j; }
    var w = document.createElement('span'); w.className = 'barcode';
    w.innerHTML = '<svg width="' + Math.ceil(x) + '" height="' + height + '" viewBox="0 0 ' + Math.ceil(x) + ' ' + height + '" role="img" aria-label="Barcode ' + t + '" fill="#111">' + rects + '</svg><small>' + t + '</small>';
    return w;
  }
  function printPage() { window.print(); }


  // ---------- photo and signature upload (checks here are for speed; the server checks again)
  function uploadBox(kind, o) {
    var rule = o.rules[kind], has = !!o.has, sz = rule.maxBytes >= 1048576 ? (rule.maxBytes / 1048576) + ' MB' : Math.round(rule.maxBytes / 1024) + ' KB';
    var err = h('span', { 'class': 'ferr', role: 'alert' }), stat = h('small', { 'class': 'fhint' }), img = h('img', { alt: kind === 'photo' ? 'Your photo' : 'Your signature' }), prev = h('div', { 'class': 'upl-prev ' + kind }, img);
    var fi = h('input', { type: 'file', accept: 'image/png,image/jpeg', id: 'f-' + kind, 'aria-describedby': 'h-' + kind }), btn = h('button', { type: 'button', 'class': 'sec sm', onclick: function () { fi.click(); } });
    fi.style.display = 'none';
    function show() { prev.className = 'upl-prev ' + kind + (has ? ' has' : ''); btn.textContent = has ? 'Replace ' + kind : 'Choose ' + kind; if (has) img.src = o.get + (o.get.indexOf('?') < 0 ? '?' : '&') + 't=' + Date.now(); else img.removeAttribute('src'); }
    function setErr(m) { err.textContent = m || ''; fld.classList.toggle('bad', !!m); }
    function dims(file) { return new Promise(function (ok) { var u = URL.createObjectURL(file), i = new Image(); i.onload = function () { URL.revokeObjectURL(u); ok({ w: i.naturalWidth, h: i.naturalHeight }); }; i.onerror = function () { URL.revokeObjectURL(u); ok(null); }; i.src = u; }); }
    function precheck(f) {
      if (['image/png', 'image/jpeg'].indexOf(f.type) < 0) return Promise.resolve('Choose a JPEG or PNG picture.');
      if (f.size > rule.maxBytes) return Promise.resolve('The file is larger than ' + sz + '.');
      if (f.size < rule.minBytes) return Promise.resolve('The file is too small. Use a clearer picture of at least ' + Math.round(rule.minBytes / 1024) + ' KB.');
      return dims(f).then(function (d) {
        if (!d) return 'This file could not be read as a picture.';
        if (d.w < rule.minW || d.h < rule.minH) return 'The picture is ' + d.w + ' x ' + d.h + ' px. It must be at least ' + rule.minW + ' x ' + rule.minH + '.';
        var r = d.w / d.h; if (r < rule.ratio[0] || r > rule.ratio[1]) return kind === 'photo' ? 'The photo must be portrait, about 4:5 (35 x 45 mm). Crop it and try again.' : 'The signature must be a wide picture, between 3:2 and 6:1. Crop it close to the signature.';
        return '';
      });
    }
    fi.addEventListener('change', function () {
      var f = fi.files[0]; if (!f) return; setErr(''); btn.disabled = true; stat.textContent = 'Checking';
      precheck(f).then(function (m) {
        if (m) { btn.disabled = false; stat.textContent = ''; fi.value = ''; setErr(m); return; }
        var fd = new FormData(); fd.append('file', f);
        return fetch(o.post, { method: 'POST', body: fd, credentials: 'same-origin' }).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) throw new Error(j.error || 'The upload failed.'); return j; }); })
          .then(function () { has = true; btn.disabled = false; stat.textContent = ''; show(); if (o.done) o.done(); toast(kind === 'photo' ? 'Photo uploaded' : 'Signature uploaded'); })
          .catch(function (e) { btn.disabled = false; stat.textContent = ''; fi.value = ''; setErr(e.message); });
      });
    });
    var fld = h('div', { 'class': 'fld upl' }, h('label', { 'for': 'f-' + kind }, kind === 'photo' ? 'Passport-size photo' : 'Signature', h('i', { 'class': 'req', 'aria-hidden': 'true' }, ' *')), prev, h('div', { 'class': 'upl-ctl' }, btn, fi, stat), h('small', { 'class': 'fhint', id: 'h-' + kind }, rule.help), err);
    show();
    return { node: fld, setError: setErr, has: function () { return has; } };
  }

  // ---------- sign in
  function loginView(note) {
    var id = h('input', { type: 'text', autocomplete: 'username', required: true, placeholder: 'I3-EMP-001001', 'aria-label': 'ID number', spellcheck: 'false' });
    var pw = h('input', { type: 'password', autocomplete: 'current-password', required: true, 'aria-label': 'Password' });
    var err = h('div', { 'class': 'perr', role: 'alert', hidden: true });
    var eye = h('button', { type: 'button', 'class': 'eye', 'aria-label': 'Show password', onclick: function () { var on = pw.type === 'password'; pw.type = on ? 'text' : 'password'; eye.textContent = on ? 'Hide' : 'Show'; eye.setAttribute('aria-label', on ? 'Hide password' : 'Show password'); } }, 'Show');
    var btn = h('button', { type: 'submit' }, 'Sign in');
    var form = h('form', { 'class': 'pform', onsubmit: function (e) {
      e.preventDefault(); btn.disabled = true; err.hidden = true;
      api('POST', '/login', { id: id.value, password: pw.value }).then(function () { location.hash = '#/dashboard/overview'; render(); })
        .catch(function (x) { btn.disabled = false; err.textContent = x.message; err.className = 'perr' + (x.data && (x.data.suspended || x.data.closed) ? ' psusp' : ''); err.hidden = false; });
    } }, h('h2', null, 'Sign in'), h('p', { 'class': 'sub' }, 'Use the ID number and password from your exit registration.'),
      note ? h('div', { 'class': 'perr psusp' }, note) : null, h('label', null, 'ID number'), id, h('label', null, 'Password'), h('div', { 'class': 'pwrow' }, pw, eye), err, btn, h('p', { 'class': 'pfoot' }, 'Forgot your password? Ask HR to reset it. The portal is read only: you can view your exit file but not change it.'));
    return h('div', { 'class': 'pauth' },
      h('div', { 'class': 'pauth-l' }, h('div', { 'class': 'pbar-in', style: 'padding:0' }, h('div', { 'class': 'lg' }, 'I3'), h('div', null, h('b', null, 'I3 Mitrakosh Infotech'), h('small', null, 'Employee exit portal'))),
        h('h1', null, 'Your exit, in one place.'), h('p', null, 'Follow your clearance, see which documents are ready and download them as soon as HR releases them.'),
        h('div', { 'class': 'pprev', 'aria-hidden': 'true' }, h('div', { 'class': 'pp-r' }, h('span', { 'class': 'pp-d ok' }), h('b', null, 'IT and Engineering'), h('i', null, 'Cleared')), h('div', { 'class': 'pp-r' }, h('span', { 'class': 'pp-d ok' }), h('b', null, 'Finance'), h('i', null, 'Cleared')), h('div', { 'class': 'pp-r' }, h('span', { 'class': 'pp-d' }), h('b', null, 'HR'), h('i', null, 'Pending')), h('div', { 'class': 'pp-r' }, h('span', { 'class': 'pp-d ok' }), h('b', null, 'Relieving letter'), h('i', null, 'Ready'))),
        h('ul', null, ['Clearance status from every department', 'Relieving and experience letters when released', 'Your registration, kept safe and read only'].map(function (t) { return h('li', null, xicon(CHECK, 18), t); }))),
      h('div', { 'class': 'pauth-r' }, form));
  }

  // ---------- registration by link
  function registerView(token) {
    var root = h('div', { 'class': 'preg' });
    root.appendChild(h('p', { 'class': 'boot' }, 'Loading'));
    api('GET', '/invite/' + encodeURIComponent(token)).then(function (inv) { clear(root); form(inv); }).catch(function (e) {
      clear(root); root.appendChild(h('div', { 'class': 'pdone' }, h('div', { 'class': 'big', style: 'background:#fff6ec;color:#b25b00' }, xicon('M12 8v5M12 17h.01M3 12a9 9 0 1018 0 9 9 0 00-18 0', 30)), h('h1', null, 'This link cannot be used'), h('p', { 'class': 'sub' }, e.message), h('a', { 'class': 'btn', href: '#/login' }, 'Go to sign in')));
    });
    function form(inv) {
      var inputs = {}, v = inv.values || {}, wrap = h('form', { 'class': 'xform', novalidate: true, onsubmit: function (e) { e.preventDefault(); } });
      var msg = h('span', { 'class': 'xmsg' });
      function readAll() { var o = {}; Object.keys(inputs).forEach(function (k) { if (k === 'password' || k === 'confirm') return; var i = inputs[k]; o[k] = i.type === 'checkbox' ? i.checked : i.value; }); return o; }
      var navItems = [];
      function refresh() { var t = 0, ok = 0, cur = readAll();
        inv.form.forEach(function (sec, si) { var st = 0, so = 0; sec.fields.forEach(function (f) { if (!f.required) return; st++; var x = cur[f.key]; if (f.type === 'checkbox' ? x : (x !== '' && x != null && !(Array.isArray(x) && !x.length))) so++; }); var n = navItems[si]; if (n) { n.classList.toggle('done', st > 0 && so === st); n.querySelector('small').textContent = st ? so + ' of ' + st : 'Optional'; } });
        var bar = root.querySelector('.rbar i');  inv.form.forEach(function (s) { s.fields.forEach(function (f) { if (!f.required) return; t++; var x = cur[f.key]; if (f.type === 'checkbox' ? x : (x !== '' && x != null)) ok++; }); }); t += 2; if (inputs.password.value) ok++; if (inputs.confirm.value) ok++; msg.textContent = ok + ' of ' + t + ' required fields complete'; if (bar) bar.style.width = Math.round(ok * 100 / t) + '%'; msg.className = 'xmsg' + (ok === t ? ' full' : ''); }
      function showErrors(e) {
        Object.keys(inputs).forEach(function (k) { var w = inputs[k].closest('.fld'); if (!w) return; w.classList.toggle('bad', !!e[k]); var m = w.querySelector('.ferr'); if (m) m.textContent = e[k] || ''; });
        var first = Object.keys(e)[0]; if (first && inputs[first]) { inputs[first].scrollIntoView({ block: 'center', behavior: 'smooth' }); inputs[first].focus({ preventScroll: true }); }
      }
      inv.form.forEach(function (sec, si) {
        var grid = h('div', { 'class': 'fgrid' });
        sec.fields.forEach(function (f) {
          var inp, val = v[f.key], locked = inv.locked && inv.locked[f.key];
          if (f.type === 'select') { inp = h('select', { id: 'f-' + f.key }, [h('option', { value: '' }, 'Select')].concat(f.options.map(function (o) { return h('option', { value: o }, o); }))); inp.value = val || ''; }
          else if (f.type === 'multi') {
            var boxes = f.options.map(function (o) { var cb = h('input', { type: 'checkbox', value: o }); cb.checked = Array.isArray(val) && val.indexOf(o) > -1; cb.addEventListener('change', refresh); return cb; });
            inp = h('div', { 'class': 'multi', id: 'f-' + f.key, role: 'group', 'aria-label': f.label }, boxes.map(function (cb) { return h('label', null, cb, h('span', null, cb.value)); }));
            Object.defineProperty(inp, 'value', { get: function () { return boxes.filter(function (b) { return b.checked; }).map(function (b) { return b.value; }); }, configurable: true });
          }
          else if (f.type === 'textarea') inp = h('textarea', { id: 'f-' + f.key, rows: 3, maxlength: f.max }, val || '');
          else if (f.type === 'checkbox') { inp = h('input', { type: 'checkbox', id: 'f-' + f.key }); inp.checked = !!val; }
          else { inp = h('input', { type: f.type === 'number' ? 'number' : f.type, id: 'f-' + f.key, value: val == null ? '' : val, maxlength: f.max, min: f.min, autocomplete: 'off', spellcheck: 'false', readonly: locked ? true : null }); if (f.upper) inp.style.textTransform = 'uppercase'; }
          inputs[f.key] = inp; inp.addEventListener('input', refresh); inp.addEventListener('change', refresh);
          var el;
          if (f.type === 'checkbox') el = h('div', { 'class': 'fld full fchk' }, h('label', { 'for': 'f-' + f.key }, inp, h('span', null, f.label)), h('span', { 'class': 'ferr', role: 'alert' }));
          else el = h('div', { 'class': 'fld' + (f.full ? ' full' : '') }, h('label', { 'for': 'f-' + f.key }, f.label, f.required ? h('i', { 'class': 'req', 'aria-hidden': 'true' }, ' *') : h('em', null, ' optional')), inp, locked ? h('small', { 'class': 'fhint' }, 'Set by HR') : f.hint ? h('small', { 'class': 'fhint' }, f.hint) : null, h('span', { 'class': 'ferr', role: 'alert' }));
          grid.appendChild(el);
        });
        wrap.appendChild(h('section', { 'class': 'card fsec', id: 'sec-' + si }, h('div', { 'class': 'fhead' }, h('span', { 'class': 'fno' }, String.fromCharCode(65 + si)), h('div', null, h('h2', null, sec.title), h('p', null, sec.desc))), grid));
      });
      // photo and signature
      var ups = { photo: uploadBox('photo', { rules: inv.upload_rules, has: inv.uploads && inv.uploads.photo, get: '/api/portal/invite/' + encodeURIComponent(token) + '/photo', post: '/api/portal/invite/' + encodeURIComponent(token) + '/photo' }),
        signature: uploadBox('signature', { rules: inv.upload_rules, has: inv.uploads && inv.uploads.signature, get: '/api/portal/invite/' + encodeURIComponent(token) + '/signature', post: '/api/portal/invite/' + encodeURIComponent(token) + '/signature' }) };
      wrap.appendChild(h('section', { 'class': 'card fsec', id: 'sec-' + inv.form.length }, h('div', { 'class': 'fhead' }, h('span', { 'class': 'fno' }, String.fromCharCode(65 + inv.form.length)), h('div', null, h('h2', null, 'Photo and signature'), h('p', null, 'Printed on your ID card. Use a recent, clear, unedited picture. They cannot be changed after the card is published.'))),
        h('div', { 'class': 'fgrid' }, ups.photo.node, ups.signature.node)));
      // password
      var pw = h('input', { type: 'password', id: 'f-password', autocomplete: 'new-password', maxlength: 100 }), pw2 = h('input', { type: 'password', id: 'f-confirm', autocomplete: 'new-password', maxlength: 100 });
      inputs.password = pw; inputs.confirm = pw2; pw.addEventListener('input', refresh); pw2.addEventListener('input', refresh);
      wrap.appendChild(h('section', { 'class': 'card fsec', id: 'sec-' + (inv.form.length + 1) }, h('div', { 'class': 'fhead' }, h('span', { 'class': 'fno' }, String.fromCharCode(66 + inv.form.length)), h('div', null, h('h2', null, 'Create your password'), h('p', null, 'You will sign in to the portal with your ID number and this password.'))),
        h('div', { 'class': 'fgrid' },
          h('div', { 'class': 'fld' }, h('label', { 'for': 'f-password' }, 'Password', h('i', { 'class': 'req' }, ' *')), pw, h('small', { 'class': 'fhint' }, 'At least 10 characters with upper case, lower case and a number. Do not use your name or ID.'), h('span', { 'class': 'ferr', role: 'alert' })),
          h('div', { 'class': 'fld' }, h('label', { 'for': 'f-confirm' }, 'Confirm password', h('i', { 'class': 'req' }, ' *')), pw2, h('span', { 'class': 'ferr', role: 'alert' })))));
      var draftBtn = h('button', { 'class': 'sec', type: 'button', onclick: function () { draftBtn.disabled = true; api('PUT', '/invite/' + encodeURIComponent(token) + '/draft', { values: readAll() }).then(function () { draftBtn.disabled = false; toast('Draft saved. You can come back to this link.'); }).catch(function (e) { draftBtn.disabled = false; toast(e.message, true); }); } }, 'Save draft');
      var sub = h('button', { type: 'button', onclick: function () {
        var miss = ['photo', 'signature'].filter(function (k) { return !ups[k].has(); });
        if (miss.length) { miss.forEach(function (k) { ups[k].setError(k === 'photo' ? 'Upload your photo.' : 'Upload your signature.'); }); ups[miss[0]].node.scrollIntoView({ block: 'center', behavior: 'smooth' }); toast('Upload your ' + miss.join(' and ') + ' first.', true); return; }
        sub.disabled = true;
        api('POST', '/invite/' + encodeURIComponent(token) + '/submit', { values: readAll(), password: pw.value, confirm: pw2.value }).then(function (r) { done(r); })
          .catch(function (e) { sub.disabled = false; if (e.data && e.data.errors) { showErrors(e.data.errors); ['photo', 'signature'].forEach(function (k) { if (e.data.errors[k]) ups[k].setError(e.data.errors[k]); }); toast(e.message, true); } else { toast(e.message, true); if (e.status === 410) location.reload(); } });
      } }, 'Submit registration');
      root.appendChild(h('div', { 'class': 'preg-h' }, h('div', { 'class': 'lg' }, 'I3'), h('div', null, h('h1', { style: 'margin:0' }, 'Exit registration'), h('p', { 'class': 'sub', style: 'margin:0' }, inv.employee.company || 'I3 Mitrakosh Infotech Private Limited'))));
      root.appendChild(h('div', { 'class': 'banner' }, xicon('M12 8v5M12 17h.01M3 12a9 9 0 1018 0 9 9 0 00-18 0', 18), h('div', null, h('b', null, 'Hello ' + (inv.employee.name || '') + ', please complete every required field'), h('span', null, 'Once you submit, your registration is locked. Only HR can change it afterwards. This link works until ' + dshort(inv.expires_at) + '.'))));
      var titles = inv.form.map(function (x) { return x.title; }).concat(['Photo and signature', 'Create your password']);
      var side = h('nav', { 'class': 'rnav', 'aria-label': 'Form sections' }, titles.map(function (t, i) { var a = h('a', { href: '#/register/' + token, onclick: function (e) { e.preventDefault(); var el = document.getElementById('sec-' + i); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); } }, h('span', { 'class': 'rn' }, String.fromCharCode(65 + i)), h('span', null, t, h('small', null, '')));
        navItems.push(a); return a; }));
      root.appendChild(h('div', { 'class': 'rbar', 'aria-hidden': 'true' }, h('i')));
      root.appendChild(h('div', { 'class': 'rgrid' }, side, wrap));
      root.appendChild(h('div', { 'class': 'xsticky' }, h('div', { 'class': 'xsin' }, h('div', null, msg, h('small', null, 'Only the last 4 digits of the account and Aadhaar are stored.')), h('div', { 'class': 'xbtns' }, draftBtn, sub))));
      setTimeout(refresh, 0);
    }
    function done(r) {
      clear(root);
      root.appendChild(h('div', { 'class': 'pdone' }, h('div', { 'class': 'big' }, xicon(CHECK, 32)), h('h1', null, 'Registration complete'), h('p', { 'class': 'sub' }, 'HR has received your details. Keep these numbers. Sign in with your ID number and the password you just chose.'),
        h('div', { 'class': 'pids' }, h('div', null, h('span', null, 'Application / Registration number'), h('b', null, r.registration_no)), h('div', null, h('span', null, 'ID number (use to sign in)'), h('b', null, r.id_no))),
        h('div', { 'class': 'xbtns', style: 'justify-content:center' }, h('button', { 'class': 'sec noprint', onclick: printPage }, 'Print'), h('a', { 'class': 'btn', href: '#/login' }, 'Go to sign in'))));
    }
    return root;
  }

  // ---------- dashboard (read only)
  var TABS = [['overview', 'Overview'], ['registration', 'My registration'], ['documents', 'Documents'], ['clearance', 'Clearance'], ['idcard', 'ID card'], ['applications', 'Applications'], ['account', 'Account']];
  function dashboard(tab) {
    tab = TABS.some(function (t) { return t[0] === tab; }) ? tab : 'overview';
    var root = h('div'), d;
    api('GET', '/me').then(function (r) { d = r; paint(); }).catch(function (e) {
      if (e.status === 403 && e.data && e.data.suspended) { clear(app); app.appendChild(loginView('Your account is suspended. Please contact HR.')); return; }
      if (e.status === 403 && e.data && e.data.closed) { clear(app); app.appendChild(loginView(e.message)); return; }
      location.hash = '#/login'; render();
    });
    function stat() {
      var rel = d.items.filter(function (x) { return x.status === 'ready' || x.status === 'taken'; }), cl = d.clearance.filter(function (x) { return x.status !== 'pending'; });
      return { rel: rel.length, taken: d.items.filter(function (x) { return x.status === 'taken'; }).length, total: d.items.filter(function (x) { return x.status !== 'na'; }).length, cl: cl.length };
    }
    function paint() {
      clear(root);
      var s = stat();
      root.appendChild(h('div', { 'class': 'pbar-top noprint' }, h('div', { 'class': 'pbar-in' }, h('div', { 'class': 'lg' }, 'I3'), h('div', null, h('b', null, d.case.company || 'I3 Mitrakosh Infotech'), h('small', null, 'Employee exit portal')), h('div', { 'class': 'sp' }),
        h('div', { 'class': 'who' }, h('b', null, d.case.name), h('small', null, d.numbers.id)), h('span', { 'class': 'bellhost' }), h('button', { onclick: function () { api('POST', '/logout').then(function () { location.hash = '#/login'; render(); }); } }, 'Sign out'))));
      var bh = root.querySelector('.bellhost');
      if (bh && window.I3Bell) I3Bell.mount(bh, { load: function () { return api('GET', '/notifications'); }, markRead: function () { return api('POST', '/notifications/read', {}); }, go: function (l) { if (l) { location.hash = l; render(); } } });
      var w = h('div', { 'class': 'pwrap' });
      w.appendChild(h('div', { 'class': 'plock' }, xicon(LOCK, 20), h('div', null, h('b', null, 'Your records are locked'), h('span', null, 'You can view everything here but cannot change it. To correct a detail, ask HR.'))));
      w.appendChild(h('nav', { 'class': 'xtabs noprint', 'aria-label': 'Sections' }, TABS.map(function (t) {
        var meta = t[0] === 'documents' ? s.rel + ' released' : t[0] === 'clearance' ? s.cl + '/' + d.clearance.length : '';
        return h('a', { href: '#/dashboard/' + t[0], 'class': t[0] === tab ? 'on' : '', 'aria-current': t[0] === tab ? 'page' : null }, t[1], meta ? h('span', { 'class': 'pill' }, meta) : null); })));
      w.appendChild(tab === 'registration' ? registration() : tab === 'documents' ? documents() : tab === 'clearance' ? clearance() : tab === 'applications' ? applications() : tab === 'idcard' ? idcard() : tab === 'account' ? account() : overview(s));
      w.appendChild(h('p', { 'class': 'pfooter noprint' }, (d.case.company || 'I3 Mitrakosh Infotech') + ' · Employee exit portal · This page is read only.'));
      root.appendChild(w);
    }
    function banner() {
      var c = d.case, left = c.last_working_day ? dayDiff(c.last_working_day) : null, res = c.resignation_date, lwd = c.last_working_day;
      var total = lwd && res ? Math.max(1, Math.round((new Date(lwd) - new Date(res)) / 86400000)) : 0, el = res ? Math.round((new Date(today()) - new Date(res)) / 86400000) : 0, pct = total ? Math.min(100, Math.max(0, Math.round(el * 100 / total))) : 0;
      var ini = (c.name || '?').trim().split(/\s+/).slice(0, 2).map(function (x) { return x[0]; }).join('').toUpperCase();
      return h('div', { 'class': 'xbanner' }, h('div', { 'class': 'xb-l' }, h('div', { 'class': 'avatar big' }, ini), h('div', null, h('h2', null, c.name), h('p', null, [c.designation, d.values.department].filter(Boolean).join(' · ')), h('div', { 'class': 'xb-chips' }, [c.code && 'Code ' + c.code, d.values.employment_type, d.values.work_location].filter(Boolean).map(function (t) { return h('span', null, t); })))),
        h('div', { 'class': 'xb-r' }, h('small', null, left === null ? 'Notice period' : left > 0 ? 'Notice period ends in' : left === 0 ? 'Last working day' : 'Notice period ended'), h('b', null, left === null ? '—' : left > 0 ? plural(left, 'day') : left === 0 ? 'Today' : plural(-left, 'day') + ' ago'),
          total ? h('span', { 'class': 'xb-bar' }, h('i', { style: 'width:' + pct + '%' })) : null, total ? h('small', null, dshort(res) + ' to ' + dshort(lwd)) : null));
    }
    function stepper(s) {
      var lwd = d.case.last_working_day, past = lwd && dayDiff(lwd) <= 0, clrAll = s.cl === d.clearance.length;
      var steps = [['Registered', true, d.numbers.registration], ['Notice period', past, lwd ? (past ? 'Ended ' + dshort(lwd) : 'Ends ' + dshort(lwd)) : 'No last day set'], ['Clearance', clrAll, s.cl + ' of ' + d.clearance.length + ' signed off'], ['Documents', s.total > 0 && s.taken === s.total, s.taken + ' of ' + s.total + ' collected']];
      var cur = -1; steps.forEach(function (x, i) { if (cur < 0 && !x[1]) cur = i; });
      return h('ol', { 'class': 'stepper noprint' }, steps.map(function (x, i) { return h('li', { 'class': x[1] ? 'done' : i === cur ? 'cur' : '' }, h('span', { 'class': 'dot' }, x[1] ? xicon(CHECK, 14, '#fff') : String(i + 1)), h('div', null, h('b', null, x[0]), h('small', null, x[2]))); }));
    }
    function nextUp(s) {
      var pend = d.clearance.filter(function (x) { return x.status === 'pending'; }), owners = []; pend.forEach(function (x) { if (owners.indexOf(x.owner) < 0) owners.push(x.owner); });
      var ready = d.items.filter(function (x) { return x.status === 'ready'; }), out = [];
      if (ready.length) out.push(['Collect from HR', ready.map(function (x) { return x.title; }).join(', ') + ' ' + (ready.length === 1 ? 'is' : 'are') + ' ready.', 'ok']);
      if (pend.length) out.push(['Clearance still open', pend.length + ' item' + (pend.length === 1 ? '' : 's') + ' with ' + owners.join(', ') + '. Return anything you still hold before your last working day.', 'warn']);
      if (!out.length) out.push(['You are all set', 'Every clearance item is signed off and nothing is waiting for you.', 'ok']);
      return h('div', { 'class': 'card' }, h('h2', null, 'What to do next'), out.map(function (x) { return h('div', { 'class': 'pnx ' + x[2] }, h('span', { 'class': 'pnd' }), h('div', null, h('b', null, x[0]), h('small', null, x[1]))); }));
    }
    function help() {
      var hr = d.values.hr_contact;
      return h('div', { 'class': 'card phelp' }, h('div', null, h('b', null, 'Need to correct something or ask a question?'), h('small', null, 'Your records are locked. HR can update them for you.' + (hr ? ' Contact: ' + hr : ''))), h('div', { 'class': 'pids2' }, h('span', null, 'Quote your ID number'), h('b', null, d.numbers.id)));
    }
    function idcard() {
      var out = h('div', null), pageEl = h('div', { 'class': 'card' }, h('h2', null, 'ID card'), out);
      function load() {
        clear(out); out.appendChild(h('p', { 'class': 'sub' }, 'Loading'));
        api('GET', '/idcard').then(function (r) { clear(out); draw(r); }).catch(function (e) { clear(out); out.appendChild(h('p', { 'class': 'perr' }, e.message)); });
      }
      function files(r) {
        var box = h('div', { 'class': 'upl-row' });
        if (!r.can_replace) { box.appendChild(h('p', { 'class': 'sub' }, 'Your photo and signature are locked while the card is published. Ask HR to withdraw the card if something is wrong.')); return box; }
        box.appendChild(uploadBox('photo', { rules: r.rules, has: r.uploads.photo, get: '/api/portal/idcard/photo', post: '/api/portal/idcard/photo', done: load }).node);
        box.appendChild(uploadBox('signature', { rules: r.rules, has: r.uploads.signature, get: '/api/portal/idcard/signature', post: '/api/portal/idcard/signature', done: load }).node);
        return box;
      }
      function draw(r) {
        if (r.state === 'published') {
          var c = r.card, o = { photo: '/api/portal/idcard/photo?t=' + (r.uploads.photo_meta ? r.uploads.photo_meta.at : ''), signature: '/api/portal/idcard/signature?t=' + (r.uploads.signature_meta ? r.uploads.signature_meta.at : '') };
          out.appendChild(h('p', { 'class': 'sub' }, 'Approved by HR on ' + dshort(c.approved_at) + '. Card number ' + c.card_no + '. ' + (c.expired ? 'This card expired on ' + dshort(c.valid_until) + '.' : 'Valid until ' + dshort(c.valid_until) + '.')));
          out.appendChild(window.I3Card.pair(c, o));
          out.appendChild(h('div', { 'class': 'xbtns noprint', style: 'margin-top:14px' }, h('button', { type: 'button', onclick: function () { window.I3Card.print(c, o); } }, 'Print both sides'),
            h('a', { 'class': 'btn sec', href: '/verify/?c=' + encodeURIComponent(c.verify_code), target: '_blank', rel: 'noopener' }, 'Check verification page')));
          return;
        }
        var msg = { none: 'HR has not prepared your ID card yet. It appears here as soon as it is approved.', draft: 'Your ID card is ready and waiting for approval. It appears here as soon as HR approves it.', returned: 'HR sent your ID card back. Fix the point below, then it goes for approval again.', revoked: 'Your earlier ID card was withdrawn. HR will issue a new one.' }[r.state] || '';
        out.appendChild(h('p', { 'class': 'sub' }, msg));
        if (r.note) out.appendChild(h('div', { 'class': 'pnx bad' }, h('span', { 'class': 'pnd' }), h('div', null, h('b', null, 'HR note'), h('p', null, r.note))));
        out.appendChild(h('h3', null, 'Your photo and signature')); out.appendChild(files(r));
      }
      load(); return pageEl;
    }
    function account() {
      var cur = h('input', { type: 'password', autocomplete: 'current-password', maxlength: 100, id: 'cp-cur' }), nw = h('input', { type: 'password', autocomplete: 'new-password', maxlength: 100, id: 'cp-new' }), cf = h('input', { type: 'password', autocomplete: 'new-password', maxlength: 100, id: 'cp-cf' });
      var err = h('div', { 'class': 'perr', role: 'alert', hidden: true }), btn = h('button', { type: 'submit' }, 'Change password');
      var f = h('form', { 'class': 'pform', style: 'max-width:420px', onsubmit: function (e) {
        e.preventDefault(); err.hidden = true; btn.disabled = true;
        api('POST', '/change-password', { current: cur.value, next: nw.value, confirm: cf.value }).then(function () { btn.disabled = false; cur.value = nw.value = cf.value = ''; toast('Password changed. Other devices were signed out.'); })
          .catch(function (x) { btn.disabled = false; err.textContent = x.message; err.hidden = false; });
      } }, h('label', { 'for': 'cp-cur' }, 'Current password'), cur, h('label', { 'for': 'cp-new' }, 'New password'), nw, h('small', { 'class': 'fhint' }, 'At least 10 characters with upper case, lower case and a number. Do not use your name or ID.'), h('label', { 'for': 'cp-cf' }, 'Confirm new password'), cf, err, btn);
      var a = d.account || {};
      return h('div', { 'class': 'card' }, h('h2', null, 'Account and security'), h('p', { 'class': 'sub' }, 'ID number ' + d.numbers.id + '. Last sign-in: ' + (a.last_login ? new Date(a.last_login).toLocaleString() : 'this is your first visit') + (a.pw_changed_at ? '. Password changed on ' + dshort(a.pw_changed_at) : '') + '.'), f);
    }
    function noticeBox() {
      var A = d.access || {}; if (!A.notice && A.days_left == null) return null; var N = A.notice;
      var left = A.days_left, txt = left == null ? '' : left < 0 ? 'Your last working day has passed.' : left === 0 ? 'Today is your last working day.' : left + (left === 1 ? ' day' : ' days') + ' left until your last working day.';
      return h('div', { 'class': 'card' }, h('h2', null, 'Notice period'), h('div', { 'class': 'pcl' }, h('div', null, h('b', null, N ? 'Notice of ' + N.days + ' days' : 'Last working day'), h('small', null, txt + (A.until ? ' This dashboard stays open until ' + dshort(A.until) + ' and is locked after that.' : ''))), h('span', { 'class': 'st' }, dshort(A.last_working_day)), h('span')));
    }
    function overview(s) {
      var n = d.numbers, c = d.case, pct = s.total ? Math.round(s.taken * 100 / s.total) : 0;
      var ticket = h('div', { 'class': 'ticket' }, h('div', { 'class': 'tk-main' }, h('div', { 'class': 'tk-top' }, h('div', { 'class': 'sh-logo' }, 'I3'), h('div', null, h('b', null, 'Exit registration receipt'), h('span', null, c.company)), h('span', { 'class': 'tk-ok' }, xicon(CHECK, 14), 'Received')),
          h('div', { 'class': 'tk-grid' }, [['Employee', c.name], ['Employee code', c.code], ['Designation', c.designation], ['Last working day', dshort(c.last_working_day)], ['Application / Registration number', n.registration], ['ID number', n.id], ['Joined', dshort(c.joining_date)], ['Service', d.tenure ? d.tenure.text : '—']].map(function (x) { return h('div', null, h('span', null, x[0]), h('b', null, x[1] || '—')); })),
          h('p', { 'class': 'tk-foot' }, 'Submitted on ' + dshort(d.submitted_at) + '.')),
        h('div', { 'class': 'tk-stub' }, barcodeSvg(n.registration, 64), h('button', { 'class': 'sec sm noprint', onclick: printPage }, 'Print receipt')));
      var ready = d.items.filter(function (x) { return x.download; });
      var steps = h('div', { 'class': 'card' }, h('h2', null, 'Where you stand'), h('div', { 'class': 'pcl' }, h('div', null, h('b', null, 'Clearance'), h('small', null, 'Each department signs off that you have returned its items.')), h('span', { 'class': 'st' }, s.cl + ' of ' + d.clearance.length), h('span')),
        h('div', { 'class': 'pcl' }, h('div', null, h('b', null, 'Documents released by HR'), h('small', null, ready.length ? ready.map(function (x) { return x.title; }).slice(0, 4).join(', ') + (ready.length > 4 ? ' and more' : '') : 'Nothing is released yet. They appear here automatically.')), h('span', { 'class': 'st' + (s.rel ? ' rel' : '') }, s.rel + ' ready'), h('span')),
        h('div', { 'class': 'pcl' }, h('div', null, h('b', null, 'Documents collected'), h('small', null, s.taken + ' of ' + s.total + ' collected.')), h('span', { 'class': 'st' }, pct + '%'), h('span')));
      return h('div', null, banner(), noticeBox(), stepper(s), h('div', { 'class': 'xgrid2' }, nextUp(s), steps), ticket, help());
    }
    function registration() {
      var out = h('div', null, h('div', { 'class': 'banner ok' }, xicon(CHECK, 18), h('div', null, h('b', null, 'Application ' + d.numbers.registration), h('span', null, 'Submitted ' + dshort(d.submitted_at) + '. PAN and UAN are partly hidden here for your safety.'))));
      d.form.forEach(function (sec, si) {
        var rows = sec.fields.filter(function (f) { return f.type !== 'checkbox'; }).map(function (f) { var v = d.values[f.key]; v = Array.isArray(v) ? v.join(', ') : v; return h('div', { 'class': f.full ? 'full' : '', style: f.full ? 'grid-column:1/-1' : null }, h('span', null, f.label), h('b', null, v === '' || v == null ? '—' : String(v))); });
        out.appendChild(h('section', { 'class': 'card fsec' }, h('div', { 'class': 'fhead' }, h('span', { 'class': 'fno' }, String.fromCharCode(65 + si)), h('div', null, h('h2', null, sec.title), h('p', null, sec.desc))), h('div', { 'class': 'pkv' }, rows)));
      });
      return out;
    }

    function viewLetter(x) {
      api('GET', '/letter/' + x.key).then(function (L) {
        var doc = I3Letters.build(x.key, L, { title: x.title }), ov = h('div', { 'class': 'ov', role: 'dialog', 'aria-modal': 'true' }), box = h('div', { 'class': 'box wide xwide' }, h('h2', null, x.title), h('div', { 'class': 'lprev' }, doc), h('div', { 'class': 'btns' }, h('button', { type: 'button', 'class': 'sec', onclick: function () { ov.remove(); } }, 'Close'), h('button', { type: 'button', onclick: function () { I3Letters.print(doc); } }, 'Print or save as PDF')));
        ov.appendChild(box); ov.addEventListener('mousedown', function (e) { if (e.target === ov) ov.remove(); }); document.body.appendChild(ov);
      }).catch(function (e) { toast(e.message, true); });
    }
    function applications() {
      var out = h('div'), data = null;
      var RS = { in_review: ['With departments', 'in_progress'], awaiting_admin: ['With the administrator', 'new'], released: ['Released', 'done'], rejected: ['Returned to you', 'bad'], cancelled: ['Cancelled', ''] };
      function load() { api('GET', '/requests').then(function (r) { data = r; draw(); }).catch(function (e) { clear(out); out.appendChild(h('div', { 'class': 'card' }, h('p', { 'class': 'perr' }, e.message))); }); }
      function track(q) {
        var steps = [['Submitted', true, dshort(q.created_at)]];
        (q.approvals || []).forEach(function (a) { steps.push([a.dept_name, a.status === 'approved', a.status === 'approved' ? 'Approved' : a.status === 'rejected' ? 'Returned' : 'Reviewing', a.status === 'rejected']); });
        steps.push(['Administrator', q.status === 'released', q.status === 'released' ? 'Approved' : 'Final approval']);
        steps.push(['Released', q.status === 'released', q.status === 'released' ? 'In Documents' : 'Pending']);
        var cur = -1; steps.forEach(function (x, i) { if (cur < 0 && !x[1]) cur = i; });
        return h('ol', { 'class': 'stepper' }, steps.map(function (x, i) { return h('li', { 'class': x[1] ? 'done' : (x[3] ? 'bad' : (i === cur && q.status !== 'cancelled' ? 'cur' : '')) }, h('span', { 'class': 'dot' }, x[1] ? xicon(CHECK, 14, '#fff') : String(i + 1)), h('div', null, h('b', null, x[0]), h('small', null, x[2]))); }));
      }
      function card(q) {
        var open = ['in_review', 'rejected', 'awaiting_admin'].indexOf(q.status) > -1, notes = (q.approvals || []).filter(function (a) { return a.note; });
        var fi = h('input', { type: 'file', accept: 'application/pdf,image/png,image/jpeg,.docx', style: 'display:none', onchange: function () { var f = fi.files[0]; if (!f) return; var fd = new FormData(); fd.append('file', f); fetch('/api/portal/requests/' + q.id + '/files', { method: 'POST', body: fd, credentials: 'same-origin' }).then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.error || 'Upload failed.'); toast('File attached'); load(); }); }).catch(function (e) { toast(e.message, true); }); fi.value = ''; } });
        return h('div', { 'class': 'card' }, h('h2', null, q.title, h('span', { 'class': 'tag ' + RS[q.status][1], style: 'margin-left:10px' }, RS[q.status][0])),
          h('p', { 'class': 'hint' }, 'Applied ' + dshort(q.created_at) + (q.reason ? ' · ' + q.reason : '')),
          q.status === 'cancelled' ? null : track(q),
          notes.map(function (a) { return h('p', { 'class': 'pnx ' + (a.status === 'rejected' ? 'bad' : '') }, h('b', null, a.dept_name + ': '), a.note); }),
          q.admin_note ? h('p', { 'class': 'pnx' }, h('b', null, 'Administrator: '), q.admin_note) : null,
          q.files && q.files.length ? h('ul', { 'class': 'wf-files' }, q.files.map(function (f) { return h('li', null, h('a', { href: '/api/portal/request-files/' + f.id, target: '_blank', rel: 'noopener' }, f.file_name), h('small', null, f.by_kind === 'admin' ? 'From HR' : 'You')); })) : null,
          h('div', { 'class': 'btns', style: 'justify-content:flex-start;margin-top:10px' }, fi,
            open ? h('button', { type: 'button', 'class': 'sec sm', onclick: function () { fi.click(); } }, 'Attach a file') : null,
            q.status === 'released' ? h('a', { 'class': 'btn sm', href: '#/dashboard/documents' }, 'Open in Documents') : null,
            open ? h('button', { type: 'button', 'class': 'danger sm', onclick: function () { if (confirm('Cancel this application?')) api('POST', '/requests/' + q.id + '/cancel', {}).then(function () { toast('Cancelled'); load(); }).catch(function (e) { toast(e.message, true); }); } }, 'Cancel application') : null));
      }
      function draw() {
        clear(out);
        var sel = h('select', { id: 'ap-doc', 'aria-label': 'Document' }, [h('option', { value: '' }, 'Choose a document')].concat(Object.keys(data.groups).map(function (g) { return h('optgroup', { label: data.groups[g] }, data.catalog.filter(function (c) { return c.group === g; }).map(function (c) { return h('option', { value: c.key }, c.title); })); })));
        var why = h('textarea', { rows: 2, maxlength: 300, placeholder: 'Reason or note (optional)', 'aria-label': 'Reason' }), btn = h('button', { type: 'button', onclick: function () {
          if (!sel.value) { toast('Choose a document first.', true); return; } btn.disabled = true;
          api('POST', '/requests', { doc_key: sel.value, reason: why.value }).then(function () { toast('Application sent to the departments'); load(); }).catch(function (e) { btn.disabled = false; toast(e.message, true); }); } }, 'Apply');
        out.appendChild(h('div', { 'class': 'card' }, h('h2', null, 'Apply for a document'), h('p', { 'class': 'hint' }, 'Your application goes to the departments that handle it, then to the administrator. You can follow it below.'), h('div', { 'class': 'fld' }, sel), h('div', { 'class': 'fld' }, why), btn));
        if (!data.requests.length) out.appendChild(h('div', { 'class': 'card' }, h('p', { 'class': 'hint' }, 'No applications yet.')));
        data.requests.forEach(function (q) { out.appendChild(card(q)); });
      }
      load(); return out;
    }
    function documents() {
      var s = stat(), out = h('div'), pend = d.items.filter(function (x) { return x.status === 'pending'; }).length, tile = function (n, l, k) { return h('div', { 'class': 'ft ' + k }, h('b', null, String(n)), h('span', null, l)); };
      out.appendChild(h('div', { 'class': 'ftiles', style: 'margin-top:0' }, tile(s.taken, 'Collected by you', 'taken'), tile(s.rel - s.taken, 'Ready with HR', 'ready'), tile(pend, 'Not issued yet', 'pending')));
      Object.keys(d.groups).forEach(function (g) {
        var its = d.items.filter(function (x) { return x.group === g && x.status !== 'na'; });
        if (!its.length) return;
        out.appendChild(h('div', { 'class': 'card' }, h('h2', null, d.groups[g]), its.map(function (x) {
          var rel = x.status === 'ready' || x.status === 'taken';
          return h('div', { 'class': 'pdoc' + (rel ? ' rel' : '') }, h('div', { 'class': 'ic' }, xicon(DOC, 18)),
            h('div', null, h('b', null, x.title), h('small', null, rel ? (x.status === 'taken' ? 'Collected on ' + dshort(x.taken_on) : 'Released on ' + dshort(x.ready_on)) + (x.reference ? ' · Ref ' + x.reference : '') : x.detail)),
            x.download ? h('a', { 'class': 'btn sm', href: '/api/portal/file/' + x.key, target: '_blank', rel: 'noopener' }, 'Open ' + (x.file_name ? '' : 'file')) : (rel && window.I3Letters && I3Letters.hasTemplate(x.key)) ? h('button', { type: 'button', 'class': 'btn sm', onclick: function () { viewLetter(x); } }, 'View letter') : h('span', { 'class': 'st' + (rel ? ' ' + (x.status === 'taken' ? 'taken' : 'rel') : '') }, rel ? (x.status === 'taken' ? 'Collected' : 'Ready with HR') : 'Not issued yet'));
        })));
      });
      return out;
    }
    function clearance() {
      var owners = []; d.clearance.forEach(function (x) { if (owners.indexOf(x.owner) < 0) owners.push(x.owner); });
      var done = d.clearance.filter(function (x) { return x.status !== 'pending'; }).length, pct = Math.round(done * 100 / d.clearance.length);
      return h('div', null, h('div', { 'class': 'card' }, h('h2', null, 'Clearance progress'), h('div', { 'class': 'pbar', role: 'progressbar', 'aria-valuenow': pct, 'aria-valuemin': 0, 'aria-valuemax': 100 }, h('i', { style: 'width:' + pct + '%' })), h('p', { 'class': 'hint' }, done + ' of ' + d.clearance.length + ' items signed off by the departments.')), owners.map(function (o) {
        var its = d.clearance.filter(function (x) { return x.owner === o; }), od = its.filter(function (x) { return x.status !== 'pending'; }).length;
        return h('div', { 'class': 'card' }, h('h2', null, o, h('span', { 'class': 'pill' }, od + '/' + its.length + ' done')), d.clearance.filter(function (x) { return x.owner === o; }).map(function (x) {
          return h('div', { 'class': 'pcl' }, h('b', null, x.title), h('small', null, x.cleared_on ? dshort(x.cleared_on) : ''), h('span', { 'class': 'st' + (x.status === 'cleared' ? ' rel' : '') }, x.status === 'cleared' ? 'Cleared' : x.status === 'na' ? 'Not applicable' : 'Pending'));
        }));
      }));
    }
    return root;
  }

  // ---------- router
  function render() {
    clear(app);
    var parts = (location.hash.replace(/^#\/?/, '') || '').split('/');
    if (parts[0] === 'register' && parts[1]) { app.appendChild(registerView(parts[1])); return; }
    if (parts[0] === 'login') { app.appendChild(loginView()); return; }
    app.appendChild(dashboard(parts[0] === 'dashboard' ? parts[1] : 'overview'));
  }
  window.addEventListener('hashchange', render);
  render();
})();
