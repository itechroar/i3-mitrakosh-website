(function () {
  'use strict';
  var app = document.getElementById('app'), state = { me: null, csrf: '', tab: 'queue', flt: 'pending' };
  function h(tag, attrs) {
    var e = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { var v = attrs[k]; if (v == null || v === false) return; if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v); });
    for (var i = 2; i < arguments.length; i++) add(e, arguments[i]);
    return e;
  }
  function add(e, c) { if (c == null || c === false) return; if (Array.isArray(c)) c.forEach(function (x) { add(e, x); }); else e.appendChild(c.nodeType ? c : document.createTextNode(String(c))); }
  function clear(e) { while (e.firstChild) e.removeChild(e.firstChild); }
  function api(method, url, body) {
    var o = { method: method, headers: {}, credentials: 'same-origin' };
    if (method !== 'GET') o.headers['x-csrf-token'] = state.csrf;
    if (body instanceof FormData) o.body = body; else if (body !== undefined) { o.headers['content-type'] = 'application/json'; o.body = JSON.stringify(body); }
    return fetch('/api/staff' + url, o).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (r.status === 401 && state.me) { state.me = null; render(); }
        if (!r.ok) { var e = new Error(j.error || 'Something went wrong.'); e.status = r.status; e.data = j; throw e; }
        return j;
      });
    });
  }
  function toast(m, bad) { var t = h('div', { 'class': 'toast' + (bad ? ' bad' : ''), role: 'status' }, m); document.body.appendChild(t); setTimeout(function () { t.remove(); }, 3500); }
  function fail(e) { toast(e.message, true); }
  function modal(title, body, buttons, wide) {
    var ov = h('div', { 'class': 'ov', role: 'dialog', 'aria-modal': 'true' }), box = h('div', { 'class': 'box' + (wide ? ' wide xwide' : '') }, h('h2', null, title), body, h('div', { 'class': 'btns' }, buttons || []));
    ov.appendChild(box);
    function close() { ov.remove(); document.removeEventListener('keydown', esc); }
    function esc(e) { if (e.key === 'Escape') close(); }
    ov.addEventListener('mousedown', function (e) { if (e.target === ov) close(); }); document.addEventListener('keydown', esc); document.body.appendChild(ov);
    return { close: close };
  }
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function dd(s) { if (!s) return ''; var d = new Date(s); return isNaN(d) ? '' : d.getDate() + ' ' + MON[d.getMonth()] + ' ' + d.getFullYear(); }
  function kb(n) { return n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB'; }
  var AST = { pending: ['Waiting', ''], approved: ['Approved', 'ok'], rejected: ['Returned', 'bad'] };
  var RST = { in_review: ['With departments', 'in_progress'], awaiting_admin: ['With the administrator', 'new'], released: ['Released', 'done'], rejected: ['Returned', 'bad'], cancelled: ['Cancelled', ''] };
  var can = function (p) { return state.me && state.me.staff.perms.indexOf(p) > -1; };

  // ---------- public screens
  function shellCenter(title, sub, body) {
    return h('div', { 'class': 'st-center' }, h('div', { 'class': 'st-brand', style: 'color:var(--navy);margin-bottom:18px' }, h('i', { style: 'background:var(--navy);color:#fff' }, 'I3'), h('span', null, 'I3 Mitrakosh', h('small', { style: 'color:var(--mute)' }, 'Department portal'))),
      h('div', { 'class': 'st-card' }, h('h1', null, title), sub ? h('p', { 'class': 'sub' }, sub) : null, body));
  }
  function field(label, input, hint) { return h('label', { 'class': 'f' }, label, input, hint ? h('small', null, hint) : null); }
  function loginView() {
    var err = h('p', { 'class': 'err', role: 'alert' }), em = h('input', { type: 'email', autocomplete: 'username', required: true }), pw = h('input', { type: 'password', autocomplete: 'current-password', required: true });
    var f = h('form', { onsubmit: function (e) {
      e.preventDefault(); err.textContent = '';
      api('POST', '/login', { email: em.value, password: pw.value }).then(function (r) { state.csrf = r.csrf; boot(); }).catch(function (x) { err.textContent = x.message; });
    } }, field('Work email', em), field('Password', pw), err, h('button', { type: 'submit', style: 'width:100%' }, 'Sign in'));
    return shellCenter('Department sign-in', 'For members of HR, Finance, IT and other departments that review exit documents.', f);
  }
  function joinView(token) {
    var box = h('div', null, h('p', null, 'Checking your link'));
    api('GET', '/invite/' + token).then(function (i) {
      var name = h('input', { type: 'text', value: i.name, maxlength: 80, required: true }), pw = h('input', { type: 'password', autocomplete: 'new-password', required: true }), cf = h('input', { type: 'password', autocomplete: 'new-password', required: true }), err = h('p', { 'class': 'err', role: 'alert' });
      clear(box); box.appendChild(h('div', null, h('p', null, 'You are joining ', h('b', null, i.dept), ' as ', h('b', null, i.role), '. Your sign-in email is ', h('b', null, i.email), '.'),
        h('form', { onsubmit: function (e) { e.preventDefault(); err.textContent = ''; api('POST', '/invite/' + token, { name: name.value, password: pw.value, confirm: cf.value }).then(function () { clear(box); box.appendChild(h('div', { 'class': 'st-good' }, h('b', null, 'Your account is ready.'), h('p', null, 'Sign in with ' + i.email + ' and your new password.'), h('a', { 'class': 'btn', href: '#/' }, 'Go to sign-in'))); }).catch(function (x) { err.textContent = x.message; }); } },
          field('Your name', name), field('Create a password', pw, 'At least 10 characters with a letter and a number.'), field('Repeat the password', cf), err, h('button', { type: 'submit', style: 'width:100%' }, 'Create my account'))));
    }).catch(function (x) { clear(box); box.appendChild(h('p', { 'class': 'err' }, x.message)); box.appendChild(h('a', { href: '#/' }, 'Back to sign-in')); });
    return shellCenter('Join your department', null, box);
  }
  function signupView(slug) {
    var box = h('div', null, h('p', null, 'Loading'));
    api('GET', '/signup/' + slug).then(function (d) {
      var name = h('input', { type: 'text', maxlength: 80, required: true }), em = h('input', { type: 'email', maxlength: 200, required: true }), pw = h('input', { type: 'password', required: true, autocomplete: 'new-password' }), cf = h('input', { type: 'password', required: true, autocomplete: 'new-password' }), err = h('p', { 'class': 'err', role: 'alert' });
      clear(box); box.appendChild(h('div', null, h('p', null, 'Ask to join ', h('b', null, d.name), '. The administrator approves each request before you can sign in.'),
        h('form', { onsubmit: function (e) { e.preventDefault(); err.textContent = ''; api('POST', '/signup/' + slug, { name: name.value, email: em.value, password: pw.value, confirm: cf.value }).then(function () { clear(box); box.appendChild(h('div', { 'class': 'st-good' }, h('b', null, 'Request sent.'), h('p', null, 'You will be able to sign in once the administrator approves your account.'))); }).catch(function (x) { err.textContent = x.message; }); } },
          field('Your name', name), field('Work email', em), field('Create a password', pw, 'At least 10 characters with a letter and a number.'), field('Repeat the password', cf), err, h('button', { type: 'submit', style: 'width:100%' }, 'Request an account'))));
    }).catch(function (x) { clear(box); box.appendChild(h('p', { 'class': 'err' }, x.message)); box.appendChild(h('a', { href: '#/' }, 'Back to sign-in')); });
    return shellCenter('Request a department account', null, box);
  }

  // ---------- dashboard
  function fileList(files, reload, canDel) {
    if (!files.length) return h('p', { 'class': 'hint' }, 'No files yet.');
    return h('ul', { 'class': 'wf-files' }, files.map(function (f) {
      return h('li', null, h('a', { href: '/api/staff/files/' + f.id, target: '_blank', rel: 'noopener' }, f.file_name), h('small', null, kb(f.size) + ' · ' + f.by_name + ' · ' + dd(f.created_at)),
        canDel && f.by_kind !== 'admin' ? h('button', { type: 'button', 'class': 'danger sm', onclick: function () { if (confirm('Delete ' + f.file_name + '?')) api('DELETE', '/files/' + f.id).then(function () { toast('Deleted'); reload(); }).catch(fail); } }, 'Delete') : null);
    }));
  }
  function uploader(url, done, label) {
    var fi = h('input', { type: 'file', accept: 'application/pdf,image/png,image/jpeg,.docx', style: 'display:none', onchange: function () { var f = fi.files[0]; if (!f) return; var fd = new FormData(); fd.append('file', f); api('POST', url, fd).then(function () { toast('Uploaded'); done(); }).catch(fail); fi.value = ''; } });
    return h('span', null, fi, h('button', { type: 'button', 'class': 'sec sm', onclick: function () { fi.click(); } }, label || 'Upload a file'));
  }
  function openRequest(id, reload) {
    api('GET', '/requests/' + id).then(function (r) {
      var q = r.request, E = r.letter.employee, body = h('div', { 'class': 'wf-detail' });
      function again() { m.close(); openRequest(id, reload); reload(); }
      body.appendChild(h('div', { 'class': 'wf-sum' }, h('div', null, h('b', null, E.name), h('small', { 'class': 'blk' }, [E.code, E.designation, E.department].filter(Boolean).join(' · '))), h('span', { 'class': 'tag ' + RST[q.status][1] }, RST[q.status][0])));
      body.appendChild(h('p', null, h('b', null, q.title), ' · applied ' + dd(q.created_at) + (q.reason ? ' · “' + q.reason + '”' : '')));
      body.appendChild(h('h3', null, 'Employee details (from the registration)'));
      var L = r.letter.employee, nums = r.letter.numbers;
      body.appendChild(h('div', { 'class': 'st-emp' }, [['Employee code', L.code], ['ID number', nums.id], ['Designation', L.designation], ['Department', L.department], ['Location', L.location], ['Reporting manager', L.manager], ['Date of joining', dd(L.joining_date)], ['Resignation date', dd(L.resignation_date)], ['Last working day', dd(L.last_working_day)], ['Service', L.tenure], ['PAN', L.pan], ['UAN', L.uan]].filter(function (x) { return x[1]; }).map(function (x) { return h('div', null, h('span', null, x[0]), h('b', null, x[1])); })));
      body.appendChild(h('h3', null, 'Department approvals'));
      body.appendChild(h('ul', { 'class': 'wf-tl' }, q.approvals.map(function (a) { return h('li', { 'class': a.status }, h('div', null, h('b', null, a.dept_name + (a.dept_id === state.me.staff.dept.id ? ' (you)' : '')), ' ', h('span', { 'class': 'pill ' + AST[a.status][1] }, AST[a.status][0]), a.decided_at ? h('small', null, ' ' + dd(a.decided_at) + ' · ' + a.decided_by) : null, a.note ? h('div', { 'class': 'hint' }, '“' + a.note + '”') : null)); })));
      body.appendChild(h('h3', null, 'Files'));
      body.appendChild(fileList(q.files, again, can('edit')));
      if (can('upload') && ['in_review', 'rejected'].indexOf(q.status) > -1) body.appendChild(uploader('/requests/' + id + '/files', again));
      if (I3Letters.hasTemplate(q.doc_key)) body.appendChild(h('div', { style: 'margin-top:12px' }, I3Letters.hasFields(q.doc_key) && can('edit') && ['in_review', 'rejected'].indexOf(q.status) > -1 ? h('button', { type: 'button', 'class': 'sec sm', style: 'margin-right:8px', onclick: function () { I3Letters.openEditor(q.doc_key, q.data, function (nd) { return api('PUT', '/requests/' + id + '/data', { data: nd }).then(function () { toast('Details saved'); again(); }); }); } }, 'Document details') : null, h('button', { type: 'button', 'class': 'sec sm', onclick: function () { var w = h('div', { 'class': 'lprev' }, I3Letters.build(q.doc_key, r.letter, { draft: true, title: q.title })); modal('Draft of ' + q.title, w, [h('button', { type: 'button', 'class': 'sec', onclick: function () { I3Letters.print(w.firstChild); } }, 'Print or save as PDF'), h('button', { type: 'button', onclick: function () { pm.close(); } }, 'Close')], true); var pm = { close: function () { document.querySelectorAll('.ov')[document.querySelectorAll('.ov').length - 1].remove(); } }; } }, 'Preview the document')));
      var note = h('textarea', { rows: 2, maxlength: 500, placeholder: 'Note for the employee and the administrator', 'aria-label': 'Decision note' });
      var btns = [h('button', { type: 'button', 'class': 'sec', onclick: function () { m.close(); } }, 'Close')];
      var open = ['in_review', 'rejected'].indexOf(q.status) > -1;
      if (open && can('approve')) {
        note.value = r.mine && r.mine.note || '';
        body.appendChild(h('label', { 'class': 'f', style: 'margin-top:16px' }, 'Your decision for ' + state.me.staff.dept.name + ' (' + AST[r.mine.status][0].toLowerCase() + ' now)', note));
        btns.push(h('button', { type: 'button', 'class': 'danger', onclick: function () { api('POST', '/requests/' + id + '/decision', { decision: 'rejected', note: note.value }).then(function () { toast('Returned to the employee'); again(); }).catch(fail); } }, 'Return with a reason'));
        btns.push(h('button', { type: 'button', onclick: function () { api('POST', '/requests/' + id + '/decision', { decision: 'approved', note: note.value }).then(function () { toast('Approved'); again(); }).catch(fail); } }, 'Approve'));
      } else if (open) body.appendChild(h('p', { 'class': 'hint' }, 'Your role (' + state.me.staff.role_label + ') can ' + (can('edit') ? 'prepare this application and attach files, but only an approver or the department head can approve it.' : 'view this application only.')));
      var m = modal('Application #' + q.id, body, btns, true);
    }).catch(fail);
  }
  function queueTab(box) {
    api('GET', '/queue').then(function (list) {
      var flt = state.flt;
      var rows = list.filter(function (q) { return flt === 'all' ? true : flt === 'pending' ? (q.mine.status === 'pending' && q.status === 'in_review') : q.mine.status !== 'pending' || q.status !== 'in_review'; });
      clear(box);
      box.appendChild(h('div', { 'class': 'st-flt' }, [['pending', 'Waiting for us'], ['done', 'Handled'], ['all', 'All']].map(function (f) { return h('button', { type: 'button', 'class': 'sec' + (flt === f[0] ? ' on' : ''), onclick: function () { state.flt = f[0]; queueTab(box); } }, f[1]); })));
      if (!rows.length) { box.appendChild(h('div', { 'class': 'empty' }, flt === 'pending' ? 'Nothing is waiting for your department.' : 'No applications here.')); return; }
      box.appendChild(h('div', { 'class': 'tblwrap st-card', style: 'padding:0' }, h('table', { 'class': 'tbl' }, h('thead', null, h('tr', null, ['Employee', 'Document', 'Our decision', 'Overall', 'Applied'].map(function (x) { return h('th', null, x); }))),
        h('tbody', null, rows.map(function (q) { return h('tr', { 'class': 'clk', tabindex: '0', onclick: function () { openRequest(q.id, function () { queueTab(box); refreshCounts(); }); }, onkeydown: function (e) { if (e.key === 'Enter') openRequest(q.id, function () { queueTab(box); }); } },
          h('td', null, h('b', null, q.employee_name), h('small', { 'class': 'blk' }, q.emp_code || '')), h('td', null, q.title), h('td', null, h('span', { 'class': 'pill ' + AST[q.mine.status][1] }, AST[q.mine.status][0])), h('td', null, h('span', { 'class': 'tag ' + RST[q.status][1] }, RST[q.status][0])), h('td', null, dd(q.created_at))); })))));
    }).catch(fail);
  }
  function clearanceTab(box) {
    api('GET', '/clearance').then(function (d) {
      clear(box);
      if (!d.items.length) { box.appendChild(h('div', { 'class': 'empty' }, 'Your department does not sign off any clearance items. The administrator can assign some in Departments.')); return; }
      box.appendChild(h('p', { 'class': 'sub' }, 'Mark each item as cleared when the employee has returned or settled it.'));
      if (!d.employees.length) { box.appendChild(h('div', { 'class': 'empty' }, 'No employees have registered for exit yet.')); return; }
      box.appendChild(h('div', { 'class': 'tblwrap st-card', style: 'padding:0' }, h('table', { 'class': 'tbl st-clr' }, h('thead', null, h('tr', null, [h('th', null, 'Employee')].concat(d.items.map(function (i) { return h('th', { title: i.detail }, i.title); })))),
        h('tbody', null, d.employees.map(function (e) { return h('tr', null, [h('td', null, h('b', null, e.name), h('small', { 'class': 'blk' }, (e.code || '') + (e.last_working_day ? ' · last day ' + dd(e.last_working_day) : '')))].concat(d.items.map(function (i) {
          var sel = h('select', { 'aria-label': i.title + ' for ' + e.name, disabled: !can('approve') }, [['pending', 'Pending'], ['cleared', 'Cleared'], ['na', 'Not applicable']].map(function (o) { var op = h('option', { value: o[0] }, o[1]); if (e.status[i.key] === o[0]) op.selected = true; return op; }));
          sel.addEventListener('change', function () { api('PUT', '/clearance/' + e.id + '/' + i.key, { status: sel.value }).then(function () { toast('Saved'); }).catch(function (x) { fail(x); clearanceTab(box); }); });
          return h('td', null, sel); }))); })))));
    }).catch(fail);
  }
  function filesTab(box) {
    api('GET', '/space').then(function (f) { clear(box); box.appendChild(h('div', { 'class': 'st-card' }, h('div', { 'class': 'wf-sub', style: 'margin-top:0;border:0;padding:0' }, h('b', null, 'Shared files for ' + state.me.staff.dept.name), can('upload') ? uploader('/space', function () { filesTab(box); }) : null), h('p', { 'class': 'hint' }, 'Policies, checklists and templates. Everyone in the department can open them. PDF, PNG, JPG or Word, up to 5 MB.'), fileList(f, function () { filesTab(box); }, can('edit')))); }).catch(fail);
  }
  function teamTab(box) {
    api('GET', '/team').then(function (list) {
      clear(box);
      box.appendChild(h('div', { 'class': 'tblwrap st-card', style: 'padding:0' }, h('table', { 'class': 'tbl' }, h('thead', null, h('tr', null, ['Member', 'Role', 'Status', ''].map(function (x) { return h('th', null, x); }))), h('tbody', null, list.map(function (s) {
        var self = s.id === state.me.staff.id, acts = [];
        function act(a, extra) { api('POST', '/team/' + s.id + '/action', Object.assign({ action: a }, extra || {})).then(function () { toast('Saved'); teamTab(box); }).catch(fail); }
        if (!self) {
          if (s.status === 'pending') acts.push(h('button', { type: 'button', 'class': 'sm', onclick: function () { act('approve'); } }, 'Approve'));
          if (s.status === 'active') acts.push(h('button', { type: 'button', 'class': 'danger sm', onclick: function () { act('suspend'); } }, 'Suspend'));
          if (s.status === 'suspended') acts.push(h('button', { type: 'button', 'class': 'sm', onclick: function () { act('activate'); } }, 'Activate'));
          if (s.role !== 'head') { var sel = h('select', { 'aria-label': 'Role of ' + s.name, style: 'width:auto' }, [['approver', 'Approver'], ['member', 'Member'], ['viewer', 'Viewer']].map(function (o) { var op = h('option', { value: o[0] }, o[1]); if (s.role === o[0]) op.selected = true; return op; })); sel.addEventListener('change', function () { act('role', { role: sel.value }); }); acts.push(sel); }
        }
        return h('tr', null, h('td', null, h('b', null, s.name + (self ? ' (you)' : '')), h('small', { 'class': 'blk' }, s.email)), h('td', null, { head: 'Department head', approver: 'Approver', member: 'Member', viewer: 'Viewer' }[s.role]), h('td', null, h('span', { 'class': 'tag ' + ({ pending: 'new', active: 'done', suspended: 'bad', invited: 'in_progress' }[s.status] || '') }, s.status === 'pending' ? 'Waiting for approval' : s.status[0].toUpperCase() + s.status.slice(1))), h('td', { 'class': 'wf-acts' }, acts));
      })))));
      box.appendChild(h('p', { 'class': 'hint' }, 'New members are added by the administrator, or request an account from this department’s sign-up page.'));
    }).catch(fail);
  }
  var tilesBox;
  function refreshCounts() { api('GET', '/me').then(function (r) { state.me = r; paintTiles(); }).catch(function () {}); }
  function paintTiles() { if (!tilesBox) return; clear(tilesBox); var c = state.me.counts; [[c.pending, 'Waiting for ' + state.me.staff.dept.name], [c.approved, 'Approved by us'], [c.rejected, 'Returned by us'], [state.me.staff.role_label, 'Your role']].forEach(function (x) { tilesBox.appendChild(h('div', { 'class': 'st-tile' }, h('b', null, String(x[0])), h('span', null, x[1]))); }); }
  function offersTab(box) {
    var perms = { 'offers.manage': can('edit'), 'offers.view': true, 'offers.approve': false };
    box.appendChild(root_offers({ h: h, api: api, toast: toast, fail: fail, modal: modal, confirmBox: function (t, x, y) { return new Promise(function (res) { var m; m = modal(t, h('p', null, x), [h('button', { type: 'button', 'class': 'sec', onclick: function () { m.close(); res(false); } }, 'Cancel'), h('button', { type: 'button', onclick: function () { m.close(); res(true); } }, y || 'Yes')]); }); }, can: function (k) { return !!perms[k]; }, clear: clear, mode: 'staff' }));
  }
  function root_offers(c) { return window.I3OfferAdmin.view(c); }
  function noticesTab(box) {
    box.appendChild(h('p', { 'class': 'sub' }, 'Employees who are serving a notice period. Ask the administrator to move a last working day if the business needs it.'));
    var list = h('div', null); box.appendChild(list);
    api('GET', '/notices').then(function (rows) {
      if (!rows.length) { list.appendChild(h('p', { 'class': 'sub' }, 'No notice periods have been issued yet.')); return; }
      list.appendChild(h('div', { 'class': 'st-table' }, rows.map(function (r) {
        var a = r.access, lr = r.last_request, left = a.days_left == null ? '' : a.closed ? 'Left the company' : a.days_left + ' days left';
        var btn = h('button', { type: 'button', 'class': 'sec sm', onclick: function () { extend(r); } }, 'Request extension');
        if (!can('edit') || (lr && lr.status === 'pending')) btn.disabled = true;
        return h('div', { 'class': 'st-row' }, h('div', null, h('b', null, r.employee_name), h('small', null, [r.code, r.designation].filter(Boolean).join(' · '))), h('div', null, h('small', null, 'Last working day'), h('b', null, dd(a.last_working_day))),
          h('div', null, h('small', null, 'Notice'), h('b', null, (r.notice_days == null ? '' : r.notice_days + ' days') + (left ? ' · ' + left : ''))), h('div', null, a.closed ? h('span', { 'class': 'tag' }, 'Dashboard locked') : h('span', { 'class': 'tag done' }, 'Dashboard open'), lr && lr.status === 'pending' ? h('small', null, 'Extension to ' + dd(lr.new_date) + ' waiting') : lr && lr.status === 'rejected' ? h('small', null, 'Last request rejected') : null), btn);
      })));
    }).catch(function (e) { list.appendChild(h('p', { 'class': 'err' }, e.message)); });
    function extend(r) {
      var nd = h('input', { type: 'date', 'aria-label': 'New last working day' }), why = h('textarea', { rows: 3, maxlength: 300, placeholder: 'Why is the extension needed?', 'aria-label': 'Reason' });
      var m = modal('Request extension for ' + r.employee_name, h('div', null, h('p', { 'class': 'sub' }, 'Current last working day: ' + dd(r.access.last_working_day)), field('New last working day', nd), field('Reason', why)), [h('button', { 'class': 'sec', type: 'button', onclick: function () { m.close(); } }, 'Cancel'),
        h('button', { type: 'button', onclick: function () { api('POST', '/notices/' + r.id + '/extend', { new_date: nd.value, reason: why.value }).then(function () { m.close(); toast('Sent to the administrator'); box.innerHTML = ''; noticesTab(box); }).catch(fail); } }, 'Send request')]);
    }
  }
  function dashboard() {
    var s = state.me.staff, tabs = [['queue', 'Applications'], ['clearance', 'Clearance'], ['files', 'Files']]; if (can('team')) tabs.push(['team', 'Team']); if (/^human/.test(s.dept.slug || '')) { tabs.push(['notices', 'Notice periods']); tabs.push(['offers', 'Offer letters']); }
    if (!tabs.some(function (t) { return t[0] === state.tab; })) state.tab = 'queue';
    var content = h('div', null); tilesBox = h('div', { 'class': 'st-tiles' });
    function show() { clear(content); ({ queue: queueTab, clearance: clearanceTab, files: filesTab, team: teamTab, notices: noticesTab, offers: offersTab })[state.tab](content); }
    var tabBar = h('div', { 'class': 'st-tabs', role: 'tablist' }, tabs.map(function (t) { return h('button', { type: 'button', role: 'tab', 'class': state.tab === t[0] ? 'on' : '', 'aria-selected': String(state.tab === t[0]), onclick: function () { state.tab = t[0]; clear(tabBar); tabs.forEach(function (x) { tabBar.appendChild(h('button', { type: 'button', role: 'tab', 'class': state.tab === x[0] ? 'on' : '', onclick: function () { state.tab = x[0]; render(); } }, x[1])); }); show(); } }, t[1]); }));
    paintTiles(); show();
    var page = h('div', null,
      h('header', { 'class': 'st-top' }, h('div', null, h('div', { 'class': 'st-brand' }, h('i', null, 'I3'), h('span', null, s.dept.name, h('small', null, 'Department dashboard'))), h('div', { 'class': 'st-who' }, h('span', null, s.name + ' · ' + s.role_label), h('span', { 'class': 'bellhost' }), h('button', { type: 'button', onclick: function () { api('POST', '/logout', {}).then(function () { state.me = null; location.hash = '#/'; render(); }); } }, 'Sign out')))),
      h('main', { 'class': 'st-wrap' }, h('h1', null, 'Welcome, ' + s.name.split(' ')[0]), h('p', { 'class': 'sub' }, 'Review the document applications that reach ' + s.dept.name + ', approve or return them, and sign off clearance items.'), tilesBox, tabBar, content));
    var bh = page.querySelector('.bellhost');
    if (bh && window.I3Bell) I3Bell.mount(bh, { load: function () { return api('GET', '/notifications'); }, markRead: function () { return api('POST', '/notifications/read', {}); }, go: function (l) { if (l) location.hash = l; } });
    return page;
  }
  function render() {
    clear(app);
    var parts = location.hash.replace(/^#\/?/, '').split('/');
    if (parts[0] === 'join' && parts[1]) { app.appendChild(joinView(parts[1])); return; }
    if (parts[0] === 'signup' && parts[1]) { app.appendChild(signupView(parts[1])); return; }
    app.appendChild(state.me ? dashboard() : loginView());
  }
  function boot() { api('GET', '/me').then(function (r) { if (r.staff) { state.me = r; state.csrf = r.csrf; } else state.me = null; render(); }).catch(function () { state.me = null; render(); }); }
  window.addEventListener('hashchange', render);
  boot();
})();
