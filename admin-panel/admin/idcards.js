// Admin screen for employee ID cards: choose a template, generate from the registration, review, approve.
(function (root) {
  'use strict';
  var SAMPLE = { name: 'Neha Verma', code: 'EMP-0142', id_no: 'I3-EMP-001042', designation: 'Senior Software Engineer', department: 'Engineering', company: 'I3 Mitrakosh Infotech Private Limited', location: 'Pune', joined: '2022-07-04',
    blood_group: 'B+', work_email: 'neha.verma@example.com', emergency_name: 'Arun Verma', emergency_phone: '9876500000', address: '2nd Floor, Sample Tower, Pune 411001', helpline: '020 0000 0000' };
  var SAMPLE_PHOTO = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="300" height="385"><rect width="300" height="385" fill="#cfd8e6"/><circle cx="150" cy="140" r="60" fill="#7b8aa3"/><rect x="60" y="215" width="180" height="170" rx="70" fill="#7b8aa3"/></svg>');
  var SAMPLE_SIGN = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="120"><path d="M10 80 C60 10 90 120 140 50 S220 20 250 70 S330 40 390 60" stroke="#111" stroke-width="4" fill="none"/></svg>');
  var LABEL = { draft: 'Waiting for approval', published: 'Published', returned: 'Returned to employee', revoked: 'Revoked' };

  root.I3IdAdmin = { view: function (c) {
    var h = c.h, api = c.api, toast = c.toast, fail = c.fail, can = c.can, clear = c.clear;
    var box = h('div', null), data = null, filter = 'all';
    box.appendChild(h('h1', null, 'ID cards'));
    box.appendChild(h('p', { 'class': 'sub' }, 'Pick a template, generate each card from what the employee registered, check it, then approve. Approved cards appear on the employee dashboard by themselves.'));
    var body = h('div', null); box.appendChild(body);
    var photoUrl = function (eid) { return '/api/admin/idcards/file/' + eid + '/photo?t=' + Date.now(); };
    var signUrl = function (eid) { return '/api/admin/idcards/file/' + eid + '/signature?t=' + Date.now(); };

    function load() { api('GET', '/idcards').then(function (d) { data = d; paint(); }).catch(function (e) { clear(body); body.appendChild(h('div', { 'class': 'card' }, h('p', null, e.message))); }); }

    function gallery() {
      var sel = data.default_template, wrap = h('div', { 'class': 'idg' });
      var yrs = h('input', { type: 'number', min: 1, max: 10, value: data.settings.valid_years, 'aria-label': 'Years a card stays valid', style: 'width:80px' });
      var addr = h('input', { type: 'text', maxlength: 200, value: data.settings.address, placeholder: 'Office address printed on the back', 'aria-label': 'Office address' });
      var tel = h('input', { type: 'text', maxlength: 60, value: data.settings.helpline, placeholder: 'Helpline number', 'aria-label': 'Helpline' });
      function tile(t) {
        var rd = h('input', { type: 'radio', name: 'idt', value: t.key, id: 'idt-' + t.key }); rd.checked = t.key === sel; rd.disabled = !can('idcards.manage');
        rd.addEventListener('change', function () { sel = t.key; });
        var card = { template: t.key, card_no: 'I3-IDC-001001', verify_code: 'I3C-SAMPLE0000', issued_on: '2026-01-05', valid_until: '2029-01-04', data: SAMPLE };
        return h('div', { 'class': 'idt', onclick: function () { if (!rd.disabled) { rd.checked = true; sel = t.key; } } }, h('div', { 'class': 'idt-prev' }, root.I3Card.render(card, 'front', { photo: SAMPLE_PHOTO, signature: SAMPLE_SIGN, scale: t.key === 'landscape' ? 2.6 : 2.2 })), h('div', { 'class': 'idt-n' }, rd, h('label', { 'for': 'idt-' + t.key }, h('span', null, h('b', null, t.name), h('small', null, t.note)))));
      }
      data.templates.forEach(function (t) { wrap.appendChild(tile(t)); });
      var save = h('button', { type: 'button', onclick: function () {
        save.disabled = true;
        api('PUT', '/idcards/settings', { default_template: sel, valid_years: yrs.value, address: addr.value, helpline: tel.value }).then(function () { toast('Saved'); load(); }).catch(function (e) { save.disabled = false; fail(e); });
      } }, 'Save template and details');
      if (!can('idcards.manage')) save.disabled = true;
      return h('div', { 'class': 'card' }, h('h2', null, 'Templates'), h('p', { 'class': 'sub' }, 'The selected template is used for every new card. You can still change it for one person while reviewing.'), wrap,
        h('div', { 'class': 'idform' }, h('label', null, 'Valid for (years)', yrs), h('label', null, 'Office address', addr), h('label', null, 'Helpline', tel), save));
    }

    function waiting() {
      var rows = data.waiting; if (!rows.length) return h('div', { 'class': 'card' }, h('h2', null, 'Ready for a card'), h('p', { 'class': 'sub' }, 'Every registered employee already has a card.'));
      var ready = rows.filter(function (r) { return r.ready; });
      var all = h('button', { type: 'button', 'class': 'sec', onclick: function () { all.disabled = true; api('POST', '/idcards/generate-all', { template: data.default_template }).then(function (r) { toast(r.made + ' card' + (r.made === 1 ? '' : 's') + ' created' + (r.skipped ? ', ' + r.skipped + ' skipped (photo or signature missing)' : '')); load(); }).catch(function (e) { all.disabled = false; fail(e); }); } }, 'Generate all ready (' + ready.length + ')');
      if (!ready.length || !can('idcards.manage')) all.disabled = true;
      var t = h('table', { 'class': 'tbl' }, h('thead', null, h('tr', null, ['Employee', 'ID number', 'Photo', 'Signature', ''].map(function (x) { return h('th', null, x); }))), h('tbody', null, rows.map(function (r) {
        var b = h('button', { type: 'button', 'class': 'sec sm', onclick: function () { b.disabled = true; api('POST', '/idcards/generate', { emp_id: r.emp_id, template: data.default_template }).then(function (x) { toast('Card created. Review it, then approve.'); load(); }).catch(function (e) { b.disabled = false; fail(e); }); } }, 'Generate card');
        if (!r.ready || !can('idcards.manage')) b.disabled = true;
        return h('tr', null, h('td', null, h('b', null, r.name), h('div', { 'class': 'sub' }, r.designation || '')), h('td', null, r.id_no), h('td', null, r.has_photo ? 'Uploaded' : 'Missing'), h('td', null, r.has_sign ? 'Uploaded' : 'Missing'), h('td', { 'class': 'r' }, b));
      })));
      return h('div', { 'class': 'card' }, h('h2', null, 'Ready for a card', all), h('p', { 'class': 'sub' }, 'Registered employees who do not have a card yet. A card needs both a photo and a signature.'), h('div', { 'class': 'tblw' }, t));
    }

    function cards() {
      var shown = data.cards.filter(function (x) { return filter === 'all' || x.status === filter; });
      var chips = h('div', { 'class': 'chips' }, ['all', 'draft', 'published', 'returned', 'revoked'].map(function (k) {
        var n = k === 'all' ? data.cards.length : data.cards.filter(function (x) { return x.status === k; }).length;
        return h('button', { type: 'button', 'class': filter === k ? 'on' : '', onclick: function () { filter = k; paint(); } }, (k === 'all' ? 'All' : LABEL[k]) + ' (' + n + ')');
      }));
      var t = shown.length ? h('div', { 'class': 'tblw' }, h('table', { 'class': 'tbl' }, h('thead', null, h('tr', null, ['Employee', 'Card number', 'Template', 'Status', 'Valid until', ''].map(function (x) { return h('th', null, x); }))), h('tbody', null, shown.map(function (x) {
        var tn = (data.templates.filter(function (t) { return t.key === x.template; })[0] || {}).name || x.template;
        return h('tr', null, h('td', null, h('b', null, (x.data || {}).name), h('div', { 'class': 'sub' }, (x.data || {}).designation || '')), h('td', null, x.card_no), h('td', null, tn),
          h('td', null, h('span', { 'class': 'tag ' + (x.status === 'published' ? 'done' : x.status === 'draft' ? 'new' : '') }, LABEL[x.status])), h('td', null, root.I3Card.dmy(x.valid_until)),
          h('td', { 'class': 'r' }, h('button', { type: 'button', 'class': 'sec sm', onclick: function () { review(x); } }, x.status === 'draft' || x.status === 'returned' ? 'Review' : 'Open')));
      })))) : h('p', { 'class': 'sub' }, 'No cards here yet.');
      return h('div', { 'class': 'card' }, h('h2', null, 'Cards'), chips, t);
    }

    function review(x) {
      var cur = JSON.parse(JSON.stringify(x)), editable = x.status === 'draft' || x.status === 'returned';
      var prev = h('div', { 'class': 'idc-pair' }), msg = h('p', { 'class': 'sub' });
      function draw() { clear(prev); prev.appendChild(root.I3Card.pair(cur, { photo: photoUrl(x.emp_id), signature: signUrl(x.emp_id), scale: 3 })); }
      draw();
      var sel = h('select', { 'aria-label': 'Template' }, data.templates.map(function (t) { return h('option', { value: t.key }, t.name); })); sel.value = cur.template; sel.disabled = !editable || !can('idcards.manage');
      sel.addEventListener('change', function () { cur.template = sel.value; draw(); });
      var vu = h('input', { type: 'date', value: cur.valid_until, 'aria-label': 'Valid until' }); vu.disabled = !editable || !can('idcards.manage');
      vu.addEventListener('change', function () { cur.valid_until = vu.value; draw(); });
      var m, btns = [];
      function act(label, cls, fn) { var b = h('button', { type: 'button', 'class': cls || '', onclick: function () { b.disabled = true; fn().then(function () { m.close(); load(); }).catch(function (e) { b.disabled = false; fail(e); }); } }, label); return b; }
      function ask(title, label, path, done) {
        var ta = h('textarea', { rows: 3, maxlength: 300, 'aria-label': label, placeholder: label });
        var mm = c.modal(title, ta, [h('button', { 'class': 'sec', type: 'button', onclick: function () { mm.close(); } }, 'Cancel'), h('button', { type: 'button', onclick: function () { api('POST', path, { note: ta.value }).then(function () { mm.close(); m.close(); toast(done); load(); }).catch(fail); } }, 'Send')]);
      }
      btns.push(h('button', { type: 'button', 'class': 'sec', onclick: function () { root.I3Card.print(cur, { photo: photoUrl(x.emp_id), signature: signUrl(x.emp_id) }); } }, 'Print both sides'));
      if (editable && can('idcards.manage')) {
        btns.push(act('Save changes', 'sec', function () { return api('PUT', '/idcards/' + x.id, { template: cur.template, valid_until: cur.valid_until }); }));
        btns.push(act('Refresh from registration', 'sec', function () { return api('POST', '/idcards/' + x.id + '/refresh'); }));
        btns.push(h('button', { type: 'button', 'class': 'danger', onclick: function () { c.confirmBox('Delete this card?', 'The draft is removed. You can generate it again.', 'Delete').then(function (y) { if (y) api('DELETE', '/idcards/' + x.id).then(function () { m.close(); toast('Deleted'); load(); }).catch(fail); }); } }, 'Delete'));
      }
      if (editable && can('idcards.approve')) {
        btns.push(h('button', { type: 'button', 'class': 'sec', onclick: function () { ask('Return to the employee', 'What should the employee change? For example, upload a clearer photo.', '/idcards/' + x.id + '/return', 'Returned'); } }, 'Return for correction'));
        btns.push(act('Approve and publish', '', function () { return api('PUT', '/idcards/' + x.id, { template: cur.template, valid_until: cur.valid_until }).then(function () { return api('POST', '/idcards/' + x.id + '/approve'); }).then(function () { toast('Published. The employee can see it now.'); }); }));
      }
      if (x.status === 'published' && can('idcards.approve')) btns.push(h('button', { type: 'button', 'class': 'danger', onclick: function () { ask('Revoke this card', 'Reason for revoking the card', '/idcards/' + x.id + '/revoke', 'Revoked'); } }, 'Revoke'));
      btns.push(h('button', { type: 'button', 'class': 'sec', onclick: function () { m.close(); } }, 'Close'));
      var info = h('p', { 'class': 'sub' }, x.card_no + ' · ' + LABEL[x.status] + (x.approved_by ? ' · approved by ' + x.approved_by : '') + (x.note ? ' · Note: ' + x.note : ''));
      var ctl = h('div', { 'class': 'idform' }, h('label', null, 'Template', sel), h('label', null, 'Valid until', vu));
      var pics = h('div', { 'class': 'idfiles' });
      ['photo', 'signature'].forEach(function (k) {
        var fi = h('input', { type: 'file', accept: 'image/png,image/jpeg', style: 'display:none', onchange: function () { var f = fi.files[0]; if (!f) return; var fd = new FormData(); fd.append('file', f); api('POST', '/idcards/file/' + x.emp_id + '/' + k, fd).then(function () { toast('Replaced. Approve the card again.'); m.close(); load(); }).catch(fail); } });
        if (can('idcards.manage') && x.status !== 'revoked') pics.appendChild(h('span', null, h('button', { type: 'button', 'class': 'sec sm', onclick: function () { fi.click(); } }, 'Replace ' + k), fi));
      });
      m = c.modal('ID card review', h('div', null, info, ctl, prev, pics, msg), btns, true);
    }

    function paint() { clear(body); body.appendChild(waiting()); body.appendChild(cards()); body.appendChild(gallery()); }
    load();
    return box;
  } };
})(window);
