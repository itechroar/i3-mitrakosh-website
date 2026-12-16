// Offer letters: list, editor with live preview, approval, sending and version history.
// Used by the admin panel (mode 'admin') and the HR department panel (mode 'staff').
(function (root) {
  'use strict';
  var LABEL = { draft: 'Draft', pending: 'Waiting for approval', approved: 'Approved', sent: 'Sent to candidate', accepted: 'Accepted', declined: 'Declined', withdrawn: 'Withdrawn' };
  var TONE = { accepted: 'ok', declined: 'bad', withdrawn: 'bad' };
  var STD = [['Basic salary', .40, 'The fixed base of your pay. Provident fund, gratuity and other benefits are worked out from it.'], ['House rent allowance', .20, 'Paid to help with housing cost. Part of it may be tax-exempt if you pay rent and submit proof.'], ['Special allowance', .30, 'The balance of your fixed pay, paid monthly and taxable.'], ['Employer provident fund', .10, 'The company\'s contribution to your provident fund account. It is not paid in cash, but it is part of your CTC.']];

  root.I3OfferAdmin = { view: function (c) {
    var h = c.h, api = c.api, toast = c.toast, fail = c.fail, can = c.can, clear = c.clear, modal = c.modal, confirmBox = c.confirmBox, staff = c.mode === 'staff';
    var box = h('div', null), list = null, filter = 'all';
    function dmy(s) { return root.I3Offer.dmy(s) || '-'; }
    function pill(s) { return h('span', { 'class': 'pill ' + (TONE[s] || '') }, LABEL[s] || s); }
    function go(fn) { clear(box); fn(); }

    // ---------- list
    function showList() {
      go(function () {
        box.appendChild(h('h1', null, 'Offer letters'));
        box.appendChild(h('p', { 'class': 'sub' }, 'Prepare an offer, get it approved, then send it to the candidate by email or link. You can edit an offer as many times as needed; every save keeps a version.'));
        var body = h('div', null); box.appendChild(body);
        api('GET', '/offers').then(function (d) { list = d; paintList(body); }).catch(function (e) { body.appendChild(h('div', { 'class': 'card' }, h('p', null, e.message))); });
      });
    }
    function paintList(body) {
      clear(body);
      var nb = h('button', { type: 'button', onclick: function () { showEditor(null); } }, 'New offer letter');
      if (!can('offers.manage')) nb.disabled = true;
      var sb = h('button', { type: 'button', 'class': 'sec', onclick: letterSettings }, 'Letter settings');
      if (!can('offers.manage')) sb.disabled = true;
      var keys = ['all', 'draft', 'pending', 'approved', 'sent', 'accepted', 'declined', 'withdrawn'];
      var chips = h('div', { 'class': 'chips' }, keys.map(function (k) {
        var n = k === 'all' ? list.offers.length : list.offers.filter(function (x) { return x.status === k; }).length;
        return h('button', { type: 'button', 'class': filter === k ? 'on' : '', onclick: function () { filter = k; paintList(body); } }, (k === 'all' ? 'All' : LABEL[k]) + ' (' + n + ')');
      }));
      var rows = list.offers.filter(function (x) { return filter === 'all' || x.status === filter; });
      var t = rows.length ? h('div', { 'class': 'tblw' }, h('table', { 'class': 'tbl' }, h('thead', null, h('tr', null, ['Candidate', 'Position', 'Reference', 'Status', 'Valid until', ''].map(function (x) { return h('th', null, x); }))),
        h('tbody', null, rows.map(function (o) {
          return h('tr', null, h('td', null, h('b', null, o.candidate_name), h('div', { 'class': 'sub' }, o.candidate_email)), h('td', null, o.position), h('td', null, o.ref_no + ' v' + o.version), h('td', null, pill(o.status)), h('td', null, dmy(o.valid_until)),
            h('td', { 'class': 'r' }, h('button', { type: 'button', 'class': 'sec sm', onclick: function () { showEditor(o.id); } }, 'Open')));
        })))) : h('p', { 'class': 'sub' }, list.offers.length ? 'No offers with this status.' : 'No offers yet. Choose New offer letter to prepare the first one.');
      body.appendChild(h('div', { 'class': 'card' }, h('div', { 'class': 'ofbar' }, h('h2', null, 'All offers'), h('span', { 'class': 'sp' }), sb, nb), chips, t));
    }
    function letterSettings() {
      var s = list.settings, f = {};
      function inp(k, label, type, max) { f[k] = h('input', { type: type || 'text', maxlength: max || 160, value: s[k] }); return h('label', { 'class': 'f' }, label, f[k]); }
      var body = h('div', null, h('p', { 'class': 'sub' }, 'Logo, CIN, phone, email, website, signature and seal come from the company letterhead (Exit documents > Letterhead and signature).'), inp('company', 'Company name'), inp('address', 'Registered office address', 'text', 300), inp('tagline', 'Tagline (optional)', 'text', 100), inp('gstin', 'GSTIN (optional)', 'text', 20), inp('signatory', 'Signatory name', 'text', 100), inp('signatory_title', 'Signatory title', 'text', 100), inp('valid_days', 'Days an offer stays valid', 'number', 3), h('p', { 'class': 'sub' }, 'These fill every new letter. Existing letters keep what they have.'));
      var m, ok = h('button', { type: 'button', onclick: function () {
        ok.disabled = true; api('PUT', '/offers/settings', { company: f.company.value, address: f.address.value, tagline: f.tagline.value, gstin: f.gstin.value, signatory: f.signatory.value, signatory_title: f.signatory_title.value, valid_days: f.valid_days.value }).then(function () { m.close(); toast('Saved'); showList(); }).catch(function (e) { ok.disabled = false; fail(e); });
      } }, 'Save');
      m = modal('Letter settings', body, [h('button', { type: 'button', 'class': 'sec', onclick: function () { m.close(); } }, 'Cancel'), ok]);
    }

    // ---------- editor
    function showEditor(id) {
      go(function () {
        box.appendChild(h('p', null, 'Loading'));
        var need = id ? api('GET', '/offers/' + id) : (list ? Promise.resolve(null) : api('GET', '/offers').then(function (d) { list = d; return null; }));
        need.then(function (full) { if (id && !list) return api('GET', '/offers').then(function (d) { list = d; return full; }); return full; }).then(function (full) { paintEditor(id, full); }).catch(function (e) { fail(e); showList(); });
      });
    }
    function paintEditor(id, full) {
      clear(box);
      var off = full ? full.offer : null, status = off ? off.status : 'draft', frozen = ['accepted', 'declined', 'withdrawn'].indexOf(status) > -1;
      var D = full ? full.data : Object.assign({ candidate_name: '', candidate_email: '', candidate_mobile: '', candidate_address: '', position: '', department: '', location: '', reporting_to: '', ctc: 0,
        company: list.settings.company, company_address: list.settings.address, company_tagline: list.settings.tagline, company_cin: list.company_defaults.company_cin, company_gstin: list.settings.gstin, company_phone: list.company_defaults.company_phone, company_email: list.company_defaults.company_email, company_website: list.company_defaults.company_website, company_logo: list.company_defaults.company_logo, company_signature: list.company_defaults.company_signature, company_seal: list.company_defaults.company_seal, signatory_name: list.settings.signatory, signatory_title: list.settings.signatory_title, terms: list.terms,
        components: [] }, list.blank);
      var tpl = full ? off.template : 'classic', comps = (D.components || []).map(function (x) { return { name: x.name, annual: x.annual, note: x.note || '' }; }), terms = (D.terms || []).map(function (x) { return { title: x.title, text: x.text }; });
      var F = {}, E = {}, readOnly = frozen || !can('offers.manage');

      box.appendChild(h('div', { 'class': 'ofbar' }, h('button', { type: 'button', 'class': 'sec sm', onclick: showList }, 'Back to all offers'), h('span', { 'class': 'sp' }), off ? pill(status) : null));
      box.appendChild(h('h1', null, off ? off.ref_no + ': ' + off.candidate_name : 'New offer letter'));
      if (off) box.appendChild(h('p', { 'class': 'sub' }, 'Version ' + off.version + (off.sent_at ? '. Sent ' + dmy(off.sent_at) + ' to ' + off.sent_to + ' (version ' + off.sent_version + ')' : '') + (off.responded_at ? '. Answered ' + dmy(off.responded_at) + ' by ' + off.response_name : '') + '.'));
      if (off && off.note && status === 'draft') box.appendChild(h('div', { 'class': 'card ofwarn' }, h('b', null, 'Returned with a note: '), off.note));
      if (off && (status === 'pending' || status === 'approved' || status === 'sent')) box.appendChild(h('p', { 'class': 'sub' }, 'Saving changes creates a new version and puts the letter back to Draft so it is approved again.' + (status === 'sent' ? ' The candidate keeps seeing the version you sent until you send the new one.' : '')));

      var errBox = h('div', { 'class': 'err', role: 'alert' });
      function field(k, label, o) {
        o = o || {}; var el = o.area ? h('textarea', { rows: o.rows || 3, maxlength: o.max || 1500 }) : h('input', { type: o.type || 'text', maxlength: o.max || 160, autocomplete: 'off' });
        el.value = D[k] == null ? '' : D[k]; if (readOnly) el.disabled = true; F[k] = el; var er = h('small', { 'class': 'ferr' }); E[k] = er;
        el.addEventListener('input', refresh);
        return h('label', { 'class': 'f' + (o.wide ? ' wide' : '') }, label, el, er);
      }
      var sel = h('select', null, list.templates.map(function (t) { var o = h('option', { value: t.key }, t.name + ': ' + t.note); if (t.key === tpl) o.selected = true; return o; })); sel.disabled = readOnly; sel.addEventListener('change', function () { tpl = sel.value; refresh(); });

      var left = h('div', { 'class': 'ofl' });
      left.appendChild(h('div', { 'class': 'card' }, h('h2', null, 'Design'), h('label', { 'class': 'f' }, 'Letter template', sel)));
      left.appendChild(h('div', { 'class': 'card' }, h('h2', null, 'Candidate'), h('div', { 'class': 'ofg' }, field('candidate_name', 'Full name'), field('candidate_email', 'Email', { type: 'email' }), field('candidate_mobile', 'Mobile (optional)', { max: 20 }), field('candidate_address', 'Address (optional)', { max: 300 }))));
      left.appendChild(h('div', { 'class': 'card' }, h('h2', null, 'Role'), h('div', { 'class': 'ofg' }, field('position', 'Position'), field('department', 'Department'), field('reporting_to', 'Reporting to'), field('location', 'Work location'), field('employment_type', 'Type of employment', { max: 40 }), field('working_hours', 'Working hours'),
        field('offer_date', 'Offer date', { type: 'date', max: 10 }), field('joining_date', 'Date of joining', { type: 'date', max: 10 }), field('valid_until', 'Offer valid until', { type: 'date', max: 10 }), field('probation_months', 'Probation (months)', { type: 'number', max: 3 }), field('notice_days', 'Notice period (days)', { type: 'number', max: 3 }))));

      // salary
      var ctcL = field('ctc', 'Yearly CTC (rupees)', { type: 'number', max: 11 }), cbox = h('div', { 'class': 'ofcomp' }), tot = h('p', { 'class': 'sub' }), cerr = h('small', { 'class': 'ferr' });
      function sum() { return comps.reduce(function (t, x) { return t + (Number(x.annual) || 0); }, 0); }
      function paintComps() {
        clear(cbox);
        comps.forEach(function (x, i) {
          var n = h('input', { type: 'text', maxlength: 60, value: x.name, 'aria-label': 'Component name' }), a = h('input', { type: 'number', min: 0, value: x.annual, 'aria-label': 'Yearly amount' });
          n.disabled = a.disabled = readOnly; n.addEventListener('input', function () { x.name = n.value; refresh(); }); a.addEventListener('input', function () { x.annual = a.value === '' ? 0 : Number(a.value); upTot(); refresh(); });
          var rm = h('button', { type: 'button', 'class': 'sec sm', 'aria-label': 'Remove component', onclick: function () { comps.splice(i, 1); paintComps(); refresh(); } }, 'Remove'); rm.disabled = readOnly;
          var nt = h('input', { type: 'text', maxlength: 240, value: x.note || '', placeholder: 'Short explanation shown under the name (optional)', 'aria-label': 'Component explanation', 'class': 'ofnote' }); nt.disabled = readOnly; nt.addEventListener('input', function () { x.note = nt.value; refresh(); });
          cbox.appendChild(h('div', { 'class': 'ofrow' }, n, a, rm, nt));
        });
        upTot();
      }
      function upTot() { var c = Number(F.ctc.value) || 0, s = sum(); tot.textContent = 'Components add up to ' + s.toLocaleString('en-IN') + (c ? (s === c ? '. Matches the CTC.' : '. Difference from CTC: ' + (c - s).toLocaleString('en-IN') + '.') : '.'); tot.className = 'sub' + (c && s !== c ? ' warnt' : ''); }
      F.ctc.addEventListener('input', upTot);
      var split = h('button', { type: 'button', 'class': 'sec sm', onclick: function () {
        var c = Number(F.ctc.value) || 0; if (!c) return toast('Enter the CTC first.', true);
        var rest = c; comps = STD.map(function (p, i) { var v = i === STD.length - 1 ? rest : Math.round(c * p[1]); rest -= v; return { name: p[0], annual: v, note: p[2] }; }); paintComps(); refresh();
      } }, 'Split CTC automatically'); split.disabled = readOnly;
      var addc = h('button', { type: 'button', 'class': 'sec sm', onclick: function () { comps.push({ name: '', annual: 0 }); paintComps(); } }, 'Add component'); addc.disabled = readOnly;
      left.appendChild(h('div', { 'class': 'card' }, h('h2', null, 'Salary'), ctcL, h('div', { 'class': 'ofrow ofhd' }, h('span', null, 'Component'), h('span', null, 'Yearly amount'), h('span')), cbox, tot, cerr, h('div', { 'class': 'ofbar' }, addc, split)));
      E.components = cerr; paintComps();

      // terms
      var lists = {};
      function lines(k, label, hint) { var t = h('textarea', { rows: 6, maxlength: 3000, 'aria-label': label }); t.value = (D[k] || []).join('\n'); t.disabled = readOnly; t.addEventListener('input', refresh); lists[k] = t; E[k] = h('small', { 'class': 'ferr' }); return h('label', { 'class': 'f wide' }, label, h('small', { 'class': 'sub' }, hint), t, E[k]); }
      left.appendChild(h('div', { 'class': 'card' }, h('h2', null, 'Role, benefits and joining'), lines('responsibilities', 'Role and responsibilities', 'One duty per line. Shown as an annexure.'), lines('benefits', 'Benefits', 'One benefit per line. Leave empty to leave the annexure out.'), lines('documents', 'Documents to bring', 'One item per line.'), lines('next_steps', 'What happens next', 'Numbered steps shown at the end of the letter.')));
      var tbox = h('div', null);
      function paintTerms() {
        clear(tbox);
        terms.forEach(function (x, i) {
          var t = h('input', { type: 'text', maxlength: 80, value: x.title, 'aria-label': 'Term heading', placeholder: 'Heading' }), a = h('textarea', { rows: 3, maxlength: 2000, 'aria-label': 'Term text' }); a.value = x.text; t.disabled = a.disabled = readOnly;
          t.addEventListener('input', function () { x.title = t.value; refresh(); }); a.addEventListener('input', function () { x.text = a.value; refresh(); });
          var rm = h('button', { type: 'button', 'class': 'sec sm', onclick: function () { terms.splice(i, 1); paintTerms(); refresh(); } }, 'Remove'); rm.disabled = readOnly;
          tbox.appendChild(h('div', { 'class': 'ofterm' }, t, a, rm));
        });
      }
      var addt = h('button', { type: 'button', 'class': 'sec sm', onclick: function () { terms.push({ title: '', text: '' }); paintTerms(); } }, 'Add term'); addt.disabled = readOnly;
      var rst = h('button', { type: 'button', 'class': 'sec sm', onclick: function () { terms = list.terms.map(function (x) { return { title: x.title, text: x.text }; }); paintTerms(); refresh(); } }, 'Use standard terms'); rst.disabled = readOnly;
      E.terms = h('small', { 'class': 'ferr' });
      left.appendChild(h('div', { 'class': 'card' }, h('h2', null, 'Wording'), h('div', { 'class': 'ofg' }, field('intro', 'Opening paragraphs (blank line starts a new paragraph)', { area: 1, rows: 7, wide: 1, max: 1500 }), field('closing', 'Closing paragraph', { area: 1, rows: 3, wide: 1, max: 800 })),
        h('h3', null, 'Terms and conditions'), tbox, E.terms, h('div', { 'class': 'ofbar' }, addt, rst)));
      paintTerms();
      var imgs = { company_logo: D.company_logo || '', company_signature: D.company_signature || '', company_seal: D.company_seal || '' }, avail = full ? {} : {};
      function imgTick(k, label) {
        var have = (list.company_defaults || {})[k] || imgs[k]; if (!have) return null; avail[k] = have;
        var cb = h('input', { type: 'checkbox' }); cb.checked = !!imgs[k]; cb.disabled = readOnly;
        cb.addEventListener('change', function () { imgs[k] = cb.checked ? avail[k] : ''; refresh(); });
        return h('label', { 'class': 'ofimg' }, cb, h('img', { src: have, alt: '' }), h('span', null, label));
      }
      left.appendChild(h('div', { 'class': 'card' }, h('h2', null, 'Company details'), h('p', { 'class': 'sub' }, 'Printed in the letter header and in the footer of every page.'),
        h('div', { 'class': 'ofg' }, field('company', 'Company name'), field('company_tagline', 'Tagline (optional)', { max: 100 }), field('company_address', 'Registered office address', { max: 300, wide: 1 }), field('company_cin', 'CIN', { max: 25 }), field('company_gstin', 'GSTIN (optional)', { max: 20 }), field('company_phone', 'Phone', { max: 40 }), field('company_email', 'Email', { max: 160 }), field('company_website', 'Website', { max: 120 })),
        h('div', { 'class': 'ofimgs' }, imgTick('company_logo', 'Show logo'), imgTick('company_signature', 'Show signature image'), imgTick('company_seal', 'Show company seal'))));
      left.appendChild(h('div', { 'class': 'card' }, h('h2', null, 'Signatory'), h('div', { 'class': 'ofg' }, field('signatory_name', 'Signatory name'), field('signatory_title', 'Signatory title'))));

      // preview
      var prev = h('div', { 'class': 'ofprev' }), timer = null;
      function lines2(k) { return lists[k].value.split('\n').map(function (x) { return x.trim(); }).filter(Boolean); }
      function read() {
        var d = { benefits: lines2('benefits'), documents: lines2('documents'), responsibilities: lines2('responsibilities'), next_steps: lines2('next_steps'), components: comps.map(function (x) { return { name: x.name, annual: Number(x.annual) || 0, note: x.note || '' }; }).filter(function (x) { return x.name || x.annual; }), terms: terms.filter(function (x) { return x.title || x.text; }) };
        Object.keys(F).forEach(function (k) { d[k] = F[k].value; }); Object.keys(imgs).forEach(function (k) { d[k] = imgs[k]; });
        ['ctc', 'probation_months', 'notice_days'].forEach(function (k) { d[k] = F[k].value === '' ? '' : Number(F[k].value); });
        return d;
      }
      function draw() { var d = read(); d.ctc = Number(d.ctc) || 0; d.probation_months = Number(d.probation_months) || 0; clear(prev); prev.appendChild(root.I3Offer.render({ ref_no: off ? off.ref_no : '', template: tpl, data: d }, { scale: 2.05 })); }
      function refresh() { clearTimeout(timer); timer = setTimeout(draw, 120); }
      draw();

      // actions
      var note = h('input', { type: 'text', maxlength: 200, placeholder: 'What changed? (optional)', 'aria-label': 'What changed', disabled: readOnly });
      function showErrors(e) {
        Object.keys(E).forEach(function (k) { E[k].textContent = ''; });
        errBox.textContent = '';
        if (e && e.data && e.data.errors) { var first = null; Object.keys(e.data.errors).forEach(function (k) { if (E[k]) { E[k].textContent = e.data.errors[k]; if (!first) first = k; } else errBox.textContent += e.data.errors[k] + ' '; }); errBox.textContent = errBox.textContent || 'Please fix the fields marked below.'; var el = F[first]; if (el && el.focus) el.focus(); else if (first && E[first].scrollIntoView) E[first].scrollIntoView({ block: 'center' }); }
        else if (e) errBox.textContent = e.message;
      }
      function save(then) {
        showErrors(null);
        var req = off ? api('PUT', '/offers/' + id, { template: tpl, data: read(), change_note: note.value }) : api('POST', '/offers', { template: tpl, data: read() });
        return req.then(function (r) { if (then) return then(r.id || id); toast(off ? 'Saved as version ' + r.version : 'Offer created'); showEditor(r.id || id); }).catch(function (e) { showErrors(e); fail(e); });
      }
      var bar = h('div', { 'class': 'card ofact' }); bar.appendChild(note);
      var b = h('div', { 'class': 'ofbar' }); bar.appendChild(b);
      function btn(label, fn, cls) { var x = h('button', { type: 'button', 'class': cls || '', onclick: function () { x.disabled = true; Promise.resolve(fn()).then(function () { x.disabled = false; }, function () { x.disabled = false; }); } }, label); b.appendChild(x); return x; }
      if (!frozen && can('offers.manage')) btn(off ? 'Save as new version' : 'Create offer', function () { return save(); });
      if (off && can('offers.manage') && status === 'draft') btn('Send for approval', function () { return save(function () { return api('POST', '/offers/' + id + '/submit').then(function () { toast('Sent for approval'); showEditor(id); }); }).catch(fail); });
      if (off && !staff && can('offers.approve') && status === 'pending') {
        btn('Approve', function () { return api('POST', '/offers/' + id + '/approve').then(function () { toast('Approved. You can send it now.'); showEditor(id); }).catch(fail); });
        btn('Return with a note', function () { return noteDialog('Return this offer', 'Say what needs to change', function (n) { return api('POST', '/offers/' + id + '/return', { note: n }); }, 'Returned'); }, 'sec');
      }
      if (off && can('offers.manage') && (status === 'approved' || status === 'sent')) btn(status === 'sent' ? 'Send again' : 'Send to candidate', function () { return sendDialog(off); });
      if (off) btn('Print or save as PDF', function () { root.I3Offer.print({ ref_no: off.ref_no, template: tpl, data: Object.assign(read(), { ctc: Number(F.ctc.value) || 0 }) }); return Promise.resolve(); }, 'sec');
      if (off && can('offers.manage')) btn('Duplicate', function () { return api('POST', '/offers/' + id + '/duplicate').then(function (r) { toast('Copy created'); showEditor(r.id); }).catch(fail); }, 'sec');
      if (off && can('offers.manage') && ['draft', 'pending', 'approved', 'sent'].indexOf(status) > -1) btn('Withdraw', function () { return confirmBox('Withdraw this offer', 'The candidate link will stop working. You can duplicate the offer later.', 'Withdraw').then(function (y) { if (y) return api('POST', '/offers/' + id + '/withdraw').then(function () { toast('Withdrawn'); showEditor(id); }).catch(fail); }); }, 'sec');
      if (off && can('offers.manage') && (status === 'draft' || status === 'withdrawn')) btn('Delete', function () { return confirmBox('Delete this offer', 'This removes the letter and all its versions.').then(function (y) { if (y) return api('DELETE', '/offers/' + id).then(function () { toast('Deleted'); list = null; showList(); }).catch(fail); }); }, 'danger');
      bar.appendChild(errBox);

      function noteDialog(title, ph, fn, done) {
        return new Promise(function (resolve) {
          var t = h('textarea', { rows: 3, maxlength: 300, placeholder: ph }), m;
          var ok = h('button', { type: 'button', onclick: function () { ok.disabled = true; fn(t.value).then(function () { m.close(); toast(done); showEditor(id); resolve(); }).catch(function (e) { ok.disabled = false; fail(e); }); } }, title);
          m = modal(title, h('label', { 'class': 'f' }, 'Note', t), [h('button', { type: 'button', 'class': 'sec', onclick: function () { m.close(); resolve(); } }, 'Cancel'), ok]);
        });
      }
      function sendDialog(o) {
        return new Promise(function (resolve) {
          var mode = 'email', msg = h('textarea', { rows: 4, maxlength: 600, placeholder: 'Optional personal message' });
          var r1 = h('input', { type: 'radio', name: 'sm', value: 'email', checked: true }), r2 = h('input', { type: 'radio', name: 'sm', value: 'link' });
          r1.addEventListener('change', function () { mode = 'email'; }); r2.addEventListener('change', function () { mode = 'link'; });
          var m, ok = h('button', { type: 'button', onclick: function () {
            ok.disabled = true;
            api('POST', '/offers/' + id + '/send', { mode: mode, message: msg.value }).then(function (r) {
              m.close();
              if (mode === 'link') { showLink(r.link); } else toast(r.mailed ? 'Email sent to ' + o.candidate_email : 'Marked as sent');
              showEditor(id); resolve();
            }).catch(function (e) { ok.disabled = false; fail(e); });
          } }, 'Send');
          m = modal('Send to ' + o.candidate_name, h('div', null, h('label', { 'class': 'ofradio' }, r1, h('span', null, h('b', null, 'Email the candidate'), h('small', null, 'Sends the letter link to ' + o.candidate_email + '. Needs email set up in the server settings.'))), h('label', { 'class': 'ofradio' }, r2, h('span', null, h('b', null, 'Get a link to share'), h('small', null, 'Copy the link and send it yourself, for example on WhatsApp.'))), h('label', { 'class': 'f' }, 'Message', msg)),
            [h('button', { type: 'button', 'class': 'sec', onclick: function () { m.close(); resolve(); } }, 'Cancel'), ok]);
        });
      }
      function showLink(url) {
        var inp = h('input', { type: 'text', readonly: true, value: url, 'aria-label': 'Offer link' }), m;
        var cp = h('button', { type: 'button', onclick: function () { inp.select(); try { navigator.clipboard.writeText(url); } catch (e) { document.execCommand('copy'); } toast('Link copied'); } }, 'Copy link');
        m = modal('Offer link', h('div', null, h('p', null, 'Anyone with this link can read and answer the offer, so share it only with the candidate.'), inp), [h('button', { type: 'button', 'class': 'sec', onclick: function () { m.close(); } }, 'Close'), cp]);
      }

      // history
      var hist = null;
      if (full && full.versions.length) {
        hist = h('div', { 'class': 'card' }, h('h2', null, 'Version history'), h('p', { 'class': 'sub' }, 'Every save is kept. Restore an older version into the editor, then save it as a new version.'),
          h('div', { 'class': 'tblw' }, h('table', { 'class': 'tbl' }, h('thead', null, h('tr', null, ['Version', 'Saved', 'By', 'Change', ''].map(function (x) { return h('th', null, x); }))), h('tbody', null, full.versions.map(function (v) {
            var rb = h('button', { type: 'button', 'class': 'sec sm', onclick: function () {
              api('GET', '/offers/' + id + '/versions/' + v.version).then(function (r) { full = Object.assign({}, full, { data: r.data, offer: Object.assign({}, full.offer, { template: r.template }) }); paintEditor(id, full); toast('Version ' + v.version + ' loaded. Save to keep it as a new version.'); }).catch(fail);
            } }, 'Restore'); if (frozen || !can('offers.manage')) rb.disabled = true;
            return h('tr', null, h('td', null, 'v' + v.version + (v.version === off.version ? ' (current)' : '')), h('td', null, dmy(v.created_at)), h('td', null, v.saved_by), h('td', null, v.change_note), h('td', { 'class': 'r' }, rb));
          })))));
      }
      var grid = h('div', { 'class': 'ofgrid' }, left, h('div', { 'class': 'ofr' }, h('h2', null, 'Preview'), prev));
      box.appendChild(grid); box.appendChild(bar); if (hist) box.appendChild(hist);
    }
    showList();
    return box;
  } };
})(window);
