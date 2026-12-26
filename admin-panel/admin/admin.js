(function () {
  'use strict';
  var app = document.getElementById('app');
  var state = { user: null, csrf: '', newCount: 0 };
  // What the signed-in role may do. The server checks every request too; this only hides what would be refused.
  function can(p) { var ps = (state.user && state.user.perms) || []; return ps.indexOf('*') > -1 || ps.indexOf(p) > -1; }
  var NAVP = { inbox: 'requests.view', pages: 'pages.view', seo: 'seo.view', company: 'company.view', media: 'media.view', design: 'design.edit', exit: 'exit.view', idcards: 'idcards.view', offers: 'offers.view', itroles: 'exit.view', apps: 'apps.view', depts: 'depts.view', users: 'users.view', roles: 'roles.view', settings: 'settings.manage', activity: 'activity.view' };
  function allowed(route) { return !NAVP[route] || can(NAVP[route]) || (route === 'roles' && can('users.manage')); }
  function lock(el, why) {
    function dis() { el.querySelectorAll('input,textarea,select,button').forEach(function (b) { if (b.closest('.tabs') || b.closest('.plist') || b.hasAttribute('data-keep') || b.closest('.modal')) return; b.disabled = true; }); }
    dis(); new MutationObserver(dis).observe(el, { childList: true, subtree: true });
    var n = h('p', { 'class': 'muted', style: 'background:var(--blue-t,#eef3f8);padding:8px 12px;border-radius:8px' }, why || 'Your role can look at this but not change it.');
    el.insertBefore(n, el.children[2] || null); return el;
  }

  // ---------- helpers
  function h(tag, attrs) {
    var el = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v == null || v === false) return;
      if (k === 'class') el.className = v;
      else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v);
      else if (k === 'value') el.value = v;
      else if (v === true) el.setAttribute(k, '');
      else el.setAttribute(k, v);
    });
    for (var i = 2; i < arguments.length; i++) add(el, arguments[i]);
    return el;
  }
  function add(el, c) {
    if (c == null || c === false) return;
    if (Array.isArray(c)) c.forEach(function (x) { add(el, x); });
    else el.appendChild(c.nodeType ? c : document.createTextNode(String(c)));
  }
  function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); }
  function fmt(d) { return d ? new Date(d).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : 'Never'; }
  var STATUS = { 'new': 'New', in_progress: 'In progress', done: 'Done', spam: 'Spam' };

  function api(method, url, body) {
    var opt = { method: method, headers: {}, credentials: 'same-origin' };
    if (method !== 'GET') opt.headers['x-csrf-token'] = state.csrf;
    if (body instanceof FormData) opt.body = body;
    else if (body !== undefined) { opt.headers['content-type'] = 'application/json'; opt.body = JSON.stringify(body); }
    return fetch('/api/admin' + url, opt).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (r.status === 401 && state.user) { state.user = null; render(); }
        if (!r.ok) { var e = new Error(j.error || 'Something went wrong.'); e.status = r.status; e.data = j; throw e; }
        return j;
      });
    });
  }
  function toast(msg, bad) {
    var t = h('div', { 'class': 'toast' + (bad ? ' bad' : ''), role: 'status' }, msg);
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 3500);
  }
  function fail(e) { toast(e.message, true); }
  function modal(title, body, buttons, wide) {
    var ov = h('div', { 'class': 'ov', role: 'dialog', 'aria-modal': 'true' });
    var box = h('div', { 'class': 'box' + (wide ? ' wide' : '') }, h('h2', null, title), body, h('div', { 'class': 'btns' }, buttons || []));
    ov.appendChild(box);
    function close() { ov.remove(); document.removeEventListener('keydown', esc); }
    function esc(e) { if (e.key === 'Escape') close(); }
    ov.addEventListener('mousedown', function (e) { if (e.target === ov) close(); });
    document.addEventListener('keydown', esc);
    document.body.appendChild(ov);
    var f = box.querySelector('input, textarea, select, button');
    if (f) f.focus();
    return { close: close, box: box };
  }
  function confirmBox(title, text, yes) {
    return new Promise(function (resolve) {
      var m;
      var ok = h('button', { 'class': 'danger', onclick: function () { m.close(); resolve(true); } }, yes || 'Yes, delete');
      var no = h('button', { 'class': 'sec', onclick: function () { m.close(); resolve(false); } }, 'Cancel');
      m = modal(title, h('p', null, text), [no, ok]);
    });
  }

  // ---------- login
  function loginView() {
    var err = h('p', { 'class': 'err', role: 'alert' });
    var email = h('input', { type: 'email', autocomplete: 'username', required: true });
    var pw = h('input', { type: 'password', autocomplete: 'current-password', required: true });
    var btn = h('button', { type: 'submit' }, 'Sign in');
    var form = h('form', { 'class': 'login', novalidate: true, onsubmit: function (e) {
      e.preventDefault(); err.textContent = ''; btn.disabled = true;
      api('POST', '/login', { email: email.value, password: pw.value }).then(function (r) {
        state.user = r.user; state.csrf = r.csrf; location.hash = '#/'; render();
      }).catch(function (x) { err.textContent = x.message; }).then(function () { btn.disabled = false; });
    } },
    h('h1', null, 'Admin sign in'), h('p', null, 'I3 Mitrakosh Infotech website'),
    h('label', { 'class': 'f' }, 'Email', email), h('label', { 'class': 'f' }, 'Password', pw), err, btn);
    return h('div', { 'class': 'login-wrap' }, h('div', { 'class': 'login-art' }, h('div', { 'class': 'lg' }, h('i', null, 'I3'), 'I3 Mitrakosh'), h('div', null, h('h2', null, 'Manage your website in one place'), h('p', null, 'Edit pages, answer requests and keep your company details up to date.')), h('p', { style: 'font-size:13px' }, 'Authorised staff only.')), form);
  }

  // ---------- shell
  var ICO = { apps: 'M5 4h14v16H5zM9 9h6M9 13h6M9 17h3', depts: 'M3 21V9l9-6 9 6v12M9 21v-7h6v7M3 21h18', exit: 'M4 4h10l6 6v10H4zM14 4v6h6M8 15l2.5 2.5L16 12', idcards: 'M3 6h18v12H3zM7 10h4v4H7zM14 10h4M14 14h3', itroles: 'M4 5h16v14H4zM8 9h8M8 13h5M16 15l2 2', offers: 'M5 3h10l4 4v14H5zM14 3v5h5M8 12h8M8 16h5', '': 'M3 12l9-8 9 8M5 10v10h5v-6h4v6h5V10', inbox: 'M4 4h16v12h-5l-1 3h-4l-1-3H4zM4 13h5', seo: 'M4 19l5-6 4 3 7-9M15 7h5v5', roles: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM9 12l2 2 4-4', pages: 'M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7', company: 'M4 21V5l8-2v18M12 9h8v12M7 9h2M7 13h2M7 17h2', media: 'M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6M8 9.5h.01', design: 'M12 3a9 9 0 100 18c1.5 0 2-1 2-2s-1-1.5-1-2.5 1-1.5 2-1.5h2a4 4 0 004-4c0-4.5-4-8-9-8z', users: 'M9 11a4 4 0 100-8 4 4 0 000 8zM2 21c0-4 3-6 7-6s7 2 7 6M17 4a4 4 0 010 7M22 21c0-3-2-5-4-5.5', settings: 'M12 15a3 3 0 100-6 3 3 0 000 6zM19 12l2-1-2-4-2 1-2-1V5h-4v2l-2 1-2-1-2 4 2 1v2l-2 1 2 4 2-1 2 1v2h4v-2l2-1 2 1 2-4-2-1z', activity: 'M3 12h4l3-8 4 16 3-8h4' };
  function icon(d, size) { var w = document.createElement('span'); w.style.display = 'inline-flex'; w.innerHTML = '<svg width="' + (size || 18) + '" height="' + (size || 18) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>'; return w.firstChild; }
  var NAV = [['', 'Dashboard'], ['inbox', 'Requests'], ['#', 'Website'], ['pages', 'Pages'], ['seo', 'SEO check'], ['company', 'Company details'], ['media', 'Images'], ['design', 'Design', 1], ['#', 'People', 1], ['exit', 'Exit documents', 1], ['idcards', 'ID cards', 1], ['offers', 'Offer letters', 1], ['itroles', 'IT roles', 1], ['apps', 'Applications', 1], ['depts', 'Departments', 1], ['users', 'Users', 1], ['roles', 'Roles and access', 1], ['#', 'System', 1], ['settings', 'Settings', 1], ['activity', 'Activity', 1]];
  function shell(route, content) {
    var nav = h('nav', { 'aria-label': 'Admin' });
    NAV.forEach(function (n) {
      if (n[0] === '#') { nav.appendChild(h('div', { 'class': 'navh' }, n[1])); return; }
      if (!allowed(n[0])) return;
      var a = h('a', { href: '#/' + n[0], 'class': route === n[0] ? 'on' : '' }, icon(ICO[n[0]]), h('span', null, n[1]));
      if (n[0] === 'inbox' && state.newCount) a.appendChild(h('span', { 'class': 'badge' }, state.newCount));
      if (n[0] === 'apps' && state.wfAwait) a.appendChild(h('span', { 'class': 'badge' }, state.wfAwait));
      if (n[0] === 'exit' && state.exitAttn) a.appendChild(h('span', { 'class': 'badge' }, state.exitAttn));
      nav.appendChild(a);
    });
    Array.prototype.slice.call(nav.children).forEach(function (el, i, all) { if (el.className === 'navh' && (!all[i + 1] || all[i + 1].className === 'navh')) nav.removeChild(el); });
    var shellEl = h('div', { 'class': 'shell' },
      h('aside', { 'class': 'side' }, h('div', { 'class': 'brand' }, h('i', null, 'I3'), h('span', null, 'I3 Mitrakosh', h('small', null, 'Website admin'))), nav,
        h('div', { 'class': 'who' }, h('b', null, state.user.name), state.user.role_label || state.user.role,
          h('div', null, h('a', { href: '/', target: '_blank', rel: 'noopener', 'class': 'sidelinks' }, 'View website'),
            h('a', { href: '#/password', 'class': 'sidelinks' }, 'Change password')),
          h('button', { onclick: function () { api('POST', '/logout', {}).then(function () { state.user = null; render(); }); } }, 'Sign out'))),
      h('main', null, content));
    var oldBell = document.querySelector('.bell-fixed'); if (oldBell) oldBell.remove();
    if (window.I3Bell && (can('apps.view') || can('exit.view') || can('depts.view'))) { var bf = h('div', { 'class': 'bell-fixed' }); document.body.appendChild(bf); I3Bell.mount(bf, { load: function () { return api('GET', '/wf/notifications'); }, markRead: function () { return api('POST', '/wf/notifications/read', {}); }, go: function (l) { if (l) location.hash = l; } }); }
    return shellEl;
  }

  // ---------- dashboard
  function dashboard() {
    var box = h('div', null, h('h1', null, (function () { var hr = new Date().getHours(); return (hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening') + ', ' + String(state.user.name).split(' ')[0]; })()), h('p', { 'class': 'sub' }, 'What is happening on your website.'));
    api('GET', '/wf/summary').then(function (s) {
      state.wfAwait = s.awaiting;
      var c = h('div', { 'class': 'card' }, h('h2', null, 'Applications and departments', h('a', { href: '#/apps', 'class': 'seeall' }, 'Open')),
        h('div', { 'class': 'minis' }, [[s.awaiting, 'Waiting for your approval', '#/apps'], [s.in_review, 'With departments', '#/apps'], [s.released, 'Released', '#/apps'], [s.staff_active, 'Department members', '#/depts'], [s.staff_pending, 'Sign-ups to approve', '#/depts']].map(function (x) { return h('a', { 'class': 'mini', href: x[2] }, h('b', null, String(x[0])), h('span', null, x[1])); })));
      box.insertBefore(c, box.children[3] || null);
    }).catch(function () {});
    api('GET', '/wf/analytics').then(function (a) {
      var tot = a.status.reduce(function (t, x) { return t + x.n; }, 0); if (!tot) return; var relN = a.status.filter(function (x) { return x.status === 'released'; }).reduce(function (t, x) { return t + x.n; }, 0);
      var C = { awaiting_admin: ['With you', 'var(--c-acc,#c4601f)'], in_review: ['With departments', 'var(--c-pri,#1f5a8a)'], released: ['Released', 'var(--c-sec,#1b7f70)'], rejected: ['Returned', '#c0392b'], cancelled: ['Cancelled', '#9aa7b5'] };
      var bar = h('div', { 'class': 'ins-bar', role: 'img', 'aria-label': 'Applications by status' }, a.status.map(function (x) { var c = C[x.status] || ['', '#999']; return h('span', { title: c[0] + ': ' + x.n, style: 'width:' + (x.n / tot * 100) + '%;background:' + c[1] }); }));
      var key = h('div', { 'class': 'ins-key' }, a.status.map(function (x) { var c = C[x.status] || ['', '#999']; return h('span', null, h('i', { style: 'background:' + c[1] }), c[0] + ' ' + x.n); }));
      var mx = Math.max.apply(null, a.days.map(function (d) { return Math.max(d.created, d.released); }).concat([1]));
      var trend = h('div', { 'class': 'ins-trend', role: 'img', 'aria-label': 'Applications created and released, last 30 days' }, a.days.map(function (d) { return h('div', { title: d.day + ': ' + d.created + ' applied, ' + d.released + ' released' }, h('i', { style: 'height:' + (d.created / mx * 100) + '%' }), h('b', { style: 'height:' + (d.released / mx * 100) + '%' })); }));
      var dm = Math.max.apply(null, a.departments.map(function (d) { return d.waiting + d.approved + d.returned; }).concat([1]));
      var dt = h('table', { 'class': 'tbl ins-dept' }, h('thead', null, h('tr', null, ['Department', 'Workload', 'Waiting', 'Avg days to decide'].map(function (t) { return h('th', null, t); }))), h('tbody', null, a.departments.map(function (d) { var t = d.waiting + d.approved + d.returned; return h('tr', null, h('td', null, h('b', null, d.name)), h('td', null, h('div', { 'class': 'ins-mini', title: d.approved + ' approved, ' + d.returned + ' returned, ' + d.waiting + ' waiting' }, h('span', { style: 'width:' + (d.approved / dm * 100) + '%;background:var(--c-sec,#1b7f70)' }), h('span', { style: 'width:' + (d.returned / dm * 100) + '%;background:#c0392b' }), h('span', { style: 'width:' + (d.waiting / dm * 100) + '%;background:var(--c-acc,#c4601f)' }))), h('td', null, String(d.waiting)), h('td', null, t ? String(d.avg_days) : '')); })));
      var card = h('div', { 'class': 'card' }, h('h2', null, 'Application insights', h('a', { href: '#/apps', 'class': 'seeall' }, 'Open')),
        h('div', { 'class': 'ins-top' }, h('div', null, h('b', { 'class': 'ins-big' }, String(tot)), h('span', null, 'applications in total')), h('div', null, h('b', { 'class': 'ins-big' }, relN ? (a.avg_days ? String(a.avg_days) : 'Under 1') : ''), h('span', null, relN ? 'average days to release' : 'No releases yet'))), bar, key,
        h('h3', null, 'Last 30 days'), trend, h('p', { 'class': 'hint' }, 'Tall bar: applied. Short bar inside: released.'), h('h3', null, 'By department'), dt,
        a.top.length ? h('div', null, h('h3', null, 'Most requested'), h('ol', { 'class': 'ins-top5' }, a.top.map(function (t) { return h('li', null, t.title, h('b', null, String(t.n))); }))) : null);
      box.insertBefore(card, box.children[4] || null);
    }).catch(function () {});
    api('GET', '/stats').then(function (s) {
      state.newCount = s.newCount;
      var max = Math.max.apply(null, s.days.map(function (d) { return d.n; }).concat([1]));
      box.appendChild(h('div', { 'class': 'grid4' },
        stat(s.newCount, 'New requests', '#/inbox'), stat(s.total, 'All requests', '#/inbox'), stat(s.texts, 'Edited texts', '#/pages'), stat(s.sections, 'Added sections', '#/pages'), stat(s.media, 'Images', '#/media')));
      box.appendChild(h('div', { 'class': 'card' }, h('h2', null, 'Requests, last 14 days'),
        h('div', { 'class': 'spark', role: 'img', 'aria-label': 'Requests per day for the last 14 days' }, s.days.map(function (d) { return h('span', { title: d.day + ': ' + d.n, style: 'height:' + Math.round((d.n / max) * 100) + '%' }); }))));
      var c = h('div', { 'class': 'card' }, h('h2', null, 'Latest requests'));
      if (!s.recent.length) c.appendChild(h('div', { 'class': 'empty' }, 'No requests yet. They appear here when someone uses a form on your website.'));
      else c.appendChild(h('table', null, h('thead', null, h('tr', null, ['Date', 'From', 'Type', 'Status'].map(function (t) { return h('th', null, t); }))),
        h('tbody', null, s.recent.map(function (r) { return h('tr', { 'class': 'click', onclick: function () { location.hash = '#/inbox'; } }, h('td', null, fmt(r.created_at)), h('td', null, r.name || r.email || 'Unknown'), h('td', null, r.kind), h('td', null, h('span', { 'class': 'tag ' + r.status }, STATUS[r.status]))); }))));
      box.appendChild(c);
      refreshNav();
      if (can('exit.view')) {
        var slot = h('div'); box.insertBefore(slot, box.children[3] || null);
        api('GET', '/exit/employees').then(function (rows) { slot.appendChild(exitWidget(rows)); refreshNav(); }).catch(function () {});
        var act = h('div', { 'class': 'card' }, h('h2', null, 'Recent activity', h('a', { href: '#/activity', 'class': 'seeall' }, 'See all')));
        box.appendChild(act);
        (can('activity.view') ? api('GET', '/activity') : Promise.reject()).then(function (rows) { act.appendChild(h('div', { 'class': 'feed' }, rows.slice(0, 6).map(feedRow))); }).catch(function () {});
      }
    }).catch(fail);
    return box;
  }
  function exitWidget(rows) {
    var sub = rows.filter(function (r) { return r.status === 'submitted'; }), waiting = rows.filter(function (r) { return r.invite && r.status !== 'submitted' && !r.invite.expired; }), exp = rows.filter(function (r) { return r.invite && r.status !== 'submitted' && r.invite.expired; });
    var susp = rows.filter(function (r) { return r.account_status === 'suspended'; }), ready = rows.reduce(function (a, r) { return a + (r.file_ready || 0); }, 0), open = rows.reduce(function (a, r) { return a + (r.clearance_total - r.clearance_done); }, 0);
    var att = [];
    rows.forEach(function (r) {
      if (r.last_working_day && r.clearance_done < r.clearance_total) { var dd = dayDiff(r.last_working_day); if (dd <= 14) att.push([dd, r.id, r.name, dd < 0 ? 'Last day passed ' + plural(-dd, 'day') + ' ago' : dd === 0 ? 'Leaves today' : 'Leaves in ' + plural(dd, 'day'), (r.clearance_total - r.clearance_done) + ' clearance items open', dd < 0 ? 'bad' : dd <= 3 ? 'warn' : '']); }
      if (r.file_ready) att.push([30, r.id, r.name, r.file_ready + ' document' + (r.file_ready === 1 ? '' : 's') + ' ready, not collected', 'Waiting for the employee to collect', 'ok']);
    });
    exp.forEach(function (r) { att.push([20, r.id, r.name, 'Registration link expired', 'Create a new link to let them register', 'warn']); });
    att.sort(function (a, b) { return a[0] - b[0]; }); state.exitAttn = att.length; api('GET', '/wf/summary').then(function (s) { state.wfAwait = s.awaiting; }).catch(function () {});
    var tile = function (n, l, href) { return h('a', { 'class': 'mini', href: href }, h('b', null, String(n)), h('span', null, l)); };
    var card = h('div', { 'class': 'card' }, h('h2', null, 'Exit and clearance', h('a', { href: '#/exit', 'class': 'seeall' }, 'Open')),
      h('div', { 'class': 'minis' }, tile(rows.length, 'Employees', '#/exit'), tile(waiting.length, 'Waiting to register', '#/exit/registrations'), tile(sub.length, 'Registered', '#/exit/registrations'), tile(open, 'Clearance items open', '#/exit'), tile(ready, 'Documents to collect', '#/exit'), tile(susp.length, 'Suspended accounts', '#/exit/registrations')));
    if (!rows.length) card.appendChild(h('p', { 'class': 'hint' }, 'No employees yet. Add one to start an exit file and send a registration link.'));
    else if (!att.length) card.appendChild(h('p', { 'class': 'hint' }, 'Nothing needs attention right now.'));
    else card.appendChild(h('div', { 'class': 'attn' }, att.slice(0, 6).map(function (a) { return h('a', { 'class': 'attn-r ' + a[5], href: '#/exit/' + a[1] + '/overview' }, h('span', { 'class': 'ad' }), h('span', { 'class': 'at' }, h('b', null, a[2]), h('small', null, a[3] + ' · ' + a[4])), h('span', { 'class': 'ag' }, 'Open')); })));
    return card;
  }
  var FEED = [[/^login/, 'in', 'Signed in'], [/^logout/, 'out', 'Signed out'], [/removed|deleted|revoked|suspend/, 'bad', null], [/added|created|self-registered|activate|attached/, 'ok', null]];
  function feedRow(r) {
    var kind = 'info'; FEED.forEach(function (f) { if (kind === 'info' && f[0].test(r.action)) kind = f[1]; });
    var text = r.action.charAt(0).toUpperCase() + r.action.slice(1) + (r.detail ? ': ' + r.detail : '');
    return h('div', { 'class': 'feed-r' }, h('span', { 'class': 'fd ' + kind }), h('div', null, h('b', null, text), h('small', null, (r.user_email || 'System') + ' · ' + fmt(r.created_at))));
  }
  var SI = { 'New requests': 'inbox', 'All requests': 'inbox', 'Edited texts': 'pages', 'Added sections': 'design', 'Images': 'media' };
  function stat(n, label, href) { var i = icon(ICO[SI[label]] || ICO.pages, 22); i.style.stroke = '#14407a'; return h('a', { 'class': 'stat', href: href }, h('span', { 'class': 'ico' }, i), h('b', null, n), h('span', null, label)); }
  function refreshNav() { var ex = document.querySelector('.side nav a[href="#/exit"]'); if (ex) { var o = ex.querySelector('.badge'); if (o) o.remove(); if (state.exitAttn) ex.appendChild(h('span', { 'class': 'badge' }, state.exitAttn)); }
    var b = document.querySelector('.side nav a[href="#/inbox"]'); if (!b) return; var old = b.querySelector('.badge'); if (old) old.remove(); if (state.newCount) b.appendChild(h('span', { 'class': 'badge' }, state.newCount)); }

  // ---------- inbox
  function inbox() {
    var q = { status: '', q: '', page: 1 };
    var list = h('div', { 'class': 'card' });
    var chips = h('div', { 'class': 'chips' });
    var search = h('input', { type: 'search', placeholder: 'Search name, email or text', 'aria-label': 'Search requests' });
    var t;
    search.addEventListener('input', function () { clearTimeout(t); t = setTimeout(function () { q.q = search.value; q.page = 1; load(); }, 300); });
    function drawChips() {
      clear(chips);
      [['', 'All'], ['new', 'New'], ['in_progress', 'In progress'], ['done', 'Done'], ['spam', 'Spam']].forEach(function (c) {
        chips.appendChild(h('button', { 'class': q.status === c[0] ? 'on' : '', onclick: function () { q.status = c[0]; q.page = 1; drawChips(); load(); } }, c[1]));
      });
    }
    function load() {
      api('GET', '/submissions?status=' + q.status + '&q=' + encodeURIComponent(q.q) + '&page=' + q.page).then(function (r) {
        clear(list);
        if (!r.rows.length) { list.appendChild(h('div', { 'class': 'empty' }, 'No requests found.')); return; }
        list.appendChild(h('table', null, h('thead', null, h('tr', null, ['Date', 'From', 'Email', 'Type', 'Status'].map(function (x) { return h('th', null, x); }))),
          h('tbody', null, r.rows.map(function (s) { return h('tr', { 'class': 'click', tabindex: '0', onclick: function () { openRequest(s, load); }, onkeydown: function (e) { if (e.key === 'Enter') openRequest(s, load); } },
            h('td', null, fmt(s.created_at)), h('td', null, s.name || 'Unknown'), h('td', null, s.email), h('td', null, s.kind), h('td', null, h('span', { 'class': 'tag ' + s.status }, STATUS[s.status]))); }))));
        if (r.pages > 1) list.appendChild(h('div', { 'class': 'bar', style: 'margin:14px 0 0' },
          h('button', { 'class': 'sec sm', disabled: q.page <= 1, onclick: function () { q.page--; load(); } }, 'Previous'), 'Page ' + r.page + ' of ' + r.pages,
          h('button', { 'class': 'sec sm', disabled: q.page >= r.pages, onclick: function () { q.page++; load(); } }, 'Next')));
      }).catch(fail);
      api('GET', '/stats').then(function (s) { state.newCount = s.newCount; refreshNav(); }).catch(function () {});
    }
    drawChips(); load();
    return h('div', null, h('h1', null, 'Requests'), h('p', { 'class': 'sub' }, 'Quote requests and messages from your website forms.'),
      h('div', { 'class': 'bar' }, chips, search, can('requests.export') ? h('a', { 'class': 'btn sec', href: '/api/admin/submissions.csv', style: 'margin-left:auto' }, 'Download CSV') : null), list);
  }
  function openRequest(s, reload) {
    var status = h('select', { 'aria-label': 'Status' }, Object.keys(STATUS).map(function (k) { return h('option', { value: k, selected: k === s.status }, STATUS[k]); }));
    var notes = h('textarea', { 'aria-label': 'Private notes', placeholder: 'Private notes, visible only in the admin' }, s.notes);
    var dl = h('dl', { 'class': 'detail' }, h('dt', null, 'Received'), h('dd', null, fmt(s.created_at)), h('dt', null, 'Type'), h('dd', null, s.kind + (s.subject ? ' (' + s.subject + ')' : '')));
    Object.keys(s.fields).forEach(function (k) { dl.appendChild(h('dt', null, k)); dl.appendChild(h('dd', null, s.fields[k])); });
    var m;
    var save = !can('requests.manage') ? null : h('button', { onclick: function () { api('PATCH', '/submissions/' + s.id, { status: status.value, notes: notes.value }).then(function () { toast('Saved'); m.close(); reload(); }).catch(fail); } }, 'Save');
    var del = !can('requests.delete') ? null : h('button', { 'class': 'danger', onclick: function () { confirmBox('Delete this request?', 'It will be removed for good.').then(function (y) { if (y) api('DELETE', '/submissions/' + s.id).then(function () { toast('Deleted'); m.close(); reload(); }).catch(fail); }); } }, 'Delete');
    var reply = s.email ? h('a', { 'class': 'btn sec', href: 'mailto:' + s.email + '?subject=' + encodeURIComponent('Re: ' + (s.subject || 'your request')) }, 'Reply by email') : null;
    m = modal(s.name || 'Request', h('div', null, dl, h('label', { 'class': 'f', style: 'margin-top:16px' }, 'Status', status), h('label', { 'class': 'f' }, 'Notes', notes)), [del, reply, save], true);
  }


  // ---------- seo check
  function seo() {
    var wrap = h('div', null, h('h1', null, 'SEO check'), h('p', { 'class': 'sub' }, 'What search engines read on each page, with a plain fix for each problem. Fix the red items first.'));
    var body = h('div'); wrap.appendChild(body);
    api('GET', '/seo').then(function (d) {
      body.appendChild(h('div', { 'class': 'card' }, h('h2', null, d.passed + ' of ' + d.total + ' pages pass'),
        h('p', { 'class': 'muted' }, 'Your sitemap is at ', h('a', { href: d.sitemap, target: '_blank', rel: 'noopener' }, d.sitemap), ' and your robots file at ', h('a', { href: d.robots, target: '_blank', rel: 'noopener' }, d.robots), '. Submit the sitemap in Google Search Console and Bing Webmaster Tools once the site is live.')));
      d.pages.forEach(function (p) {
        var c = h('div', { 'class': 'card' }, h('div', { 'class': 'bar' }, h('h2', { style: 'margin:0' }, p.file === 'index.html' ? 'Home' : p.file), h('span', { style: 'margin-left:10px;padding:2px 10px;border-radius:999px;font-size:13px;font-weight:600;background:' + (p.ok ? '#dff3e4;color:#1b6b34' : '#fde3e1;color:#b3261e') }, p.ok ? 'Good' : 'Needs a fix'), h('a', { 'class': 'btn sec sm', href: '#/pages/' + p.file, style: 'margin-left:auto' }, 'Edit')),
          h('p', { 'class': 'muted' }, p.title || '(no title)'));
        if (!p.issues.length) c.appendChild(h('p', null, 'Nothing to fix.'));
        p.issues.forEach(function (i) { c.appendChild(h('p', { style: 'margin:4px 0;color:' + (i.level === 'fix' ? '#b3261e' : 'inherit') }, (i.level === 'fix' ? 'Fix: ' : 'Tip: ') + i.text)); });
        body.appendChild(c);
      });
    }).catch(fail);
    return wrap;
  }

  // ---------- pages
  function pages(file, tab) {
    var wrap = h('div', null, h('h1', null, 'Pages'), h('p', { 'class': 'sub' }, 'Edit any text, search engine details and sections of a page.'));
    var left = h('div', { 'class': 'plist card', style: 'padding:10px;align-self:start' });
    var right = h('div');
    wrap.appendChild(h('div', { 'class': 'split' }, left, right));
    api('GET', '/pages').then(function (list) {
      list.forEach(function (p) { left.appendChild(h('a', { href: '#/pages/' + p.file, 'class': p.file === file ? 'on' : '' }, p.custom ? p.title + (p.published ? '' : ' (draft)') : p.file === 'index.html' ? 'Home' : p.file === '404.html' ? 'Not found page' : p.file.replace('.html', '').replace(/-/g, ' ').replace(/^./, function (c) { return c.toUpperCase(); }))); });
      left.appendChild(h('button', { 'class': 'sm', style: 'margin-top:10px;width:100%', onclick: function () { pageForm(null); } }, 'New page'));
    }).catch(fail);
    if (!file) { right.appendChild(h('div', { 'class': 'card empty' }, 'Choose a page on the left.')); return wrap; }
    api('GET', '/pages/' + file).then(function (d) { drawPage(right, file, d, tab || 'text'); }).catch(fail);
    return wrap;
  }
  function drawPage(right, file, d, tab) {
    clear(right);
    var tabs = h('div', { 'class': 'tabs', role: 'tablist' });
    (d.custom ? [['details', 'Page details'], ['sections', 'Sections']] : [['text', 'Text'], ['seo', 'Search engine'], ['sections', 'Sections']]).forEach(function (t) {
      tabs.appendChild(h('button', { role: 'tab', 'class': tab === t[0] ? 'on' : '', onclick: function () { drawPage(right, file, d, t[0]); } }, t[1]));
    });
    right.appendChild(h('div', { 'class': 'bar' }, h('h2', { style: 'margin:0' }, file), h('a', { 'class': 'btn sec sm', href: '/' + (file === 'index.html' ? '' : file), target: '_blank', rel: 'noopener', style: 'margin-left:auto' }, 'View page')));
    right.appendChild(tabs);
    var reload = function (t) { api('GET', '/pages/' + file).then(function (n) { drawPage(right, file, n, t || tab); }).catch(fail); };
    if (d.custom && tab !== 'sections') tab = 'details';
    if (tab === 'details') detailsTab(right, file, d);
    if (tab === 'text') textTab(right, file, d, reload);
    if (tab === 'seo') seoTab(right, file, d);
    if (tab === 'sections') sectionsTab(right, file, d, reload);
  }
  function textTab(right, file, d, reload) {
    var filter = h('input', { type: 'search', placeholder: 'Find text on this page', 'aria-label': 'Find text' });
    var only = h('label', { 'class': 'muted', style: 'display:flex;gap:6px;align-items:center' }, h('input', { type: 'checkbox', style: 'width:auto' }), 'Edited only');
    var holder = h('div');
    function draw() {
      clear(holder);
      var term = filter.value.toLowerCase(), eo = only.querySelector('input').checked, n = 0;
      d.texts.forEach(function (t) {
        if (term && (t.text + ' ' + (t.replacement || '')).toLowerCase().indexOf(term) < 0) return;
        if (eo && t.replacement == null) return;
        if (++n > 120) return;
        holder.appendChild(textRow(file, t, reload));
      });
      if (!n) holder.appendChild(h('div', { 'class': 'empty' }, 'No text matches.'));
      else if (n > 120) holder.appendChild(h('p', { 'class': 'muted' }, 'Showing the first 120. Use the search box to find the rest.'));
    }
    filter.addEventListener('input', draw); only.querySelector('input').addEventListener('change', draw);
    right.appendChild(h('div', { 'class': 'bar' }, filter, only));
    right.appendChild(h('p', { 'class': 'muted mb' }, 'Change the words, then press Save. Plain text only. The page updates straight away.'));
    right.appendChild(holder); draw();
  }
  function textRow(file, t, reload) {
    var ta = h('textarea', { 'aria-label': 'New text', rows: t.text.length > 90 ? 3 : 1 }, t.replacement != null ? t.replacement : t.text);
    var all = h('input', { type: 'checkbox', style: 'width:auto', checked: t.scope === 'all' });
    var row = h('div', { 'class': 'textrow' + (t.replacement != null ? ' edited' : '') },
      h('div', { 'class': 'orig' }, h('i', null, t.tag), t.replacement != null ? 'Original: ' + t.text : (t.count > 1 ? 'Appears ' + t.count + ' times' : '')), ta,
      h('div', { 'class': 'act' },
        h('button', { 'class': 'sm', onclick: function () { api('PUT', '/pages/' + file + '/text', { original: t.text, replacement: ta.value, all: all.checked }).then(function () { toast('Saved'); reload(); }).catch(fail); } }, 'Save'),
        t.replacement != null ? h('button', { 'class': 'sec sm', onclick: function () { api('PUT', '/pages/' + file + '/text', { original: t.text, revert: true }).then(function () { toast('Back to the original'); reload(); }).catch(fail); } }, 'Revert') : null,
        h('label', { 'class': 'chk' }, all, 'Use on every page')));
    return row;
  }
  function seoTab(right, file, d) {
    var title = h('input', { value: d.meta.title, placeholder: d.defaults.title, maxlength: 200 });
    var desc = h('textarea', { placeholder: d.defaults.description, maxlength: 400 }, d.meta.description);
    right.appendChild(h('div', { 'class': 'card' }, h('p', { 'class': 'muted mb' }, 'What Google shows for this page. Leave a box empty to keep the original.'),
      h('label', { 'class': 'f' }, 'Page title', h('small', null, 'About 50 to 60 characters works well.'), title),
      h('label', { 'class': 'f' }, 'Description', h('small', null, 'About 150 characters works well.'), desc),
      h('button', { onclick: function () { api('PUT', '/pages/' + file + '/meta', { title: title.value, description: desc.value }).then(function () { toast('Saved'); }).catch(fail); } }, 'Save')));
  }
  function sectionsTab(right, file, d, reload) {
    var c = h('div', { 'class': 'card' }, h('div', { 'class': 'bar', style: 'margin-bottom:6px' }, h('h2', { style: 'margin:0' }, 'Order, show and hide'), d.order && d.order.length ? h('button', { 'class': 'sec sm', style: 'margin-left:auto', onclick: function () { api('DELETE', '/pages/' + file + '/order').then(function () { toast('Original order restored'); reload('sections'); }).catch(fail); } }, 'Restore original order') : null), h('p', { 'class': 'muted mb' }, 'Move sections up or down to change the layout. A hidden section disappears from the live page. Nothing is deleted.'));
    d.sections.forEach(function (s, idx) {
      var cb = h('input', { type: 'checkbox', checked: !s.hidden, 'aria-label': 'Show ' + s.heading });
      cb.addEventListener('change', function () { api('PUT', '/pages/' + file + '/hidden', { heading: s.heading, hidden: !cb.checked }).then(function () { toast(cb.checked ? 'Section shown' : 'Section hidden'); row.className = 'sec-row' + (cb.checked ? '' : ' off'); }).catch(function (e) { cb.checked = !cb.checked; fail(e); }); });
      function move(by) {
        var list = d.sections.map(function (x) { return x.heading; }), j = idx + by;
        if (j < 0 || j >= list.length) return;
        var t = list[idx]; list[idx] = list[j]; list[j] = t;
        api('PUT', '/pages/' + file + '/order', { headings: list }).then(function () { reload('sections'); }).catch(fail);
      }
      var row = h('div', { 'class': 'sec-row' + (s.hidden ? ' off' : '') }, h('span', { style: 'flex:1' }, s.heading),
        h('span', { 'class': 'mv' }, h('button', { 'class': 'sec sm', disabled: idx === 0, 'aria-label': 'Move up: ' + s.heading, onclick: function () { move(-1); } }, '\u2191'), h('button', { 'class': 'sec sm', disabled: idx === d.sections.length - 1, 'aria-label': 'Move down: ' + s.heading, onclick: function () { move(1); } }, '\u2193')),
        h('span', { 'class': 'switch' }, cb, h('i')));
      c.appendChild(row);
    });
    if (d.sections.length) right.appendChild(c);
    var cs = h('div', { 'class': 'card' }, h('div', { 'class': 'bar' }, h('h2', { style: 'margin:0' }, 'Sections you added'), h('button', { style: 'margin-left:auto', onclick: function () { sectionForm(file, d, null, reload); } }, 'Add a section')));
    if (!d.customs.length) cs.appendChild(h('p', { 'class': 'muted' }, 'Add clients, testimonials, job openings, news or any other block of content. They use the same look as the rest of your site.'));
    d.customs.forEach(function (s) {
      cs.appendChild(h('div', { 'class': 'sec-row' }, h('span', null, s.heading, h('span', { 'class': 'muted' }, '  ' + s.kind + (s.visible ? '' : ' (hidden)'))),
        h('span', null, h('button', { 'class': 'sec sm', onclick: function () { sectionForm(file, d, s, reload); } }, 'Edit'), ' ',
          h('button', { 'class': 'danger sm', onclick: function () { confirmBox('Delete this section?', s.heading).then(function (y) { if (y) api('DELETE', '/sections/' + s.id).then(function () { toast('Deleted'); reload('sections'); }).catch(fail); }); } }, 'Delete'))));
    });
    right.appendChild(cs);
  }
  function sectionForm(file, d, s, reload) {
    var kind = h('select', null, [['cards', 'Cards (clients, team, news)'], ['rows', 'List with a title and text'], ['faq', 'Questions and answers'], ['text', 'Paragraphs of text']].map(function (k) { return h('option', { value: k[0], selected: s && s.kind === k[0] }, k[1]); }));
    var heading = h('input', { value: s ? s.heading : '', maxlength: 200 });
    var intro = h('input', { value: s ? s.intro : '', maxlength: 600 });
    var after = h('select', null, h('option', { value: '' }, 'Near the end of the page'), d.sections.map(function (x) { return h('option', { value: x.heading, selected: s && s.after_heading === x.heading }, 'After: ' + x.heading); }));
    var visible = h('input', { type: 'checkbox', style: 'width:auto', checked: s ? s.visible : true });
    var items = h('div');
    var data = (s ? s.items : [{ title: '', text: '', image: '' }]).map(function (i) { return { title: i.title || '', text: i.text || '', image: i.image || '' }; });
    function drawItems() {
      clear(items);
      data.forEach(function (it, idx) {
        var ti = h('input', { value: it.title, placeholder: 'Title', 'aria-label': 'Title', oninput: function () { it.title = ti.value; } });
        var im = h('input', { value: it.image, placeholder: 'Image (optional, pick from Images)', 'aria-label': 'Image address', oninput: function () { it.image = im.value; } });
        var tx = h('textarea', { placeholder: 'Text', 'aria-label': 'Text', oninput: function () { it.text = tx.value; } }, it.text);
        items.appendChild(h('div', { 'class': 'item-ed' }, h('div', { 'class': 'two' }, ti, im), tx,
          h('div', { 'class': 'act', style: 'display:flex;gap:8px;margin-top:8px' },
            h('button', { type: 'button', 'class': 'sec sm', onclick: function () { pickImage(function (u) { it.image = u; drawItems(); }); } }, 'Choose image'),
            h('button', { type: 'button', 'class': 'danger sm', onclick: function () { data.splice(idx, 1); drawItems(); } }, 'Remove'))));
      });
    }
    drawItems();
    var body = h('div', null, h('label', { 'class': 'f' }, 'Type', kind), h('label', { 'class': 'f' }, 'Heading', heading), h('label', { 'class': 'f' }, 'Short introduction (optional)', intro),
      h('label', { 'class': 'f' }, 'Where', after), h('h3', { style: 'margin:6px 0 8px' }, 'Items'), items,
      h('button', { type: 'button', 'class': 'sec sm', onclick: function () { data.push({ title: '', text: '', image: '' }); drawItems(); } }, 'Add an item'),
      h('label', { 'class': 'chk muted', style: 'display:flex;gap:8px;align-items:center;margin-top:14px' }, visible, 'Show this section on the page'));
    var m;
    var save = h('button', { onclick: function () {
      var payload = { page: file, kind: kind.value, heading: heading.value, intro: intro.value, after_heading: after.value, items: data, visible: visible.checked, position: s ? s.position : 0 };
      api(s ? 'PUT' : 'POST', s ? '/sections/' + s.id : '/sections', payload).then(function () { toast('Saved'); m.close(); reload('sections'); }).catch(fail);
    } }, 'Save section');
    m = modal(s ? 'Edit section' : 'Add a section', body, [h('button', { 'class': 'sec', onclick: function () { m.close(); } }, 'Cancel'), save], true);
  }
  function pickImage(done) {
    api('GET', '/media').then(function (list) {
      var m; var g = h('div', { 'class': 'media' });
      if (!list.length) g.appendChild(h('div', { 'class': 'empty' }, 'No images yet. Upload some on the Images page first.'));
      list.forEach(function (i) { g.appendChild(h('figure', null, h('img', { src: i.url, alt: i.original }), h('figcaption', null, h('button', { 'class': 'sm', onclick: function () { m.close(); done(i.url); } }, 'Use this')))); });
      m = modal('Choose an image', g, [h('button', { 'class': 'sec', onclick: function () { m.close(); } }, 'Close')], true);
    }).catch(fail);
  }

  function detailsTab(right, file, d) {
    var p = d.page;
    var title = h('input', { value: p.title, maxlength: 120 }), sub = h('input', { value: p.subtitle, maxlength: 300 }), desc = h('textarea', { maxlength: 400 }, p.description);
    var pub = h('input', { type: 'checkbox', checked: p.published }), foot = h('input', { type: 'checkbox', checked: p.in_footer });
    right.appendChild(h('div', { 'class': 'card' },
      h('p', { 'class': 'muted mb' }, 'Web address: /' + file + '. Add the content of the page in the Sections tab.'),
      h('label', { 'class': 'f' }, 'Page title', title), h('label', { 'class': 'f' }, 'Line under the title', sub), h('label', { 'class': 'f' }, 'Description for search engines', desc),
      h('label', { 'class': 'chk mb' }, pub, 'Published (visible to visitors)'), h('label', { 'class': 'chk mb' }, foot, 'Show a link in the footer'),
      h('div', { 'class': 'bar' }, h('button', { onclick: function () { api('PUT', '/custom-pages/' + p.slug, { title: title.value, subtitle: sub.value, description: desc.value, published: pub.checked, in_footer: foot.checked }).then(function () { toast('Saved'); render(); }).catch(fail); } }, 'Save'),
        h('button', { 'class': 'danger', onclick: function () { confirmBox('Delete this page?', p.title + ' and its sections will be removed.').then(function (y) { if (y) api('DELETE', '/custom-pages/' + p.slug).then(function () { toast('Deleted'); location.hash = '#/pages'; render(); }).catch(fail); }); } }, 'Delete page'))));
  }
  function pageForm() {
    var title = h('input', { maxlength: 120, placeholder: 'For example: Our partners' }), slug = h('input', { maxlength: 60, placeholder: 'Created from the title' }), sub = h('input', { maxlength: 300 }), foot = h('input', { type: 'checkbox' });
    var m;
    var save = h('button', { onclick: function () { api('POST', '/custom-pages', { title: title.value, slug: slug.value, subtitle: sub.value, in_footer: foot.checked }).then(function (r) { toast('Page created'); m.close(); location.hash = '#/pages/' + r.slug + '.html/sections'; render(); }).catch(fail); } }, 'Create page');
    m = modal('New page', h('div', null, h('label', { 'class': 'f' }, 'Page title', title), h('label', { 'class': 'f' }, 'Web address', h('small', null, 'Letters, digits and dashes. The page opens at /address.html'), slug), h('label', { 'class': 'f' }, 'Line under the title (optional)', sub), h('label', { 'class': 'chk' }, foot, 'Show a link in the footer')), [h('button', { 'class': 'sec', onclick: function () { m.close(); } }, 'Cancel'), save]);
  }

  // ---------- design
  function design() {
    var box = h('div', null, h('h1', null, 'Design'), h('p', { 'class': 'sub' }, 'Colours, fonts and extra styling for the whole site.'));
    api('GET', '/design').then(function (d) {
      var pc = h('input', { type: 'color', value: d.primary || d.defaults.primary, 'aria-label': 'Main colour' }), ac = h('input', { type: 'color', value: d.accent || d.defaults.accent, 'aria-label': 'Accent colour' });
      var pt = h('input', { value: d.primary, placeholder: d.defaults.primary, maxlength: 7 }), at = h('input', { value: d.accent, placeholder: d.defaults.accent, maxlength: 7 });
      pc.addEventListener('input', function () { pt.value = pc.value; }); ac.addEventListener('input', function () { at.value = ac.value; });
      pt.addEventListener('input', function () { if (/^#[0-9a-f]{6}$/i.test(pt.value)) pc.value = pt.value; }); at.addEventListener('input', function () { if (/^#[0-9a-f]{6}$/i.test(at.value)) ac.value = at.value; });
      var font = h('select', null, d.fonts.map(function (f) { return h('option', { value: f.key, selected: f.key === d.font_pair }, f.label); }));
      var css = h('textarea', { rows: 8, maxlength: 8000, spellcheck: 'false', style: 'font-family:monospace', placeholder: '/* Optional. For example: */\nh1 { letter-spacing: 0; }' }, d.custom_css);
      box.appendChild(h('div', { 'class': 'card' },
        h('div', { 'class': 'two' }, h('label', { 'class': 'f' }, 'Main colour (menus, buttons, headers)', h('span', { 'class': 'swatch' }, pc, pt)), h('label', { 'class': 'f' }, 'Accent colour (hover and highlights)', h('span', { 'class': 'swatch' }, ac, at))),
        h('p', { 'class': 'muted mb' }, 'Leave a colour box empty to keep the original blue and orange. Darker and lighter shades are worked out for you.'),
        h('label', { 'class': 'f' }, 'Fonts', font),
        h('label', { 'class': 'f' }, 'Extra CSS (advanced)', h('small', null, 'Only for someone who knows CSS. Wrong rules can break the layout. Clear the box to remove them.'), css),
        h('div', { 'class': 'bar' }, h('button', { onclick: function () { api('PUT', '/design', { primary: pt.value.trim(), accent: at.value.trim(), font_pair: font.value, custom_css: css.value }).then(function () { toast('Saved. Reload the website to see it.'); }).catch(fail); } }, 'Save design'),
          h('a', { 'class': 'btn sec', href: '/', target: '_blank', rel: 'noopener' }, 'View website'),
          h('button', { 'class': 'sec', onclick: function () { pt.value = ''; at.value = ''; font.value = 'modern'; css.value = ''; toast('Press Save to apply the original design'); } }, 'Reset to original'))));
    }).catch(fail);
    return box;
  }

  // ---------- company details
  function company() {
    var box = h('div', null, h('h1', null, 'Company details'), h('p', { 'class': 'sub' }, 'The sample details on your site (phone, email, address, CIN and so on). Type the real value and it replaces the sample on every page.'));
    var c = h('div', { 'class': 'card' }); box.appendChild(c);
    api('GET', '/company').then(function (rows) {
      var q = h('input', { type: 'search', placeholder: 'Find a detail', 'aria-label': 'Find a detail', style: 'max-width:280px;margin-bottom:12px' });
      var list = h('div');
      function draw() {
        clear(list); var t = q.value.toLowerCase();
        rows.forEach(function (r) {
          if (t && r.original.toLowerCase().indexOf(t) < 0 && r.replacement.toLowerCase().indexOf(t) < 0) return;
          var inp = h('input', { value: r.replacement, placeholder: 'Real value', 'aria-label': 'Real value for ' + r.original, maxlength: 200 });
          list.appendChild(h('div', { 'class': 'kv' }, h('code', null, r.original), inp,
            h('button', { 'class': 'sm', onclick: function () { api('PUT', '/company', { original: r.original, replacement: inp.value }).then(function () { r.replacement = inp.value.trim(); toast(inp.value.trim() ? 'Saved' : 'Back to the sample'); }).catch(fail); } }, 'Save')));
        });
      }
      q.addEventListener('input', draw); c.appendChild(q); c.appendChild(list);
      c.appendChild(h('p', { 'class': 'muted', style: 'margin-top:12px' }, 'Do not use the characters < > " \' ` \\ or &. Write "and" instead of &. Leave a box empty to go back to the sample.'));
      draw();
    }).catch(fail);
    return box;
  }

  // ---------- media
  function media() {
    var grid = h('div', { 'class': 'media' });
    var file = h('input', { type: 'file', accept: 'image/png,image/jpeg,image/webp,image/gif', style: 'display:none', onchange: function () { send(file.files[0]); file.value = ''; } });
    function send(f) {
      if (!f) return; var fd = new FormData(); fd.append('file', f);
      api('POST', '/media', fd).then(function () { toast('Uploaded'); load(); }).catch(fail);
    }
    var drop = h('div', { 'class': 'drop', tabindex: '0', onclick: function () { file.click(); }, onkeydown: function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); file.click(); } } }, 'Click here or drop an image (PNG, JPG, WebP or GIF, up to 5 MB)');
    drop.addEventListener('dragover', function (e) { e.preventDefault(); drop.classList.add('over'); });
    drop.addEventListener('dragleave', function () { drop.classList.remove('over'); });
    drop.addEventListener('drop', function (e) { e.preventDefault(); drop.classList.remove('over'); send(e.dataTransfer.files[0]); });
    function load() {
      api('GET', '/media').then(function (list) {
        clear(grid);
        if (!list.length) grid.appendChild(h('div', { 'class': 'empty' }, 'No images yet.'));
        list.forEach(function (i) {
          grid.appendChild(h('figure', null, h('img', { src: i.url, alt: i.original, loading: 'lazy' }), h('figcaption', null, i.original, h('div', { 'class': 'row2' },
            h('button', { 'class': 'sec sm', onclick: function () { (navigator.clipboard ? navigator.clipboard.writeText(location.origin + i.url) : Promise.reject()).then(function () { toast('Address copied'); }).catch(function () { toast(location.origin + i.url); }); } }, 'Copy address'),
            h('button', { 'class': 'danger sm', onclick: function () { confirmBox('Delete this image?', 'Sections that use it will show no picture.').then(function (y) { if (y) api('DELETE', '/media/' + i.id).then(function () { toast('Deleted'); load(); }).catch(fail); }); } }, 'Delete')))));
        });
      }).catch(fail);
    }
    load();
    return h('div', null, h('h1', null, 'Images'), h('p', { 'class': 'sub' }, 'Upload pictures to use in the sections you add to pages.'), file, drop, grid);
  }

  // ---------- users
  function users() {
    var c = h('div', { 'class': 'card' }), manage = can('users.manage'), roleOpts = [];
    function load() {
      api('GET', '/users').then(function (list) {
        clear(c);
        c.appendChild(h('table', null, h('thead', null, h('tr', null, ['Name', 'Email', 'Role', 'Last sign in', ''].map(function (x) { return h('th', null, x); }))),
          h('tbody', null, list.map(function (u) { return h('tr', null, h('td', null, u.name, u.active ? '' : h('span', { 'class': 'tag spam', style: 'margin-left:8px' }, 'Disabled')), h('td', null, u.email), h('td', null, u.role_label || u.role), h('td', null, fmt(u.last_login)),
            h('td', null, manage ? h('button', { 'class': 'sec sm', onclick: function () { userForm(u, load, roleOpts); } }, 'Edit') : null)); }))));
      }).catch(fail);
    }
    if (manage) api('GET', '/roles').then(function (r) { roleOpts = r.roles; }).catch(function () {});
    load();
    return h('div', null, h('h1', null, 'Users'), h('p', { 'class': 'sub' }, 'Each person has one role. The role decides what they can see and change. ', can('roles.view') || manage ? h('a', { href: '#/roles' }, 'See roles') : null),
      manage ? h('div', { 'class': 'bar' }, h('button', { onclick: function () { userForm(null, load, roleOpts); } }, 'Add a user')) : null, c);
  }
  function userForm(u, reload, roleOpts) {
    var name = h('input', { value: u ? u.name : '' }), email = h('input', { type: 'email', value: u ? u.email : '', disabled: !!u });
    var role = h('select', null, (roleOpts && roleOpts.length ? roleOpts : [{ key: 'editor', label: 'Editor' }]).map(function (r) { return h('option', { value: r.key, selected: (u ? u.role : 'editor') === r.key }, r.label); }));
    var note = h('small', { 'class': 'muted' }, ''); function showNote() { var r = (roleOpts || []).filter(function (x) { return x.key === role.value; })[0]; note.textContent = r ? r.description : ''; } role.addEventListener('change', showNote); showNote();
    var pw = h('input', { type: 'password', autocomplete: 'new-password', placeholder: u ? 'Leave empty to keep the current one' : 'At least 10 characters' });
    var active = h('input', { type: 'checkbox', style: 'width:auto', checked: u ? u.active : true });
    var m;
    var save = h('button', { onclick: function () {
      var body = { name: name.value, email: email.value, role: role.value, password: pw.value, active: active.checked };
      api(u ? 'PUT' : 'POST', u ? '/users/' + u.id : '/users', body).then(function () { toast('Saved'); m.close(); reload(); }).catch(fail);
    } }, 'Save');
    var del = u ? h('button', { 'class': 'danger', onclick: function () { confirmBox('Delete this user?', u.email).then(function (y) { if (y) api('DELETE', '/users/' + u.id).then(function () { toast('Deleted'); m.close(); reload(); }).catch(fail); }); } }, 'Delete') : null;
    m = modal(u ? 'Edit user' : 'Add a user', h('div', null, h('label', { 'class': 'f' }, 'Name', name), h('label', { 'class': 'f' }, 'Email', email), h('label', { 'class': 'f' }, 'Role', role, note), h('label', { 'class': 'f' }, 'Password', pw),
      u ? h('label', { 'class': 'muted', style: 'display:flex;gap:8px;align-items:center' }, active, 'Can sign in') : null), [del, h('button', { 'class': 'sec', onclick: function () { m.close(); } }, 'Cancel'), save]);
  }

  // ---------- roles and access
  function roles() {
    var manage = can('roles.manage'), box = h('div', null, h('h1', null, 'Roles and access'), h('p', { 'class': 'sub' }, 'A role is a set of things a person may see or change. Built-in roles are fixed. Make your own for anything else.'));
    var bar = h('div', { 'class': 'bar' }), list = h('div'); box.appendChild(bar); box.appendChild(list);
    var data;
    function load() {
      api('GET', '/roles').then(function (d) {
        data = d; clear(list); clear(bar);
        if (manage) bar.appendChild(h('button', { onclick: function () { roleForm(null); } }, 'New role'));
        d.roles.forEach(function (r) {
          var ps = r.perms.indexOf('*') > -1 ? ['Everything'] : labels(r.perms);
          list.appendChild(h('div', { 'class': 'card' }, h('div', { 'class': 'bar' }, h('h2', { style: 'margin:0' }, r.label), h('span', { 'class': 'tag', style: 'margin-left:8px' }, r.system ? 'Built in' : 'Custom'), h('span', { 'class': 'muted', style: 'margin-left:8px' }, r.users + (r.users === 1 ? ' user' : ' users')),
            manage ? h('button', { 'class': 'sec sm', style: 'margin-left:auto', onclick: function () { roleForm(r); } }, r.system ? 'View' : 'Edit') : null),
            h('p', { 'class': 'muted' }, r.description || 'No description.'), h('p', { style: 'margin:0;line-height:1.7' }, ps.join(', ') || 'No access yet.')));
        });
      }).catch(fail);
    }
    function labels(keys) { var out = []; data.catalog.forEach(function (g) { g.perms.forEach(function (p) { if (keys.indexOf(p.key) > -1) out.push(p.label); }); }); return out; }
    function roleForm(r) {
      var locked = r && r.system, label = h('input', { value: r ? r.label : '', maxlength: 60, disabled: locked }), desc = h('input', { value: r ? r.description : '', maxlength: 200, disabled: locked, placeholder: 'What this role is for' });
      var picks = {}, groups = h('div');
      var IMPL = { 'requests.manage': ['requests.view'], 'requests.export': ['requests.view'], 'requests.delete': ['requests.view'], 'pages.edit': ['pages.view'], 'company.edit': ['company.view'], 'media.manage': ['media.view'], 'exit.manage': ['exit.view'], 'apps.manage': ['apps.view'], 'depts.manage': ['depts.view'], 'users.manage': ['users.view'], 'roles.manage': ['roles.view', 'users.view'] };
      var all = r && r.perms.indexOf('*') > -1;
      data.catalog.forEach(function (g) {
        var col = h('fieldset', { style: 'border:1px solid var(--line,#d9e1e8);border-radius:10px;padding:10px 14px;margin:0 0 10px' }, h('legend', { style: 'padding:0 6px;font-weight:600' }, g.group));
        g.perms.forEach(function (p) {
          // Someone can only hand out what they hold themselves.
          var mine = can(p.key);
          var cb = h('input', { type: 'checkbox', style: 'width:auto', checked: all || (r && r.perms.indexOf(p.key) > -1), disabled: locked || !mine });
          cb.addEventListener('change', function () { if (cb.checked) (IMPL[p.key] || []).forEach(function (k) { if (picks[k] && !picks[k].disabled) picks[k].checked = true; }); else Object.keys(IMPL).forEach(function (k) { if (IMPL[k].indexOf(p.key) > -1 && picks[k]) picks[k].checked = false; }); });
          picks[p.key] = cb; col.appendChild(h('label', { 'class': 'muted', style: 'display:flex;gap:8px;align-items:center;padding:3px 0' }, cb, p.label));
        });
        groups.appendChild(col);
      });
      var m;
      var save = locked ? null : h('button', { onclick: function () {
        var perms = Object.keys(picks).filter(function (k) { return picks[k].checked; });
        api(r ? 'PUT' : 'POST', r ? '/roles/' + r.key : '/roles', { label: label.value, description: desc.value, perms: perms }).then(function () { toast('Saved'); m.close(); load(); }).catch(fail);
      } }, 'Save');
      var del = r && !locked ? h('button', { 'class': 'danger', onclick: function () { confirmBox('Delete this role?', r.label).then(function (y) { if (y) api('DELETE', '/roles/' + r.key).then(function () { toast('Deleted'); m.close(); load(); }).catch(fail); }); } }, 'Delete') : null;
      m = modal(r ? (locked ? r.label : 'Edit role') : 'New role', h('div', null, locked ? h('p', { 'class': 'muted' }, 'Built-in roles cannot be changed.') : null, h('label', { 'class': 'f' }, 'Name', label), h('label', { 'class': 'f' }, 'Description', desc), groups), [del, h('button', { 'class': 'sec', onclick: function () { m.close(); } }, locked ? 'Close' : 'Cancel'), save], true);
    }
    load();
    return box;
  }

  // ---------- settings, password, activity
  function settings() {
    var box = h('div', null, h('h1', null, 'Settings'), h('p', { 'class': 'sub' }, 'Notifications and maintenance mode.'));
    api('GET', '/settings').then(function (s) {
      var email = h('input', { type: 'email', value: s.notify_email, placeholder: 'you@yourcompany.com' });
      var mt = h('input', { type: 'checkbox', checked: s.maintenance, style: 'width:auto' });
      var cap = h('input', { type: 'checkbox', checked: s.captcha, style: 'width:auto' });
      var msg = h('textarea', { maxlength: 400 }, s.maintenance_message);
      var grace = h('input', { type: 'number', min: 0, max: 365, value: s.portal_grace_days || 0, style: 'width:100px' });
      box.appendChild(h('div', { 'class': 'card' },
        h('label', { 'class': 'f' }, 'Email me when a request arrives', h('small', null, s.smtp ? 'Email sending is set up on the server.' : 'Email sending is not set up yet. Add the SMTP details to the .env file on the server. Requests are always saved in the admin.'), email),
        h('label', { 'class': 'f', style: 'flex-direction:row;align-items:center;gap:10px' }, cap, 'Ask visitors a quick question before a form is sent (stops spam)'),
        h('div', { 'class': 'bar' }, h('button', { 'class': 'sec sm', onclick: function () { var to = email.value.trim(); if (!to) { toast('Type the notification email first', true); return; } api('POST', '/settings/test-email', { to: to }).then(function () { toast('Test email sent. Check the inbox.'); }).catch(fail); } }, 'Send a test email')),
        h('label', { 'class': 'f', style: 'flex-direction:row;align-items:center;gap:10px' }, mt, 'Maintenance mode (visitors see a "back soon" page, the admin keeps working)'),
        h('label', { 'class': 'f' }, 'Days the employee dashboard stays open after the last working day', h('small', null, '0 means it locks the day after the last working day. You can also extend one employee on their page.'), grace),
        h('label', { 'class': 'f' }, 'Message for visitors', msg),
        h('button', { onclick: function () { api('PUT', '/settings', { notify_email: email.value, maintenance: mt.checked, maintenance_message: msg.value, captcha: cap.checked, portal_grace_days: grace.value }).then(function () { toast('Saved'); }).catch(fail); } }, 'Save settings')));
    }).catch(fail);
    return box;
  }
  function password() {
    var cur = h('input', { type: 'password', autocomplete: 'current-password' }), nw = h('input', { type: 'password', autocomplete: 'new-password' });
    return h('div', null, h('h1', null, 'Change password'), h('p', { 'class': 'sub' }, 'Use at least 10 characters.'),
      h('div', { 'class': 'card', style: 'max-width:420px' }, h('label', { 'class': 'f' }, 'Current password', cur), h('label', { 'class': 'f' }, 'New password', nw),
        h('button', { onclick: function () { api('POST', '/password', { current: cur.value, next: nw.value }).then(function () { toast('Password changed'); cur.value = nw.value = ''; }).catch(fail); } }, 'Change password')));
  }
  function activity() {
    var c = h('div', { 'class': 'card' });
    api('GET', '/activity').then(function (rows) {
      var last = '';
      var feed = h('div', { 'class': 'feed' });
      rows.forEach(function (r) { var day = new Date(r.created_at).toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); if (day !== last) { feed.appendChild(h('h3', { 'class': 'feed-day' }, day)); last = day; } feed.appendChild(feedRow(r)); });
      c.appendChild(feed);
    }).catch(fail);
    return h('div', null, h('h1', null, 'Activity'), h('p', { 'class': 'sub' }, 'The last 200 changes made in the admin.'), c);
  }

  // ---------- exit and clearance
  var XST = { not_started: 'Not started', requested: 'Requested', received: 'Received', verified: 'Verified', na: 'Not applicable' };
  var XTABS = [['overview', 'Overview'], ['registration', 'Registration form'], ['documents', 'Documents'], ['clearance', 'Clearance'], ['file', 'Employee file']];
  function today() { return new Date().toISOString().slice(0, 10); }
  function dayDiff(iso) { return Math.round((new Date(iso + 'T00:00:00Z') - new Date(today() + 'T00:00:00Z')) / 86400000); }
  function dshort(iso) { return iso ? new Date(iso + 'T00:00:00Z').toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }) : '—'; }
  function addDays(iso, n) { var d = new Date(iso + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
  function plural(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }
  function xicon(path, size, color) {
    var s = document.createElement('span'); s.style.display = 'inline-flex';
    s.innerHTML = '<svg width="' + (size || 16) + '" height="' + (size || 16) + '" viewBox="0 0 24 24" fill="none" stroke="' + (color || 'currentColor') + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + path + '"/></svg>';
    return s.firstChild;
  }
  var DONE_DOC = ['verified', 'received', 'na'];
  function dueBadge(d) {
    if (!d.due) return h('span', { 'class': 'due none' }, 'No target date');
    if (DONE_DOC.indexOf(d.status) > -1) return h('span', { 'class': 'due ok' }, d.status === 'na' ? 'Not needed' : 'Collected');
    var n = dayDiff(d.due);
    if (n < 0) return h('span', { 'class': 'due late' }, 'Overdue by ' + plural(-n, 'day'));
    if (n === 0) return h('span', { 'class': 'due soon' }, 'Due today');
    if (n <= 7) return h('span', { 'class': 'due soon' }, 'Due in ' + plural(n, 'day'));
    return h('span', { 'class': 'due' }, 'Target ' + dshort(d.due));
  }
  function ring(pct, label) {
    var r = 42, c = 2 * Math.PI * r, w = document.createElement('span');
    w.className = 'ring';
    w.innerHTML = '<svg width="112" height="112" viewBox="0 0 112 112" aria-hidden="true"><circle cx="56" cy="56" r="' + r + '" fill="none" stroke="#e6ebf3" stroke-width="10"/><circle cx="56" cy="56" r="' + r + '" fill="none" stroke="#0d7a6e" stroke-width="10" stroke-linecap="round" stroke-dasharray="' + (c * pct / 100).toFixed(1) + ' ' + c.toFixed(1) + '" transform="rotate(-90 56 56)"/></svg><b>' + pct + '%</b><small>' + (label || 'complete') + '</small>';
    return w;
  }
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
  function printSheet(sheet) {
    document.body.appendChild(sheet); document.body.classList.add('print-sheet');
    function done() { document.body.classList.remove('print-sheet'); sheet.remove(); window.removeEventListener('afterprint', done); }
    window.addEventListener('afterprint', done); setTimeout(function () { window.print(); }, 100);
  }

  function regLink(token) { return location.origin + '/portal/#/register/' + token; }
  function copyText(t, label) { (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { toast((label || 'Copied')); }, function () { window.prompt('Copy this', t); }); }
  function removeEmployee(id, name, done) {
    confirmBox('Remove ' + (name || 'this employee') + '?', 'Their registration, documents, clearance, attached files and portal access are deleted for good.', 'Remove employee').then(function (y) { if (y) api('DELETE', '/exit/e/' + id).then(function () { toast('Employee removed'); done(); }).catch(fail); });
  }
  var ACC = { none: ['No portal access', ''], active: ['Active', 'ok'], suspended: ['Suspended', 'bad'] };
  function exitList(view) {
    view = view === 'registrations' ? 'registrations' : 'employees';
    var root = h('div', { 'class': 'xp' }), list = h('div', { 'class': 'card' }), q = h('input', { type: 'search', placeholder: 'Search name, code or number', 'aria-label': 'Search employees' }), rows = [];
    function addDialog() {
      var nm = h('input', { type: 'text', maxlength: 120, 'aria-label': 'Employee name' }), cd = h('input', { type: 'text', maxlength: 40, 'aria-label': 'Employee code', placeholder: 'e.g. I3-1042' }), ds = h('input', { type: 'text', maxlength: 120, 'aria-label': 'Designation' }), em = h('input', { type: 'email', maxlength: 200, 'aria-label': 'Personal email', placeholder: 'Optional, used to email the link' }), m;
      var mk = function (link) { return h('button', { type: 'button', 'class': link ? '' : 'sec', onclick: function () {
        api('POST', '/exit/employees', { employee_name: nm.value, employee_id: cd.value, designation: ds.value, email: em.value }).then(function (r) {
          if (!link) { m.close(); location.hash = '#/exit/' + r.id + '/registration'; return; }
          api('POST', '/exit/e/' + r.id + '/invite', {}).then(function () { m.close(); toast('Registration link created'); location.hash = '#/exit/' + r.id + '/overview'; }).catch(fail);
        }).catch(fail); } }, link ? 'Add and create link' : 'Add and fill in myself'); };
      m = modal('Add employee', h('div', { 'class': 'mailform' }, h('label', null, 'Full name', nm), h('label', null, 'Employee code', cd), h('label', null, 'Designation', ds), h('label', null, 'Personal email', em)), [h('button', { type: 'button', 'class': 'sec', onclick: function () { m.close(); } }, 'Cancel'), mk(false), mk(true)]);
    }
    function reload() { api('GET', '/exit/employees').then(function (r) { rows = r; draw(); }).catch(fail); }
    function match(r) { var t = q.value.trim().toLowerCase(); return !t || [r.name, r.code, r.registration_no, r.id_no, r.designation, r.department].join(' ').toLowerCase().indexOf(t) > -1; }
    function accBadge(r) { var a = ACC[r.account_status] || ACC.none; return h('span', { 'class': 'regbadge ' + a[1] }, a[0]); }
    function drawEmployees() {
      var shown = rows.filter(match);
      if (!rows.length) { list.appendChild(h('div', { 'class': 'xempty' }, h('h3', null, 'No employees yet'), h('p', { 'class': 'sub' }, 'Add an employee to start their exit registration, document file and clearance.'), h('button', { type: 'button', onclick: addDialog }, 'Add employee'))); return; }
      if (!shown.length) { list.appendChild(h('p', { 'class': 'hint' }, 'No employee matches that search.')); return; }
      list.appendChild(h('div', { 'class': 'elist' }, shown.map(function (r) {
        var ini = (r.name || '?').trim().split(/\s+/).slice(0, 2).map(function (x) { return x[0]; }).join('').toUpperCase(), pct = r.file_total ? Math.round(r.file_taken * 100 / r.file_total) : 0;
        return h('div', { 'class': 'erow', onclick: function (e) { if (!e.target.closest('button, a')) location.hash = '#/exit/' + r.id + '/overview'; } }, h('span', { 'class': 'avatar' }, ini),
          h('span', { 'class': 'et' }, h('a', { href: '#/exit/' + r.id + '/overview' }, h('b', null, r.name)), h('small', null, [r.code, r.designation, r.department].filter(Boolean).join(' · ') || 'Details not filled in')),
          h('span', { 'class': 'en' }, h('small', null, r.registration_no ? 'App. no. ' + r.registration_no : 'Not registered'), h('small', null, r.id_no ? 'ID ' + r.id_no : '')),
          h('span', { 'class': 'ep' }, h('small', null, r.file_taken + ' of ' + r.file_total + ' documents taken · ' + r.clearance_done + ' of ' + r.clearance_total + ' cleared'), h('span', { 'class': 'pbar' }, h('i', { style: 'width:' + pct + '%' }))),
          h('span', { 'class': 'regbadge ' + (r.status === 'submitted' ? 'ok' : r.status === 'draft' ? '' : 'warn') }, r.status === 'submitted' ? 'Submitted' : r.status === 'draft' ? 'Draft' : 'Pending'),
          h('button', { type: 'button', 'class': 'danger sm', 'aria-label': 'Remove ' + r.name, onclick: function () { removeEmployee(r.id, r.name, reload); } }, 'Remove'));
      })));
    }
    function drawRegs() {
      var rel = rows.filter(function (r) { return (r.status === 'submitted' && r.registered_via === 'self') || r.invite || r.account_status !== 'none'; }).filter(match);
      if (!rel.length) { list.appendChild(h('div', { 'class': 'xempty' }, h('h3', null, 'No employee registrations yet'), h('p', { 'class': 'sub' }, 'Add an employee and create a registration link. When they fill the form it shows up here with all their data.'), h('button', { type: 'button', onclick: addDialog }, 'Add employee'))); return; }
      list.appendChild(h('div', { 'class': 'tblwrap' }, h('table', { 'class': 'rt' }, h('thead', null, h('tr', null, ['Employee', 'Numbers', 'Submitted', 'Portal access', ''].map(function (x) { return h('th', null, x); }))),
        h('tbody', null, rel.map(function (r) {
          var done = r.status === 'submitted', acts = [];
          if (done) acts.push(h('a', { 'class': 'btn sm sec', href: '#/exit/' + r.id + '/registration' }, 'View or edit'));
          if (!done && r.invite) { acts.push(h('button', { type: 'button', 'class': 'sec sm', onclick: function () { copyText(regLink(r.invite.token), 'Link copied'); } }, 'Copy link')); acts.push(h('button', { type: 'button', 'class': 'sec sm', onclick: function () { api('DELETE', '/exit/e/' + r.id + '/invite').then(function () { toast('Link revoked'); reload(); }).catch(fail); } }, 'Revoke')); }
          if (r.account_status === 'active') acts.push(h('button', { type: 'button', 'class': 'sec sm', onclick: function () { api('POST', '/exit/e/' + r.id + '/account', { action: 'suspend' }).then(function () { toast('Account suspended'); reload(); }).catch(fail); } }, 'Suspend'));
          if (r.account_status === 'suspended') acts.push(h('button', { type: 'button', 'class': 'sm', onclick: function () { api('POST', '/exit/e/' + r.id + '/account', { action: 'activate' }).then(function () { toast('Account activated'); reload(); }).catch(fail); } }, 'Activate'));
          acts.push(h('button', { type: 'button', 'class': 'danger sm', onclick: function () { removeEmployee(r.id, r.name, reload); } }, 'Remove'));
          return h('tr', null, h('td', null, h('a', { href: '#/exit/' + r.id + '/overview' }, h('b', null, r.name)), h('small', { 'class': 'blk' }, [r.code, r.designation].filter(Boolean).join(' · '))),
            h('td', null, r.registration_no ? [h('small', { 'class': 'blk' }, r.registration_no), h('small', { 'class': 'blk' }, r.id_no)] : h('small', { 'class': 'blk' }, 'Not yet')),
            h('td', null, done ? [dshort(String(r.submitted_at).slice(0, 10)), h('small', { 'class': 'blk' }, r.registered_via === 'self' ? 'By the employee' : 'By HR')] : h('span', { 'class': 'regbadge warn' }, r.invite ? (r.invite.expired ? 'Link expired' : 'Waiting for employee') : 'Pending')),
            h('td', null, accBadge(r), r.last_login ? h('small', { 'class': 'blk' }, 'Last sign-in ' + fmt(r.last_login)) : null), h('td', { 'class': 'racts' }, acts));
        })))));
    }
    function draw() { clear(list); if (view === 'registrations') drawRegs(); else drawEmployees(); }
    q.addEventListener('input', draw);
    var nTabs = h('nav', { 'class': 'xtabs noprint', 'aria-label': 'Employees' }, [['employees', 'Employees', '#/exit'], ['registrations', 'Employee registrations', '#/exit/registrations']].map(function (t) { return h('a', { href: t[2], 'class': t[0] === view ? 'on' : '', 'aria-current': t[0] === view ? 'page' : null }, t[1]); }));
    root.appendChild(h('div', { 'class': 'xph' }, h('div', null, h('h1', null, 'Exit and clearance'), h('p', { 'class': 'sub' }, 'One file per employee: registration, documents collected and company clearance.')), h('button', { type: 'button', onclick: addDialog }, 'Add employee')));
    root.appendChild(nTabs); root.appendChild(h('div', { 'class': 'elbar' }, q)); root.appendChild(list);
    reload();
    return root;
  }
  function exitDocs(eid, tab) {
    var base = '/exit/e/' + eid;
    tab = XTABS.some(function (t) { return t[0] === tab; }) ? tab : 'overview';
    var root = h('div', { 'class': 'xp' }), data, body = h('div', { 'class': 'xbodywrap' });
    var vals = {}, inputs = {}, filter = { q: '', cat: '', status: '' }, open = {};

    function stats() {
      var d = data, docsDone = d.docs.filter(function (x) { return x.status === 'verified' || x.status === 'na'; }).length;
      var clrDone = d.clearance.filter(function (x) { return x.status !== 'pending'; }).length;
      var reg = d.registration.status === 'submitted';
      var late = d.docs.filter(function (x) { return x.due && DONE_DOC.indexOf(x.status) < 0 && dayDiff(x.due) < 0; });
      var total = 1 + d.docs.length + d.clearance.length;
      return { docsDone: docsDone, clrDone: clrDone, reg: reg, late: late, pct: Math.round(((reg ? 1 : 0) + docsDone + clrDone) * 100 / total) };
    }
    function paint() {
      clear(root); root.appendChild(header()); root.appendChild(stepper()); root.appendChild(tabsBar()); clear(body);
      body.appendChild(tab === 'registration' ? registration() : tab === 'documents' ? documents() : tab === 'clearance' ? clearance() : tab === 'file' ? fileTab() : overview());
      root.appendChild(body);
    }
    function header() {
      var d = data, v = d.registration.values, st = d.registration.status;
      var badge = st === 'submitted' ? h('span', { 'class': 'regbadge ok' }, xicon('M5 12.5l4.5 4.5L19 7.5', 14), d.registration.number, ' · Submitted') : st === 'draft' ? h('span', { 'class': 'regbadge' }, 'Draft registration') : h('span', { 'class': 'regbadge warn' }, 'Registration pending');
      return h('div', { 'class': 'xph noprint' },
        h('div', null, h('a', { 'class': 'back', href: '#/exit' }, '‹ All employees'), h('h1', null, d.case.employee_name || 'Exit and clearance'), h('p', { 'class': 'sub' }, d.case.employee_name ? [d.case.employee_name, d.case.designation, v.department].filter(Boolean).join(' · ') : 'Register the exit, clear company assets and collect every document.')),
        h('div', { 'class': 'xpa' }, badge, st !== 'none' ? h('button', { 'class': 'sec', onclick: printForm }, 'Print registration form') : null, h('button', { 'class': 'danger', onclick: function () { removeEmployee(eid, d.case.employee_name, function () { location.hash = '#/exit'; }); } }, 'Remove employee')));
    }
    function stepper() {
      var d = data, s = stats(), lwd = d.case.last_working_day, past = lwd && dayDiff(lwd) <= 0;
      var steps = [
        ['Registered', s.reg, s.reg ? d.registration.number : 'Not submitted'],
        ['Notice period', s.reg && past, lwd ? (past ? 'Ended ' + dshort(lwd) : 'Ends ' + dshort(lwd)) : 'No last day set'],
        ['Clearance', s.reg && s.clrDone === d.clearance.length, s.clrDone + ' of ' + d.clearance.length + ' signed off'],
        ['Documents', s.docsDone === d.docs.length && s.clrDone === d.clearance.length, s.docsDone + ' of ' + d.docs.length + ' verified']];
      var cur = -1; steps.forEach(function (x, i) { if (cur < 0 && !x[1]) cur = i; });
      return h('ol', { 'class': 'stepper noprint' }, steps.map(function (x, i) {
        return h('li', { 'class': (x[1] ? 'done' : i === cur ? 'cur' : '') }, h('span', { 'class': 'dot' }, x[1] ? xicon('M5 12.5l4.5 4.5L19 7.5', 14, '#fff') : String(i + 1)), h('div', null, h('b', null, x[0]), h('small', null, x[2])));
      }));
    }
    function tabsBar() {
      var s = stats();
      var meta = { registration: data.registration.status === 'submitted' ? 'Submitted' : data.registration.status === 'draft' ? 'Draft' : 'To do', documents: s.docsDone + '/' + data.docs.length, clearance: s.clrDone + '/' + data.clearance.length, file: data.file.items.filter(function (x) { return x.status === 'taken'; }).length + '/' + data.file.items.filter(function (x) { return x.status !== 'na'; }).length };
      return h('nav', { 'class': 'xtabs noprint', 'aria-label': 'Exit sections' }, XTABS.map(function (t) {
        return h('a', { href: '#/exit/' + eid + '/' + t[0], 'class': t[0] === tab ? 'on' : '', 'aria-current': t[0] === tab ? 'page' : null }, t[1], meta[t[0]] ? h('span', { 'class': 'pill' }, meta[t[0]]) : null);
      }));
    }

    function idTiles(compact) {
      var n = data.registration.numbers || {}, items = [['Application / Registration number', n.registration], ['ID number', n.id]];
      if (!n.registration) return null;
      return h('div', { 'class': 'idtiles' + (compact ? ' compact' : '') }, items.map(function (x) {
        var b = h('button', { type: 'button', 'class': 'copy sec sm', 'aria-label': 'Copy ' + x[0], onclick: function () { var t = x[1]; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { toast(x[0] + ' copied'); }, function () { toast(x[1]); }); } }, 'Copy');
        return h('div', { 'class': 'idt' }, h('span', null, x[0]), h('b', null, x[1] || '—'), compact ? null : b);
      }));
    }

    function companyName() { return data.case.company || 'I3 Mitrakosh Infotech Private Limited'; }
    function letterhead(refNo, extra) {
      return h('div', { 'class': 'sh-head' }, h('div', { 'class': 'sh-logo' }, 'I3'), h('div', null, h('b', null, companyName()), h('span', null, 'Human Resources · ' + (data.registration.values.work_location || 'Registered office'))),
        h('div', { 'class': 'sh-no' }, h('b', null, refNo), h('span', null, extra || 'Date: ' + dshort(today()))));
    }
    function sheetBase(title, refNo, draft) {
      var sh = h('div', { 'class': 'sheet' + (draft ? ' letter' : '') });
      sh.appendChild(letterhead(refNo));
      if (draft) sh.appendChild(h('div', { 'class': 'sh-mark' }, 'DRAFT TEMPLATE'));
      sh.appendChild(h('h2', { 'class': 'sh-title' }, title));
      return sh;
    }
    function sign(label, name) { return h('div', { 'class': 'sh-sign one' }, h('div', null, h('div', { 'class': 'sline' }), h('b', null, label), h('span', null, name || ''), h('small', null, 'Seal and signature'))); }
    function receiptContent(n) {
      var d = data, c = d.case;
      return h('div', { 'class': 'tk-grid' }, [['Employee', c.employee_name], ['Employee code', c.employee_id], ['Designation', c.designation], ['Last working day', c.last_working_day ? dshort(c.last_working_day) : '—'],
        ['Application / Registration number', n.registration], ['ID number', n.id]].map(function (x) { return h('div', null, h('span', null, x[0]), h('b', null, x[1] || '—')); }));
    }
    function receipt() {
      var d = data, n = d.registration.numbers, at = d.registration.submitted_at ? dshort(String(d.registration.submitted_at).slice(0, 10)) : '';
      return h('div', { 'class': 'ticket' },
        h('div', { 'class': 'tk-main' }, h('div', { 'class': 'tk-top' }, h('div', { 'class': 'sh-logo' }, 'I3'), h('div', null, h('b', null, 'Exit registration receipt'), h('span', null, companyName())), h('span', { 'class': 'tk-ok' }, xicon('M5 12.5l4.5 4.5L19 7.5', 14), 'Received')),
          receiptContent(n), h('p', { 'class': 'tk-foot' }, 'Submitted on ' + at + '. Keep these numbers. They stay the same if you update the form.')),
        h('div', { 'class': 'tk-stub' }, barcodeSvg(n.registration, 64), h('button', { 'class': 'sec sm noprint', onclick: printReceipt }, 'Print receipt'), h('button', { 'class': 'sec sm noprint', onclick: function () { printForm(); } }, 'Print full form')));
    }
    function printReceipt() {
      var n = data.registration.numbers, sh = sheetBase('Exit Registration Receipt', n.registration, false);
      sh.appendChild(receiptContent(n)); sh.appendChild(h('div', { 'class': 'sh-bc' }, barcodeSvg(n.registration, 70)));
      sh.appendChild(h('p', { 'class': 'sh-foot' }, 'This receipt confirms that the exit registration was received. It is not a relieving letter or a settlement statement.'));
      sh.appendChild(h('div', { 'class': 'sh-stamp' }, 'Received by HR · Stamp and date'));
      printSheet(sh);
    }
    function banner() {
      var d = data, c = d.case, v = d.registration.values, lwd = c.last_working_day, res = c.resignation_date, left = lwd ? dayDiff(lwd) : null;
      var total = lwd && res ? Math.max(1, Math.round((new Date(lwd) - new Date(res)) / 86400000)) : 0, elapsed = res ? Math.round((new Date(today()) - new Date(res)) / 86400000) : 0;
      var pct = total ? Math.min(100, Math.max(0, Math.round(elapsed * 100 / total))) : 0;
      var ini = (c.employee_name || '?').trim().split(/\s+/).slice(0, 2).map(function (x) { return x[0]; }).join('').toUpperCase();
      return h('div', { 'class': 'xbanner' },
        h('div', { 'class': 'xb-l' }, h('div', { 'class': 'avatar big' }, ini), h('div', null, h('h2', null, c.employee_name), h('p', null, [c.designation, v.department].filter(Boolean).join(' · ')),
          h('div', { 'class': 'xb-chips' }, [c.employee_id && 'Code ' + c.employee_id, v.employment_type, v.work_location, v.notice_option].filter(Boolean).map(function (t) { return h('span', null, t); })))),
        h('div', { 'class': 'xb-r' }, h('small', null, left === null ? 'Notice period' : left > 0 ? 'Notice period ends in' : left === 0 ? 'Last working day' : 'Notice period ended'),
          h('b', null, left === null ? '—' : left > 0 ? plural(left, 'day') : left === 0 ? 'Today' : plural(-left, 'day') + ' ago'),
          total ? h('span', { 'class': 'xb-bar' }, h('i', { style: 'width:' + pct + '%' })) : null,
          total ? h('small', null, dshort(res) + ' to ' + dshort(lwd)) : null));
    }
    function letter(kind) {
      if (data.registration.status !== 'submitted') { toast('Submit the registration first. The letters use its details.', true); return; }
      api('GET', '/wf/letter/' + eid).then(function (L) { var t = (I3Letters.KINDS[kind] || { t: kind }).t; showLetter(kind, L, t); }).catch(fail);
    }

    function portalCard() {
      var P = data.portal, st = P.status, sub = data.registration.status === 'submitted', inv = P.invite, id = data.registration.numbers.id;
      function act(action, okMsg) { api('POST', base + '/account', { action: action }).then(function (r) { var tp = r.temp_password; data = r; paint(); toast(okMsg); if (tp) tempDialog(tp); }).catch(fail); }
      function tempDialog(pw) {
        var m = modal('New password', h('div', null, h('p', null, 'Share this with the employee. It is shown only once.'), h('div', { 'class': 'tempbox' }, h('b', null, pw)), h('p', { 'class': 'hint' }, 'They sign in at ' + location.origin + '/portal/ with ID number ' + id + '.')),
          [h('button', { type: 'button', 'class': 'sec', onclick: function () { copyText(pw, 'Password copied'); } }, 'Copy password'), h('button', { type: 'button', onclick: function () { m.close(); } }, 'Done')]);
      }
      var status = st === 'active' ? ['Portal access is on', 'ok'] : st === 'suspended' ? ['Account suspended', 'bad'] : sub ? ['No portal access', 'warn'] : inv ? [inv.expired ? 'Registration link expired' : 'Waiting for the employee', 'warn'] : ['No registration link', 'warn'];
      var body = [];
      if (!sub) {
        if (inv) {
          var url = regLink(inv.token), box = h('input', { type: 'text', readonly: true, value: url, 'aria-label': 'Registration link' });
          box.addEventListener('focus', function () { box.select(); });
          body.push(h('p', { 'class': 'hint' }, (inv.expired ? 'This link expired on ' : 'The link works until ') + dshort(String(inv.expires_at).slice(0, 10)) + ' and stops working once the employee submits.'), h('div', { 'class': 'linkrow' }, box, h('button', { type: 'button', onclick: function () { copyText(url, 'Link copied'); } }, 'Copy link')),
            h('div', { 'class': 'xacts', style: 'margin-top:12px' }, h('a', { 'class': 'btn sm sec', href: 'mailto:' + (data.registration.values.personal_email || '') + '?subject=' + encodeURIComponent('Exit registration - I3 Mitrakosh Infotech') + '&body=' + encodeURIComponent('Dear ' + data.case.employee_name + ',\n\nPlease fill in your exit registration using this private link:\n' + url + '\n\nThe link works until ' + dshort(String(inv.expires_at).slice(0, 10)) + '.\n\nRegards,\nHuman Resources') }, 'Email the link'),
              h('button', { type: 'button', 'class': 'sec sm', onclick: function () { api('POST', base + '/invite', {}).then(function (r) { data = r; paint(); toast('New link created. The old one no longer works.'); }).catch(fail); } }, 'Create a new link'), h('button', { type: 'button', 'class': 'sec sm', onclick: function () { api('DELETE', base + '/invite').then(function (r) { data = r; paint(); toast('Link revoked'); }).catch(fail); } }, 'Revoke link')));
        } else body.push(h('p', { 'class': 'hint' }, 'Create a private link for the employee to fill in their exit registration and create their sign-in. The link works for 14 days.'), h('button', { type: 'button', onclick: function () { api('POST', base + '/invite', {}).then(function (r) { data = r; paint(); toast('Registration link created'); }).catch(fail); } }, 'Create registration link'));
      } else {
        body.push(h('p', { 'class': 'hint' }, st === 'none' ? 'The employee has no sign-in yet. Create a password to give them access to their dashboard.' : 'The employee signs in at ' + location.origin + '/portal/ with ID number ' + id + '. Their dashboard is read only. They can see their registration, clearance and the documents you release.' + (P.last_login ? ' Last sign-in ' + fmt(P.last_login) + '.' : '')));
        var b = [];
        if (st === 'active') b.push(h('button', { type: 'button', 'class': 'danger sm', onclick: function () { confirmBox('Suspend this account?', 'The employee will be signed out and cannot sign in until you activate it again.', 'Suspend').then(function (y) { if (y) act('suspend', 'Account suspended'); }); } }, 'Suspend account'));
        if (st === 'suspended') b.push(h('button', { type: 'button', 'class': 'sm', onclick: function () { act('activate', 'Account activated'); } }, 'Activate account'));
        b.push(h('button', { type: 'button', 'class': 'sec sm', onclick: function () { act('reset', st === 'none' ? 'Sign-in created' : 'Password reset'); } }, st === 'none' ? 'Create sign-in' : 'Reset password'));
        body.push(h('div', { 'class': 'xacts', style: 'margin-top:12px' }, b));
      }
      return h('div', { 'class': 'card portalcard noprint' }, h('div', { 'class': 'pc-h' }, h('div', null, h('h2', { style: 'border:0;padding:0;margin:0' }, 'Employee portal'), h('p', { 'class': 'sub', style: 'margin:2px 0 0' }, 'Self-registration and the employee dashboard')), h('span', { 'class': 'regbadge ' + status[1] }, status[0])), body);
    }
    // ----- overview
    function item(l, v) { return h('div', { 'class': 'xkv' }, h('span', null, l), h('b', null, v || '—')); }
    function roleCard() {
      var box = h('div', { 'class': 'card xrole' }), d0 = data;
      function paint(list) {
        clear(box);
        var cur = data.role, sel = h('select', { 'aria-label': 'Role' }, [h('option', { value: '' }, cur && !cur.picked ? 'Matched from designation: ' + cur.name : 'Match from designation')].concat(list.filter(function (r) { return r.active; }).map(function (r) { var o = h('option', { value: r.id }, r.name + ' (' + r.family + ')'); if (cur && cur.picked && cur.id === r.id) o.selected = true; return o; })));
        var save = h('button', { type: 'button', 'class': 'sec sm', onclick: function () { save.disabled = true; api('PUT', '/exit/e/' + eid + '/role', { role_id: sel.value }).then(function (r) { data = r; toast('Role saved'); paint(); }).catch(function (e) { save.disabled = false; fail(e); }); } }, 'Save role');
        box.appendChild(h('div', { 'class': 'xhead2' }, h('h2', null, 'IT role'), h('a', { href: '#/itroles', 'class': 'btn sec sm' }, 'Edit roles')));
        box.appendChild(h('p', { 'class': 'sub' }, 'Letters for this employee use the responsibilities, skills and handover list of the role.'));
        box.appendChild(h('div', { 'class': 'row2' }, sel, save));
        if (cur) {
          box.appendChild(h('p', null, h('b', null, cur.name), ' · ', cur.family, cur.min_years ? ' · from ' + cur.min_years + (cur.min_years === 1 ? ' year' : ' years') : ''));
          box.appendChild(h('p', { 'class': 'sub' }, cur.summary));
          box.appendChild(h('details', null, h('summary', null, 'Responsibilities (' + cur.responsibilities.length + ') and handover (' + cur.handover.length + ')'), h('ul', null, cur.responsibilities.map(function (x) { return h('li', null, x); })), h('b', null, 'Handover'), h('ul', null, cur.handover.map(function (x) { return h('li', null, x); }))));
        } else box.appendChild(h('p', { 'class': 'sub' }, 'No role matches the designation "' + (data.case.designation || '') + '". Pick one above so letters carry the role details.'));
      }
      api('GET', '/exit/roles').then(function (r) { paint(r.roles); }).catch(function () { box.appendChild(h('p', { 'class': 'sub' }, 'Roles could not be loaded.')); });
      return box;
    }
    function noticeCard() {
      var A = data.access || {}, N = A.notice, c = data.case, can_ = can('exit.manage');
      var fmtd = function (d) { return d ? new Date(String(d).slice(0, 10) + 'T00:00:00Z').toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }) : '—'; };
      var state = A.closed ? ['Dashboard locked', 'bad'] : N ? [A.in_notice ? 'In notice period' : 'Notice issued', 'ok'] : ['No notice issued', 'warn'];
      var rows = [];
      if (N) rows.push(h('div', { 'class': 'xkvs' }, item('Notice issued on', fmtd(N.issued_on)), item('Notice period', N.days + ' days'), item('Starts', fmtd(N.start)), item('Last working day', fmtd(N.last_working_day)), item('Dashboard open until', fmtd(A.until)), item('Days left', A.days_left == null ? '—' : A.days_left < 0 ? 'Left the company' : String(A.days_left))));
      else rows.push(h('p', { 'class': 'hint' }, 'The employee dashboard is open. Issue a notice period to set the last working day. The dashboard locks automatically after it.'));
      if (N && N.note) rows.push(h('p', { 'class': 'hint' }, 'Note: ' + N.note));
      (data.notice_requests || []).forEach(function (rq) {
        var box_ = h('div', { 'class': 'pnx ' + (rq.status === 'pending' ? 'warn' : rq.status === 'approved' ? 'ok' : 'bad') }, h('span', { 'class': 'pnd' }), h('div', null, h('b', null, 'Extension to ' + fmtd(rq.new_date) + ' (' + rq.status + ')'), h('p', null, rq.requested_by + ': ' + rq.reason + (rq.decision_note ? ' Decision note: ' + rq.decision_note : ''))));
        rows.push(box_);
        if (rq.status === 'pending' && can_) {
          var nt = h('input', { type: 'text', maxlength: 300, placeholder: 'Note (needed to reject)', 'aria-label': 'Decision note' });
          var decide = function (d) { api('POST', '/exit/notice-requests/' + rq.id + '/decision', { decision: d, note: nt.value }).then(function () { return api('GET', base); }).then(function (r) { data = r; paint(); toast(d === 'approve' ? 'Extended' : 'Rejected'); }).catch(fail); };
          rows.push(h('div', { 'class': 'idform' }, h('label', null, 'Note', nt), h('button', { type: 'button', onclick: function () { decide('approve'); } }, 'Approve extension'), h('button', { type: 'button', 'class': 'danger sm', onclick: function () { decide('reject'); } }, 'Reject')));
        }
      });
      var days = h('input', { type: 'number', min: 0, max: 365, value: N ? N.days : (data.registration.values.notice_period_days || 30), 'aria-label': 'Notice days', style: 'width:90px' });
      var start = h('input', { type: 'date', value: N ? String(N.start).slice(0, 10) : new Date().toISOString().slice(0, 10), 'aria-label': 'Notice start date' });
      var lwd = h('input', { type: 'date', value: N ? String(N.last_working_day).slice(0, 10) : '', 'aria-label': 'Last working day' });
      var note = h('input', { type: 'text', maxlength: 300, placeholder: 'Note (optional)', value: N ? N.note : '', 'aria-label': 'Note' });
      var ext = h('input', { type: 'date', value: A.extended ? A.until : '', 'aria-label': 'Keep dashboard open until' });
      if (can_) {
        rows.push(h('div', { 'class': 'idform' }, h('label', null, 'Notice days', days), h('label', null, 'Starts on', start), h('label', null, 'Last working day (blank = start + days)', lwd), h('label', null, 'Note', note),
          h('button', { type: 'button', onclick: function () { api('POST', base + '/notice', { notice_days: days.value, start_date: start.value, last_working_day: lwd.value, note: note.value }).then(function (r) { data = r; paint(); toast('Notice period saved'); }).catch(fail); } }, N ? 'Update notice' : 'Issue notice')));
        if (N) rows.push(h('div', { 'class': 'idform' }, h('label', null, 'Keep dashboard open until', ext), h('button', { type: 'button', 'class': 'sec sm', onclick: function () { api('PUT', base + '/access', { access_until: ext.value || null }).then(function (r) { data = r; paint(); toast(ext.value ? 'Access extended' : 'Back to the standard date'); }).catch(fail); } }, 'Save access date'),
          h('button', { type: 'button', 'class': 'danger sm', onclick: function () { confirmBox('Withdraw the notice?', 'The last working day is cleared and the dashboard stays open.', 'Withdraw').then(function (y) { if (y) api('DELETE', base + '/notice').then(function (r) { data = r; paint(); toast('Notice withdrawn'); }).catch(fail); }); } }, 'Withdraw notice')));
      }
      return h('div', { 'class': 'card noprint' }, h('div', { 'class': 'pc-h' }, h('div', null, h('h2', { style: 'border:0;padding:0;margin:0' }, 'Notice period'), h('p', { 'class': 'sub', style: 'margin:2px 0 0' }, 'The dashboard stays open while the employee is working and locks after the last working day')), h('span', { 'class': 'regbadge ' + state[1] }, state[0])), rows);
    }
    function overview() {
      var d = data, c = d.case, v = d.registration.values, s = stats();
      if (d.registration.status === 'none') {
        return h('div', null, portalCard(), roleCard(), h('div', { 'class': 'card xempty' }, h('div', { 'class': 'xe-ico' }, xicon('M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h5', 30, '#14407a')),
          h('h2', { style: 'border:0;padding:0;margin:0 0 6px' }, 'Start with the exit registration'),
          h('p', { 'class': 'sub', style: 'max-width:520px;margin:0 auto 18px' }, 'Fill in the registration form once. Your last working day sets every document deadline, and your PAN, UAN and bank details are shown next to the documents that need them.'),
          h('a', { 'class': 'btn', href: '#/exit/' + eid + '/registration' }, 'Open registration form')));
      }
      var ini = (c.employee_name || '?').trim().split(/\s+/).slice(0, 2).map(function (x) { return x[0]; }).join('').toUpperCase();
      var record = h('div', { 'class': 'card' }, h('h2', null, 'Employee record'),
        h('div', { 'class': 'kvs flat' }, item('Employee code', c.employee_id), item('Department', v.department), item('Employment type', v.employment_type), item('Reporting manager', v.reporting_manager),
          item('Work location', [v.work_location, v.work_mode].filter(Boolean).join(' · ')), item('Client or project', v.client_project), item('Joined', dshort(c.joining_date)), item('Resigned', dshort(c.resignation_date)),
          item('Last working day', c.last_working_day ? dshort(c.last_working_day) : ''), item('Tenure', d.tenure && d.tenure.text), item('Notice', v.notice_period_days !== '' && v.notice_period_days != null ? plural(v.notice_period_days, 'day') + (v.notice_option ? ' · ' + v.notice_option : '') : ''), item('Reason for leaving', v.reason)));
      var prog = h('div', { 'class': 'card xprog' }, ring(s.pct, 'overall'), h('div', { 'class': 'xstats' },
        h('div', null, h('b', null, s.reg ? 'Done' : 'Open'), h('span', null, 'registration')), h('div', null, h('b', null, s.clrDone + ' of ' + d.clearance.length), h('span', null, 'cleared')),
        h('div', null, h('b', null, s.docsDone + ' of ' + d.docs.length), h('span', null, 'documents verified')), h('div', { 'class': s.late.length ? 'warn' : '' }, h('b', null, s.late.length), h('span', null, 'overdue'))));
      return h('div', null, banner(), portalCard(), roleCard(), noticeCard(), receipt(), h('div', { 'class': 'xgrid2' }, record, prog), h('div', { 'class': 'xgrid2 b' }, attention(s), keyDates()));
    }
    function attention(s) {
      var d = data, rows = [];
      function row(text, sub, label, fn, tone) { rows.push(h('li', { 'class': tone || '' }, h('span', { 'class': 'tdot' }), h('div', null, h('b', null, text), sub ? h('small', null, sub) : null), label ? h('button', { 'class': 'sec sm', onclick: fn }, label) : null)); }
      var go = function (t) { return function () { location.hash = '#/exit/' + eid + '/' + t; }; };
      if (!s.reg) row('Submit the exit registration', 'Deadlines and document details depend on it.', 'Open form', go('registration'), 'late');
      s.late.slice(0, 4).forEach(function (x) { row(x.title, 'Overdue by ' + plural(-dayDiff(x.due), 'day') + ' · issued by ' + x.issuer, 'Open', function () { open[x.key] = true; go('documents')(); }, 'late'); });
      if (s.late.length > 4) row(plural(s.late.length - 4, 'more document') + ' overdue', '', 'View all', go('documents'), 'late');
      d.docs.filter(function (x) { return x.due && DONE_DOC.indexOf(x.status) < 0 && dayDiff(x.due) >= 0 && dayDiff(x.due) <= 14; }).slice(0, 3).forEach(function (x) { row(x.title, 'Due in ' + plural(dayDiff(x.due), 'day'), 'Open', function () { open[x.key] = true; go('documents')(); }, 'soon'); });
      var rec = d.docs.filter(function (x) { return x.status === 'received'; }).length;
      if (rec) row(plural(rec, 'document') + ' received, not verified yet', 'Tick the key details, then mark each as verified.', 'Review', go('documents'));
      var g = d.docs.filter(function (x) { return x.key === 'gratuity'; })[0];
      if (g && g.not_eligible && g.status !== 'na') row('Gratuity does not apply yet', 'Service is ' + d.tenure.text + '. It needs 5 years.', 'Mark not applicable', function () { api('PUT', base + '/docs/gratuity', { status: 'na', received_on: '', reference: g.reference, notes: g.notes, checks: g.checks }).then(function () { return api('GET', '/exit'); }).then(function (r) { data = r; paint(); toast('Gratuity marked not applicable'); }).catch(fail); });
      var open2 = d.clearance.filter(function (x) { return x.status === 'pending'; }).length;
      if (open2 && d.case.last_working_day && dayDiff(d.case.last_working_day) <= 14) row(plural(open2, 'clearance item') + ' still open', dayDiff(d.case.last_working_day) < 0 ? 'The last working day has passed.' : 'Last day is in ' + plural(Math.max(dayDiff(d.case.last_working_day), 0), 'day') + '.', 'Open', go('clearance'), 'soon');
      return h('div', { 'class': 'card' }, h('h2', null, 'Needs attention'), rows.length ? h('ul', { 'class': 'xattn' }, rows) : h('div', { 'class': 'empty' }, 'Nothing needs attention right now.'));
    }
    function keyDates() {
      var c = data.case, ev = [];
      function e(l, iso, note) { if (iso) ev.push({ l: l, iso: iso, note: note }); }
      e('Joined', c.joining_date); e('Resigned', c.resignation_date); e('Last working day', c.last_working_day);
      if (c.last_working_day) { e('Provident fund withdrawal opens', addDays(c.last_working_day, 60), 'Two months after leaving'); var f = data.docs.filter(function (x) { return x.key === 'form-16'; })[0]; e('Form 16 due', f && f.due); }
      ev.sort(function (a, b) { return a.iso < b.iso ? -1 : 1; });
      return h('div', { 'class': 'card' }, h('h2', null, 'Key dates'), ev.length ? h('ol', { 'class': 'xtl' }, ev.map(function (x) {
        var n = dayDiff(x.iso);
        return h('li', { 'class': n <= 0 ? 'past' : '' }, h('span', { 'class': 'tdot' }), h('div', null, h('b', null, x.l), h('small', null, dshort(x.iso) + (x.note ? ' · ' + x.note : ''))), h('span', { 'class': 'tin' }, n === 0 ? 'Today' : n > 0 ? 'In ' + plural(n, 'day') : ''));
      })) : h('div', { 'class': 'empty' }, 'Dates appear after you register.'));
    }

    // ----- registration form
    function registration() {
      var d = data, v = d.registration.values, errs = {}, wrap = h('form', { 'class': 'xform', novalidate: true, onsubmit: function (e) { e.preventDefault(); } });
      inputs = {};
      var sticky = h('div', { 'class': 'xsticky noprint' }), msg = h('span', { 'class': 'xmsg' });
      function readAll() { var o = {}; Object.keys(inputs).forEach(function (k) { var i = inputs[k]; o[k] = i.type === 'checkbox' ? i.checked : i.value; }); return o; }
      function requiredCount() { var t = 0, ok = 0, cur = readAll(); d.form.forEach(function (s) { s.fields.forEach(function (f) { if (!f.required) return; t++; var x = cur[f.key]; if (f.type === 'checkbox' ? x : (x !== '' && x != null)) ok++; }); }); return [ok, t]; }
      function refreshMsg() { var c = requiredCount(); msg.textContent = c[0] + ' of ' + c[1] + ' required fields complete'; msg.className = 'xmsg' + (c[0] === c[1] ? ' full' : ''); }
      function showErrors(e) {
        Object.keys(inputs).forEach(function (k) { var w = inputs[k].closest('.fld'); if (!w) return; w.classList.toggle('bad', !!e[k]); var m = w.querySelector('.ferr'); if (m) m.textContent = e[k] || ''; });
        var first = Object.keys(e)[0]; if (first && inputs[first]) { inputs[first].scrollIntoView({ block: 'center', behavior: 'smooth' }); inputs[first].focus({ preventScroll: true }); }
      }
      d.form.forEach(function (sec, si) {
        var grid = h('div', { 'class': 'fgrid' });
        sec.fields.forEach(function (f) {
          var inp, val = v[f.key];
          if (f.type === 'select') { inp = h('select', { id: 'f-' + f.key }, [h('option', { value: '' }, 'Select')].concat(f.options.map(function (o) { return h('option', { value: o }, o); }))); inp.value = val || ''; }
          else if (f.type === 'multi') {
            var boxes = f.options.map(function (o) { var cb = h('input', { type: 'checkbox', value: o }); cb.checked = Array.isArray(val) && val.indexOf(o) > -1; cb.addEventListener('change', refreshMsg); return cb; });
            inp = h('div', { 'class': 'multi', id: 'f-' + f.key, role: 'group', 'aria-label': f.label }, boxes.map(function (cb) { return h('label', null, cb, h('span', null, cb.value)); }));
            Object.defineProperty(inp, 'value', { get: function () { return boxes.filter(function (b) { return b.checked; }).map(function (b) { return b.value; }); }, configurable: true });
          }
          else if (f.type === 'textarea') inp = h('textarea', { id: 'f-' + f.key, rows: 3, maxlength: f.max }, val || '');
          else if (f.type === 'checkbox') { inp = h('input', { type: 'checkbox', id: 'f-' + f.key }); inp.checked = !!val; }
          else { inp = h('input', { type: f.type === 'number' ? 'number' : f.type, id: 'f-' + f.key, value: val == null ? '' : val, maxlength: f.max, min: f.min, autocomplete: 'off', spellcheck: 'false' }); if (f.upper) inp.style.textTransform = 'uppercase'; }
          inputs[f.key] = inp;
          inp.addEventListener('input', refreshMsg); inp.addEventListener('change', refreshMsg);
          var wrapEl;
          if (f.type === 'checkbox') wrapEl = h('div', { 'class': 'fld full fchk' }, h('label', { 'for': 'f-' + f.key }, inp, h('span', null, f.label)), h('span', { 'class': 'ferr', role: 'alert' }));
          else wrapEl = h('div', { 'class': 'fld' + (f.full ? ' full' : '') }, h('label', { 'for': 'f-' + f.key }, f.label, f.required ? h('i', { 'class': 'req', 'aria-hidden': 'true' }, ' *') : h('em', null, ' optional')), inp, f.hint ? h('small', { 'class': 'fhint' }, f.hint) : null, h('span', { 'class': 'ferr', role: 'alert' }));
          grid.appendChild(wrapEl);
        });
        wrap.appendChild(h('section', { 'class': 'card fsec' }, h('div', { 'class': 'fhead' }, h('span', { 'class': 'fno' }, String.fromCharCode(65 + si)), h('div', null, h('h2', null, sec.title), h('p', null, sec.desc))), grid));
      });
      var submitted = d.registration.status === 'submitted';
      function save(submit) {
        var b = readAll(), btn = submit ? sbtn : dbtn; btn.disabled = true;
        api('PUT', base + '/registration', { values: b, submit: submit }).then(function (r) {
          data = r; showErrors({});
          if (submit) { toast('Registration ' + (submitted ? 'updated' : 'submitted') + ': ' + r.registration.number); location.hash = '#/exit/' + eid + '/overview'; if (tab === 'overview') paint(); } else { toast('Draft saved'); paint(); }
        }).catch(function (e) { btn.disabled = false; if (e.data && e.data.errors) { showErrors(e.data.errors); toast(e.message, true); } else fail(e); });
      }
      var dbtn = h('button', { 'class': 'sec', type: 'button', onclick: function () { save(false); } }, 'Save draft');
      var sbtn = h('button', { type: 'button', onclick: function () { save(true); } }, submitted ? 'Update registration' : 'Submit registration');
      sticky.appendChild(h('div', { 'class': 'xsin' }, h('div', null, msg, submitted ? h('small', null, 'Submitted ' + fmt(d.registration.submitted_at) + ' · ' + d.registration.number) : h('small', null, 'Only the last 4 digits of the account and Aadhaar are stored.')), h('div', { 'class': 'xbtns' }, dbtn, sbtn)));
      var out = h('div', null, h('div', { 'class': 'banner' + (submitted ? ' ok' : '') }, xicon(submitted ? 'M5 12.5l4.5 4.5L19 7.5' : 'M12 8v5M12 17h.01M3 12a9 9 0 1018 0 9 9 0 00-18 0', 18), h('div', null, h('b', null, submitted ? 'Registration ' + d.registration.number : 'Exit registration form'), h('span', null, submitted ? 'You can still correct a detail and choose Update registration.' : 'Fields marked * are required to submit. Save a draft at any time.'))), (submitted ? receipt() : null), wrap, sticky);
      setTimeout(refreshMsg, 0);
      return out;
    }

    // ----- printable form
    function printForm() {
      var d = data, v = d.registration.values, c = d.case, sheet = h('div', { 'class': 'sheet' });
      function tbl(sec) {
        var rows = sec.fields.filter(function (f) { return f.type !== 'checkbox'; }).map(function (f) { var x = v[f.key]; if (f.key === 'signed_name' || f.key === 'signed_date') return null; if (f.type === 'date') x = x ? dshort(x) : ''; if (Array.isArray(x)) x = x.join(', '); return h('tr', null, h('th', null, f.label.replace(' (optional)', '')), h('td', null, x === '' || x == null ? '—' : String(x))); });
        return h('div', { 'class': 'sh-sec' }, h('h3', null, sec.title), h('table', null, rows));
      }
      sheet.appendChild(h('div', { 'class': 'sh-head' }, h('div', { 'class': 'sh-logo' }, 'I3'), h('div', null, h('b', null, c.company || 'I3 Mitrakosh Infotech Private Limited'), h('span', null, 'Human Resources')), h('div', { 'class': 'sh-no' }, h('b', null, d.registration.number || 'Draft'), h('span', null, d.registration.submitted_at ? 'Submitted ' + dshort(String(d.registration.submitted_at).slice(0, 10)) : 'Not submitted'))));
      var nn = d.registration.numbers || {};
      if (nn.registration) sheet.appendChild(h('div', { 'class': 'sh-bc right' }, barcodeSvg(nn.registration, 44)));
      if (nn.registration) sheet.appendChild(h('table', { 'class': 'sh-ids' }, h('tr', null, [['Application / Registration no.', nn.registration], ['ID no.', nn.id]].map(function (x) { return h('td', null, h('small', null, x[0]), h('b', null, x[1])); }))));
      sheet.appendChild(h('h2', { 'class': 'sh-title' }, 'Employee Exit Registration Form'));
      d.form.filter(function (s) { return s.id !== 'declaration'; }).forEach(function (s) { sheet.appendChild(tbl(s)); });
      var decl = d.form.filter(function (s) { return s.id === 'declaration'; })[0];
      sheet.appendChild(h('div', { 'class': 'sh-sec' }, h('h3', null, 'Declaration'), h('ul', { 'class': 'sh-decl' }, decl.fields.filter(function (f) { return f.type === 'checkbox'; }).map(function (f) { return h('li', null, h('span', null, v[f.key] ? '☑' : '☐'), f.label); }))));
      sheet.appendChild(h('div', { 'class': 'sh-sign' }, [['Employee', v.signed_name ? v.signed_name : '', v.signed_date ? dshort(v.signed_date) : ''], ['Reporting manager', v.reporting_manager || '', ''], ['HR', v.hr_contact || '', '']].map(function (x) {
        return h('div', null, h('div', { 'class': 'sline' }, x[0] === 'Employee' ? x[1] : ''), h('b', null, x[0]), h('span', null, x[1] && x[0] !== 'Employee' ? x[1] : ''), h('small', null, x[2] ? 'Date: ' + x[2] : 'Date:'));
      })));
      sheet.appendChild(h('p', { 'class': 'sh-foot' }, 'Generated on ' + dshort(today()) + ' from the website admin. The employee signature above is typed and dated by the employee.'));
      printSheet(sheet);
    }

    // ----- documents
    function visible(d) {
      var q = filter.q.toLowerCase();
      if (filter.cat && d.cat !== filter.cat) return false;
      if (filter.status === 'pending' ? ['verified', 'na'].indexOf(d.status) > -1 : filter.status && d.status !== filter.status) return false;
      return !q || (d.title + ' ' + d.purpose + ' ' + d.notes + ' ' + d.reference + ' ' + d.issuer).toLowerCase().indexOf(q) > -1;
    }
    function requestEmail(d) {
      var c = data.case, v = data.registration.values, lwd = c.last_working_day ? dshort(c.last_working_day) : 'my last working day';
      var subject = 'Request for ' + d.title + ' – ' + (c.employee_name || 'Employee') + (c.employee_id ? ' (' + c.employee_id + ')' : '');
      var text = 'Hi ' + (v.hr_contact || 'HR team') + ',\n\nI am leaving the company and my last working day is ' + lwd + '. Please share my ' + d.title.toLowerCase() + '. ' + d.purpose + '\n\n' +
        'Employee code: ' + (c.employee_id || '—') + '\nDesignation: ' + (c.designation || '—') + '\n' + (d.due ? 'Needed by: ' + dshort(d.due) + '\n' : '') + '\nPlease let me know if anything else is needed from my side.\n\nThank you,\n' + (c.employee_name || '');
      var ta = h('textarea', { rows: 12, readonly: true }, text), m;
      m = modal('Request email: ' + d.title, h('div', null, h('p', { 'class': 'hint' }, 'To: ' + (d.issuer || 'HR')), h('label', { 'class': 'f' }, 'Subject', h('input', { value: subject, readonly: true })), h('label', { 'class': 'f' }, 'Message', ta)),
        [h('button', { 'class': 'sec', onclick: function () { m.close(); } }, 'Close'),
          h('button', { 'class': 'sec', onclick: function () { location.href = 'mailto:?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(text); } }, 'Open in email app'),
          h('button', { onclick: function () { ta.select(); (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(function () { toast('Copied'); }, function () { document.execCommand('copy'); toast('Copied'); }); } }, 'Copy message')], true);
    }
    function docCard(d) {
      var isOpen = !!open[d.key], saveTimer, flag = h('span', { 'class': 'saved noprint' });
      var el = h('article', { 'class': 'xdoc s-' + d.status + (isOpen ? ' open' : ''), id: 'doc-' + d.key });
      var sel = h('select', { 'class': 'xstat s-' + d.status, 'aria-label': 'Status of ' + d.title, onclick: function (e) { e.stopPropagation(); } }, Object.keys(XST).map(function (k) { return h('option', { value: k, selected: k === d.status }, XST[k]); }));
      var rec = h('input', { type: 'date', value: d.received_on }), ref = h('input', { type: 'text', value: d.reference, maxlength: 120, placeholder: 'Reference or letter number' }), nt = h('textarea', { rows: 2, placeholder: 'Who you spoke to, what is pending' }, d.notes);
      var prog = h('span', { 'class': 'cprog' });
      function pr() { prog.textContent = d.checks.filter(Boolean).length + ' of ' + d.checks.length + ' checked'; }
      function commit() {
        d.status = sel.value; d.received_on = rec.value; d.reference = ref.value; d.notes = nt.value; flag.textContent = 'Saving…';
        api('PUT', base + '/docs/' + d.key, { status: d.status, received_on: d.received_on, reference: d.reference, notes: d.notes, checks: d.checks }).then(function () { flag.textContent = 'Saved'; setTimeout(function () { flag.textContent = ''; }, 1800); }).catch(function (e) { flag.textContent = ''; fail(e); });
      }
      function later() { clearTimeout(saveTimer); flag.textContent = 'Typing…'; saveTimer = setTimeout(commit, 700); }
      var dueSlot = h('span', null, dueBadge(d));
      function refreshCard() { el.className = 'xdoc s-' + d.status + (open[d.key] ? ' open' : ''); sel.className = 'xstat s-' + d.status; clear(dueSlot); dueSlot.appendChild(dueBadge(d)); }
      sel.addEventListener('change', function () {
        if ((sel.value === 'received' || sel.value === 'verified') && !rec.value) rec.value = today();
        if (sel.value === 'verified' && d.checks.some(function (x) { return !x; })) toast('Some details are not ticked yet. Check them before you rely on this document.', true);
        commit(); refreshCard(); refreshTabs();
      });
      rec.addEventListener('change', commit); [ref, nt].forEach(function (i) { i.addEventListener('input', later); });
      var toggle = h('button', { 'class': 'xtoggle', 'aria-expanded': String(isOpen), 'aria-label': 'Show details for ' + d.title, onclick: function () { open[d.key] = !open[d.key]; toggle.setAttribute('aria-expanded', String(open[d.key])); refreshCard(); } });
      toggle.appendChild(xicon('M6 9l6 6 6-6', 18));
      var checks = h('ul', { 'class': 'xchecks' }, d.check_labels.map(function (lab, i) { var cb = h('input', { type: 'checkbox', checked: d.checks[i] || null }); cb.addEventListener('change', function () { d.checks[i] = cb.checked; pr(); commit(); }); return h('li', null, h('label', null, cb, h('span', null, lab))); }));
      pr();
      el.appendChild(h('header', { 'class': 'xrow', onclick: function (e) { if (e.target.closest('select,button,input')) return; toggle.click(); } },
        h('span', { 'class': 'xno' }, String(d.no).padStart(2, '0')),
        h('div', { 'class': 'xtitle' }, h('h3', null, d.title), h('p', null, d.purpose), h('small', null, 'Issued by ' + d.issuer + ' · ' + d.cat_label)),
        dueSlot, sel, toggle));
      el.appendChild(h('div', { 'class': 'xbody' },
        h('div', null, h('h4', null, 'When to collect'), h('p', { 'class': 'xwhen' }, d.when), d.optional ? h('p', { 'class': 'hint' }, d.optional) : null,
          d.facts.length ? [h('h4', null, 'From the registration'), h('dl', { 'class': 'xfacts' }, d.facts.map(function (f) { return [h('dt', null, f.label), h('dd', null, f.value)]; }))] : null,
          h('h4', null, 'Key details to check ', prog), checks),
        h('div', null, h('h4', null, 'Record'), h('label', { 'class': 'f' }, 'Received on', rec), h('label', { 'class': 'f' }, 'Reference', ref), h('label', { 'class': 'f' }, 'Notes', nt),
          h('div', { 'class': 'xact noprint' }, h('div', { 'class': 'xacts' }, h('button', { 'class': 'sec sm', onclick: function () { requestEmail(d); } }, 'Draft request email'), ['relieving-letter', 'experience-letter', 'no-dues', 'fnf-settlement'].indexOf(d.key) > -1 ? h('button', { 'class': 'sec sm', onclick: function () { letter(d.key === 'fnf-settlement' ? 'fnf' : d.key); } }, 'Preview template') : null), flag))));
      return el;
    }
    function refreshTabs() { var old = root.querySelector('.xtabs'), st = root.querySelector('.stepper'), nu = tabsBar(), ns = stepper(); if (old) old.replaceWith(nu); if (st) st.replaceWith(ns); }
    function documents() {
      var wrap = h('div', null), list = h('div', { 'class': 'xlist' }), tools = h('div', { 'class': 'xtools noprint' });
      function drawList() { clear(list); var rows = data.docs.filter(visible); if (!rows.length) list.appendChild(h('div', { 'class': 'empty' }, 'No documents match. Clear the search or filters.')); rows.forEach(function (d) { list.appendChild(docCard(d)); }); }
      function drawTools() {
        clear(tools);
        var search = h('input', { type: 'search', placeholder: 'Search documents', value: filter.q, 'aria-label': 'Search documents', oninput: function () { filter.q = search.value; drawList(); } });
        var chips = h('div', { 'class': 'chips' }, [['', 'All']].concat(Object.keys(data.categories).map(function (k) { return [k, data.categories[k]]; })).map(function (c) { return h('button', { 'class': 'chip' + (filter.cat === c[0] ? ' on' : ''), onclick: function () { filter.cat = c[0]; drawTools(); drawList(); } }, c[1]); }));
        var st = h('select', { 'aria-label': 'Filter by status', onchange: function () { filter.status = st.value; drawList(); } }, [['', 'Any status'], ['pending', 'Still to do']].concat(Object.keys(XST).map(function (k) { return [k, XST[k]]; })).map(function (o) { return h('option', { value: o[0], selected: o[0] === filter.status }, o[1]); }));
        tools.appendChild(h('div', { 'class': 'xbar' }, search, st, h('button', { 'class': 'sec', onclick: exportCsv }, 'Export CSV'), h('button', { 'class': 'sec', onclick: function () { data.docs.forEach(function (d) { open[d.key] = true; }); drawList(); setTimeout(function () { window.print(); }, 150); } }, 'Print checklist')));
        tools.appendChild(chips);
      }
      drawTools(); drawList(); wrap.appendChild(tools); wrap.appendChild(list);
      var hit = Object.keys(open).filter(function (k) { return open[k]; })[0]; if (hit) setTimeout(function () { var n = document.getElementById('doc-' + hit); if (n) n.scrollIntoView({ block: 'center' }); }, 80);
      return wrap;
    }
    function exportCsv() {
      var safe = function (v) { v = String(v == null ? '' : v); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; };
      var rows = [['No', 'Document', 'Issued by', 'Category', 'Status', 'Target date', 'Received on', 'Reference', 'Checked', 'Notes']].concat(data.docs.map(function (d) { return [d.no, d.title, d.issuer, d.cat_label, XST[d.status], d.due || '', d.received_on, d.reference, d.checks.filter(Boolean).length + '/' + d.checks.length, d.notes]; }));
      var blob = new Blob([rows.map(function (r) { return r.map(safe).join(','); }).join('\r\n')], { type: 'text/csv' });
      var a = h('a', { href: URL.createObjectURL(blob), download: 'exit-documents.csv' }); document.body.appendChild(a); a.click(); a.remove();
    }

    // ----- clearance
    function clearance() {
      var d = data, done = d.clearance.filter(function (x) { return x.status !== 'pending'; }).length, pct = Math.round(done * 100 / d.clearance.length), owners = [];
      d.clearance.forEach(function (x) { if (owners.indexOf(x.owner) < 0) owners.push(x.owner); });
      var wrap = h('div', null, h('div', { 'class': 'card xclrhead' }, h('div', null, h('h2', { style: 'border:0;padding:0;margin:0' }, 'Clearance sign-off'), h('p', { 'class': 'sub', style: 'margin:4px 0 0' }, 'Each department confirms that assets are returned and access is removed. The no dues certificate depends on this list.')),
        h('div', { 'class': 'xbar2' }, h('b', null, done + ' of ' + d.clearance.length + ' signed off'), h('span', { 'class': 'pbar' }, h('i', { style: 'width:' + pct + '%' })))));
      owners.forEach(function (o) {
        var items = d.clearance.filter(function (x) { return x.owner === o; }), n = items.filter(function (x) { return x.status !== 'pending'; }).length;
        wrap.appendChild(h('div', { 'class': 'card xclr' }, h('div', { 'class': 'xclrt' }, h('div', { 'class': 'xo' }, h('span', { 'class': 'oav' }, o[0]), h('h3', null, o)), h('span', { 'class': 'pill ' + (n === items.length ? 'ok' : '') }, n + ' of ' + items.length)),
          items.map(function (it) { return clrRow(it); })));
      });
      return wrap;
    }
    function clrRow(it) {
      var row = h('div', { 'class': 's-' + it.status + ' xcr' }), when = h('input', { type: 'date', value: it.cleared_on, 'aria-label': 'Date cleared for ' + it.title }), rem = h('input', { type: 'text', value: it.remarks, maxlength: 500, placeholder: 'Remarks', 'aria-label': 'Remarks for ' + it.title }), t;
      function save(repaint) { it.cleared_on = when.value; it.remarks = rem.value; api('PUT', base + '/clearance/' + it.key, { status: it.status, cleared_on: it.cleared_on, remarks: it.remarks }).then(function () { if (repaint === true) paint(); else refreshTabs(); }).catch(fail); }
      function setStatus(s) { it.status = s; if (s !== 'pending' && !when.value) when.value = today(); if (s === 'pending') when.value = ''; save(true); row.className = 's-' + s + ' xcr'; data.clearance.forEach(function (x) { if (x.key === it.key) { x.status = s; x.cleared_on = when.value; } }); segs.forEach(function (b) { b[1].setAttribute('aria-pressed', String(b[0] === s)); }); }
      var segs = [['pending', 'Pending'], ['cleared', 'Cleared'], ['na', 'N/A']].map(function (x) { return [x[0], h('button', { type: 'button', 'class': 'seg k-' + x[0], 'aria-pressed': String(it.status === x[0]), onclick: function () { setStatus(x[0]); } }, x[1])]; });
      when.addEventListener('change', function () { save(); }); rem.addEventListener('input', function () { clearTimeout(t); t = setTimeout(function () { save(); }, 700); });
      row.appendChild(h('div', { 'class': 'xcrt' }, h('b', null, it.title, it.held === true ? h('span', { 'class': 'held' }, 'Held by employee') : it.held === false ? h('span', { 'class': 'held no' }, 'Not issued') : null), h('small', null, it.detail), it.updated_by && it.status !== 'pending' ? h('small', { 'class': 'by' }, 'Signed off by ' + it.updated_by) : null));
      row.appendChild(h('div', { 'class': 'segs', role: 'group', 'aria-label': 'Status of ' + it.title }, segs.map(function (x) { return x[1]; })));
      row.appendChild(when); row.appendChild(rem);
      return row;
    }


    // ----- employee file
    var FST = [['pending', 'Pending'], ['ready', 'Ready'], ['taken', 'Taken'], ['na', 'N/A']];
    function fileUrl(k) { return '/api/admin' + base + '/file/' + k + '/attachment'; }
    function fileCounts() {
      var c = { pending: 0, ready: 0, taken: 0, na: 0 }; data.file.items.forEach(function (x) { c[x.status]++; }); return c;
    }
    function printFileStatement() {
      var n = data.registration.numbers || {}, sh = sheetBase('Employee File Statement', n.id || 'Employee file', false), items = data.file.items, groups = data.file.groups;
      sh.appendChild(h('p', { 'class': 'lp' }, data.case.employee_name + ' (' + (data.case.employee_id || '') + ') · ' + (data.case.designation || '')));
      Object.keys(groups).forEach(function (g) {
        sh.appendChild(h('table', { 'class': 'lt' }, h('tr', null, [groups[g], 'Status', 'Ready on', 'Taken on', 'Reference'].map(function (x) { return h('th', null, x); })),
          items.filter(function (i) { return i.group === g; }).map(function (i) { return h('tr', null, h('td', null, i.title), h('td', null, i.status === 'taken' ? 'Taken' : i.status === 'ready' ? 'Ready, not collected' : i.status === 'na' ? 'Not applicable' : 'Pending'), h('td', null, i.ready_on ? dshort(i.ready_on) : ''), h('td', null, i.taken_on ? dshort(i.taken_on) : ''), h('td', null, i.reference)); })));
      });
      var c = fileCounts(); sh.appendChild(h('p', { 'class': 'lp small' }, c.taken + ' taken, ' + c.ready + ' ready to collect, ' + c.pending + ' still pending. Printed on ' + dshort(today()) + '.'));
      sh.appendChild(sign('HR representative', '')); printSheet(sh);
    }
    function printSlip(it) {
      var n = data.registration.numbers || {}, sh = sheetBase('Document Handover Slip', 'Ref: ' + (n.id || '—') + '/' + it.key.toUpperCase().slice(0, 8), false);
      sh.appendChild(h('table', { 'class': 'lt kv2' }, [['Employee', data.case.employee_name + ' (' + (data.case.employee_id || '') + ')'], ['Document', it.title], ['Status', it.status === 'taken' ? 'Handed over' : 'Ready for collection'], ['Reference', it.reference], ['Ready on', it.ready_on ? dshort(it.ready_on) : ''], ['Handed over on', it.taken_on ? dshort(it.taken_on) : '']].map(function (r) { return h('tr', null, h('th', null, r[0]), h('td', null, r[1])); })));
      sh.appendChild(h('p', { 'class': 'lp' }, 'I confirm that I have received the document named above.'));
      sh.appendChild(sign('Employee signature', data.case.employee_name)); sh.appendChild(sign('HR representative', '')); printSheet(sh);
    }
    function mailDialog(it) {
      var to = h('input', { type: 'email', value: data.registration.values.personal_email || '', placeholder: 'name@example.com', maxlength: 200, 'aria-label': 'Send to' });
      var msg = h('textarea', { rows: 5, maxlength: 1500, 'aria-label': 'Message' }); msg.value = 'Please find your ' + it.title.toLowerCase() + (it.attachment ? ' attached.' : ' ready for collection from HR.') + '\nKeep it safe for your records.';
      var m;
      function mailto() { location.href = 'mailto:' + encodeURIComponent(to.value) + '?subject=' + encodeURIComponent(it.title + ' - ' + data.case.employee_name) + '&body=' + encodeURIComponent('Dear ' + data.case.employee_name + ',\n\n' + msg.value + '\n\nRegards,\nHuman Resources'); }
      var send = h('button', { type: 'button', onclick: function () {
        send.disabled = true;
        api('POST', base + '/file/' + it.key + '/send', { to: to.value, message: msg.value }).then(function (r) { data = r; m.close(); toast('Sent to ' + to.value); paint(); }).catch(function (e) { send.disabled = false; toast(e.message, true); });
      } }, 'Send email');
      m = modal('Send ' + it.title, h('div', { 'class': 'mailform' }, h('label', null, 'To', to), h('label', null, 'Message', msg), it.attachment ? h('p', { 'class': 'hint' }, 'Attached: ' + it.attachment.name) : h('p', { 'class': 'hint' }, 'No file attached. The email will carry the message only.')),
        [h('button', { type: 'button', 'class': 'sec', onclick: mailto }, 'Open in my mail app'), h('button', { type: 'button', 'class': 'sec', onclick: function () { m.close(); } }, 'Cancel'), send]);
    }
    function fileRow(it) {
      var ref = h('input', { type: 'text', value: it.reference, maxlength: 120, placeholder: 'Reference or note', 'aria-label': 'Reference for ' + it.title });
      var rdy = h('input', { type: 'date', value: it.ready_on, 'aria-label': 'Ready on' }), tk = h('input', { type: 'date', value: it.taken_on, 'aria-label': 'Taken on' }), t;
      function save(repaint) { it.reference = ref.value; it.ready_on = rdy.value; it.taken_on = tk.value;
        api('PUT', base + '/file/' + it.key, { status: it.status, reference: it.reference, ready_on: it.ready_on, taken_on: it.taken_on }).then(function (r) { it.ready_on = r.ready_on; it.taken_on = r.taken_on; if (repaint) paint(); }).catch(fail); }
      function setStatus(s) { it.status = s; if (s === 'pending' || s === 'na') { rdy.value = ''; tk.value = ''; } if (s === 'ready') { tk.value = ''; if (!rdy.value) rdy.value = today(); } if (s === 'taken') { if (!tk.value) tk.value = today(); if (!rdy.value) rdy.value = tk.value; } save(true); }
      rdy.addEventListener('change', function () { save(); }); tk.addEventListener('change', function () { save(); }); ref.addEventListener('input', function () { clearTimeout(t); t = setTimeout(function () { save(); }, 700); });
      var segs = FST.map(function (x) { return h('button', { type: 'button', 'class': 'seg f-' + x[0], 'aria-pressed': String(it.status === x[0]), onclick: function () { setStatus(x[0]); } }, x[1]); });
      var pick = h('input', { type: 'file', accept: '.pdf,.png,.jpg,.jpeg,.docx', 'class': 'hidden', onchange: function () {
        if (!pick.files[0]) return; var fd = new FormData(); fd.append('file', pick.files[0]);
        api('POST', base + '/file/' + it.key + '/attachment', fd).then(function (r) { data = r; toast('File attached'); paint(); }).catch(fail); } });
      var usable = it.status === 'ready' || it.status === 'taken' || !!it.attachment;
      var acts = h('div', { 'class': 'fa-row noprint' },
        it.attachment ? h('span', { 'class': 'fchip' }, xicon('M6 3h9l4 4v14H6zM14 3v5h5', 14), h('a', { href: fileUrl(it.key), target: '_blank', rel: 'noopener' }, it.attachment.name), h('button', { type: 'button', 'class': 'x', 'aria-label': 'Remove file', onclick: function () { confirmBox('Remove file', 'Remove the attached file from ' + it.title + '?', 'Remove').then(function (y) { if (y) api('DELETE', base + '/file/' + it.key + '/attachment').then(function (r) { data = r; paint(); }).catch(fail); }); } }, '×')) : null,
        h('button', { type: 'button', 'class': 'sec sm', onclick: function () { pick.click(); } }, it.attachment ? 'Replace file' : 'Attach file'), pick,
        usable ? h('button', { type: 'button', 'class': 'sec sm', onclick: function () { mailDialog(it); } }, 'Send by email') : null,
        usable ? h('button', { type: 'button', 'class': 'sec sm', onclick: function () { if (it.attachment) window.open(fileUrl(it.key), '_blank', 'noopener'); else printSlip(it); } }, it.attachment ? 'Open to print' : 'Print slip') : null,
        it.sent_at ? h('small', { 'class': 'by' }, 'Emailed to ' + it.sent_to + ' on ' + fmt(it.sent_at)) : null);
      return h('div', { 'class': 'fr s-' + it.status },
        h('div', { 'class': 'fr-top' }, h('div', { 'class': 'fr-t' }, h('b', null, it.title), h('small', null, it.detail)), h('div', { 'class': 'segs', role: 'group', 'aria-label': 'Status of ' + it.title }, segs)),
        h('div', { 'class': 'fr-f' }, h('label', null, h('span', null, 'Reference'), ref), h('label', null, h('span', null, 'Ready on'), rdy), h('label', null, h('span', null, 'Taken on'), tk)), acts);
    }
    function fileTab() {
      var c = fileCounts(), total = data.file.items.length - c.na, pct = total ? Math.round(c.taken * 100 / total) : 0;
      var left = data.file.items.filter(function (x) { return x.status === 'pending'; }), wait = data.file.items.filter(function (x) { return x.status === 'ready'; });
      var tile = function (n, l, k) { return h('div', { 'class': 'ft ' + k }, h('b', null, String(n)), h('span', null, l)); };
      var top = h('div', { 'class': 'card fsum' }, h('div', { 'class': 'fs-h' }, h('div', null, h('h2', null, 'Employee file'), h('p', { 'class': 'sub' }, 'Every document for ' + (data.case.employee_name || 'the employee') + ': what has been collected and what is still left. Marking an item Ready or Taken releases it to the employee dashboard, and an attached file becomes downloadable there.')),
          h('div', { 'class': 'fs-b noprint' }, h('button', { type: 'button', 'class': 'sec', onclick: printFileStatement }, 'Print statement'))),
        h('div', { 'class': 'ftiles' }, tile(c.taken, 'Taken by employee', 'taken'), tile(c.ready, 'Ready, not collected', 'ready'), tile(c.pending, 'Still pending', 'pending')),
        h('div', { 'class': 'pbar', role: 'progressbar', 'aria-valuenow': pct, 'aria-valuemin': 0, 'aria-valuemax': 100 }, h('i', { style: 'width:' + pct + '%' })),
        h('p', { 'class': 'hint' }, pct + '% collected. ' + (left.length ? 'Left: ' + left.slice(0, 6).map(function (x) { return x.title; }).join(', ') + (left.length > 6 ? ' and ' + (left.length - 6) + ' more' : '') + '.' : 'Nothing is pending.') + (wait.length ? ' Waiting for the employee to collect: ' + wait.map(function (x) { return x.title; }).join(', ') + '.' : '')));
      var out = h('div', null, top);
      Object.keys(data.file.groups).forEach(function (g) {
        var its = data.file.items.filter(function (i) { return i.group === g; });
        out.appendChild(h('div', { 'class': 'card fgroup' }, h('h2', null, data.file.groups[g], h('span', { 'class': 'pill' }, its.filter(function (i) { return i.status === 'taken'; }).length + '/' + its.filter(function (i) { return i.status !== 'na'; }).length + ' taken')), its.map(fileRow)));
      });
      return out;
    }

    api('GET', base).then(function (r) { data = r; paint(); }).catch(fail);
    return root;
  }

  // ---------- router
  // ---------- departments, staff and applications
  function dd(s) { if (!s) return ''; var d = new Date(s); return isNaN(d) ? '' : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }); }
  function ddt(s) { if (!s) return ''; var d = new Date(s); return isNaN(d) ? '' : d.toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); }
  function kb(n) { return n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB'; }
  var RST = { in_review: ['With departments', 'in_progress'], awaiting_admin: ['Needs your approval', 'new'], released: ['Released', 'done'], rejected: ['Returned', 'bad'], cancelled: ['Cancelled', ''] };
  var AST = { pending: ['Waiting', ''], approved: ['Approved', 'ok'], rejected: ['Returned', 'bad'] };
  function chipsOf(ap) { return h('span', { 'class': 'wf-chips' }, ap.map(function (a) { return h('span', { 'class': 'pill ' + (AST[a.status][1] || ''), title: a.dept_name + ': ' + AST[a.status][0] }, a.dept_name + ' · ' + AST[a.status][0]); })); }
  function staffLink(kind, token) { return location.origin + '/staff/#/' + kind + '/' + token; }

  // image gallery picker: choose a saved image or upload a new one
  function pickImage(done) {
    var grid = h('div', { 'class': 'media pick' }), file = h('input', { type: 'file', accept: 'image/png,image/jpeg,image/webp,image/gif', style: 'display:none' }), m;
    function load() {
      api('GET', '/media').then(function (list) {
        clear(grid);
        if (!list.length) grid.appendChild(h('div', { 'class': 'empty' }, 'The gallery is empty. Upload the first image.'));
        list.forEach(function (i) { grid.appendChild(h('figure', null, h('button', { type: 'button', 'class': 'pickbtn', 'aria-label': 'Use ' + i.original, onclick: function () { m.close(); done(i.url); } }, h('img', { src: i.url, alt: i.original, loading: 'lazy' })), h('figcaption', null, i.original))); });
      }).catch(fail);
    }
    file.addEventListener('change', function () { var f = file.files[0]; if (!f) return; var fd = new FormData(); fd.append('file', f); api('POST', '/media', fd).then(function () { toast('Added to the gallery'); load(); }).catch(fail); file.value = ''; });
    m = modal('Choose from the gallery', h('div', null, file, h('p', { 'class': 'hint' }, 'Click an image to use it. New uploads are saved in the gallery for later.'), h('button', { type: 'button', 'class': 'sec sm', onclick: function () { file.click(); } }, 'Upload a new image'), grid),
      [h('button', { type: 'button', 'class': 'sec', onclick: function () { m.close(); } }, 'Cancel')], true);
    load();
  }

  function letterheadDialog(done) {
    api('GET', '/wf/letterhead').then(function (L) {
      var f = {}, img = {};
      function inp(k, label, ph) { f[k] = h('input', { type: 'text', value: L[k] || '', placeholder: ph || '', maxlength: 200 }); return h('label', null, label, f[k]); }
      function picker(k, label, hint) {
        var prev = h('div', { 'class': 'lh-prev' }); img[k] = L[k] || '';
        function paint() { clear(prev); prev.appendChild(img[k] ? h('img', { src: img[k], alt: label }) : h('span', null, 'None')); }
        paint();
        return h('div', { 'class': 'lh-img' }, h('b', null, label), h('small', null, hint), prev, h('div', { 'class': 'row2' }, h('button', { type: 'button', 'class': 'sec sm', onclick: function () { pickImage(function (u) { img[k] = u; paint(); }); } }, 'Choose from gallery'), h('button', { type: 'button', 'class': 'sec sm', onclick: function () { img[k] = ''; paint(); } }, 'Remove')));
      }
      var body = h('div', { 'class': 'lh' }, h('p', { 'class': 'hint' }, 'These details appear on every letter and certificate. The employee details are filled in automatically from the registration.'),
        h('div', { 'class': 'two' }, inp('company', 'Company name'), inp('cin', 'CIN or registration number')), inp('address', 'Address'),
        h('div', { 'class': 'two' }, inp('phone', 'Phone'), inp('email', 'Email')), h('div', { 'class': 'two' }, inp('website', 'Website'), inp('place', 'Place of issue')),
        h('div', { 'class': 'two' }, inp('signatory', 'Signatory name'), inp('title', 'Signatory designation')),
        h('div', { 'class': 'lh-imgs' }, picker('logo', 'Logo', 'Square or wide, PNG works best'), picker('signature', 'Signature', 'On a white or clear background'), picker('seal', 'Company seal', 'Round, on a white or clear background')));
      var m = modal('Letterhead and signature', body, [h('button', { type: 'button', 'class': 'sec', onclick: function () { m.close(); } }, 'Cancel'), h('button', { type: 'button', onclick: function () {
        var p = {}; Object.keys(f).forEach(function (k) { p[k] = f[k].value; }); ['logo', 'signature', 'seal'].forEach(function (k) { p[k] = img[k]; });
        api('PUT', '/wf/letterhead', p).then(function () { m.close(); toast('Letterhead saved'); if (done) done(); }).catch(fail); } }, 'Save')], true);
    }).catch(fail);
  }

  function showLetter(kind, d, title) {
    var wrap = h('div', { 'class': 'lprev' }), final = false;
    function paint() { clear(wrap); wrap.appendChild(I3Letters.build(kind, d, { draft: !final, title: title })); }
    paint();
    var m = modal(title || 'Document preview', wrap, [
      h('button', { type: 'button', 'class': 'sec', onclick: function () { letterheadDialog(function () { m.close(); toast('Open the document again to see the new letterhead'); }); } }, 'Letterhead'),
      h('button', { type: 'button', 'class': 'sec', onclick: function () { final = false; paint(); I3Letters.print(wrap.firstChild); } }, 'Print or save draft as PDF'),
      h('button', { type: 'button', onclick: function () { final = true; paint(); I3Letters.print(wrap.firstChild); } }, 'Print or save as PDF'),
      h('button', { type: 'button', 'class': 'sec', onclick: function () { m.close(); } }, 'Close')], true);
    m.box && m.box.classList.add('xwide');
  }

  // ----- departments
  function depts() {
    var root = h('div', null), meta, staffList = [];
    function load() {
      Promise.all([api('GET', '/wf/meta'), api('GET', '/wf/departments'), api('GET', '/wf/staff')]).then(function (r) { meta = r[0]; staffList = r[2]; paint(r[1]); }).catch(fail);
    }
    function tempDialog(pw, title) { var m = modal(title || 'Temporary password', h('div', null, h('p', null, 'Give this to the member. It is shown only once, and they should change it after signing in.'), h('div', { 'class': 'tempbox' }, h('b', null, pw))), [h('button', { type: 'button', 'class': 'sec', onclick: function () { copyText(pw, 'Password copied'); } }, 'Copy'), h('button', { type: 'button', onclick: function () { m.close(); } }, 'Done')]); }
    function linkDialog(url, title) { var i = h('input', { type: 'text', readonly: true, value: url, 'aria-label': 'Link' }); i.addEventListener('focus', function () { i.select(); }); var m = modal(title, h('div', null, h('p', null, 'Send this private link to the member. It works once and expires in 14 days.'), i), [h('button', { type: 'button', 'class': 'sec', onclick: function () { copyText(url, 'Link copied'); } }, 'Copy link'), h('button', { type: 'button', onclick: function () { m.close(); } }, 'Done')]); }
    function deptForm(d) {
      d = d || { name: '', description: '', doc_keys: [], clr_owners: [], signup_open: false, active: true, required: false };
      var name = h('input', { type: 'text', value: d.name, maxlength: 60 }), desc = h('input', { type: 'text', value: d.description, maxlength: 300, placeholder: 'What this department handles' });
      var docs = {}, owners = {}, open = h('input', { type: 'checkbox' }), act = h('input', { type: 'checkbox' }), req = h('input', { type: 'checkbox' });
      req.checked = !!d.required; open.checked = !!d.signup_open; act.checked = d.active !== false;
      var groups = meta.groups.map(function (g) {
        return h('fieldset', { 'class': 'chk' }, h('legend', null, g), meta.items.filter(function (i) { return i.group === g; }).map(function (i) { var c = h('input', { type: 'checkbox' }); c.checked = d.doc_keys.indexOf(i.key) > -1; docs[i.key] = c; return h('label', { 'class': 'cb' }, c, i.title); }));
      });
      var own = h('fieldset', { 'class': 'chk' }, h('legend', null, 'Clearance items this department signs off'), meta.owners.map(function (o) { var c = h('input', { type: 'checkbox' }); c.checked = d.clr_owners.indexOf(o) > -1; owners[o] = c; return h('label', { 'class': 'cb' }, c, o); }));
      var body = h('div', null, h('label', null, 'Department name', name), h('label', null, 'Description', desc),
        h('p', { 'class': 'hint' }, 'Choose the documents this department approves. When an employee applies for one of them, it reaches this department automatically.'), groups, own,
        h('label', { 'class': 'cb' }, req, 'Required for every document (for example reporting managers)'), h('label', { 'class': 'cb' }, open, 'Let people request an account from the department sign-up page (you approve each one)'), h('label', { 'class': 'cb' }, act, 'Department is active'));
      var m = modal(d.id ? 'Edit department' : 'New department', body, [h('button', { type: 'button', 'class': 'sec', onclick: function () { m.close(); } }, 'Cancel'), h('button', { type: 'button', onclick: function () {
        var p = { name: name.value, description: desc.value, signup_open: open.checked, required: req.checked, active: act.checked, doc_keys: Object.keys(docs).filter(function (k) { return docs[k].checked; }), clr_owners: Object.keys(owners).filter(function (k) { return owners[k].checked; }) };
        api(d.id ? 'PUT' : 'POST', '/wf/departments' + (d.id ? '/' + d.id : ''), p).then(function () { m.close(); toast('Saved'); load(); }).catch(fail); } }, 'Save')], true);
    }
    function memberForm(dept, s) {
      var name = h('input', { type: 'text', value: s ? s.name : '', maxlength: 80 }), email = h('input', { type: 'email', value: s ? s.email : '', maxlength: 200, disabled: !!s });
      var role = h('select', null, Object.keys(meta.roles).map(function (k) { var o = h('option', { value: k }, meta.roles[k]); if (s && s.role === k) o.selected = true; return o; }));
      var dsel = h('select', null, depList.map(function (x) { var o = h('option', { value: x.id }, x.name); if ((s ? s.dept_id : dept.id) === x.id) o.selected = true; return o; }));
      var mode = h('select', null, h('option', { value: 'invite' }, 'Send a private registration link'), h('option', { value: 'password' }, 'Create the login now with a temporary password'));
      var body = h('div', null, h('label', null, 'Name', name), h('label', null, 'Email', email), h('label', null, 'Department', dsel), h('label', null, 'Role', role),
        h('p', { 'class': 'hint' }, 'Head: approves, uploads, manages the team. Approver: approves and uploads. Member: prepares and uploads, cannot approve. Viewer: read only.'), s ? null : h('label', null, 'How do they get access?', mode));
      var m = modal(s ? 'Edit member' : 'Add a department member', body, [h('button', { type: 'button', 'class': 'sec', onclick: function () { m.close(); } }, 'Cancel'), h('button', { type: 'button', onclick: function () {
        var p = { name: name.value, email: email.value, role: role.value, dept_id: parseInt(dsel.value, 10), mode: mode.value };
        api(s ? 'PUT' : 'POST', '/wf/staff' + (s ? '/' + s.id : ''), p).then(function (r) { m.close(); load(); if (!s && r.invite_token) linkDialog(staffLink('join', r.invite_token), 'Registration link'); else if (!s && r.temp_password) tempDialog(r.temp_password); else toast('Saved'); }).catch(fail); } }, s ? 'Save' : 'Add member')]);
    }
    var depList = [];
    function staffAct(s, action, okMsg) { api('POST', '/wf/staff/' + s.id + '/action', { action: action }).then(function (r) { load(); if (r.temp_password) tempDialog(r.temp_password); else if (r.invite_token) linkDialog(staffLink('join', r.invite_token), 'New registration link'); else toast(okMsg); }).catch(fail); }
    function staffRow(s) {
      var st = { pending: ['Waiting for approval', 'new'], invited: ['Invited', 'in_progress'], active: ['Active', 'done'], suspended: ['Suspended', 'bad'] }[s.status];
      var b = [];
      if (s.status === 'pending') b.push(h('button', { type: 'button', 'class': 'sm', onclick: function () { staffAct(s, 'approve', 'Approved'); } }, 'Approve'));
      if (s.status === 'active') b.push(h('button', { type: 'button', 'class': 'danger sm', onclick: function () { confirmBox('Suspend ' + s.name + '?', 'They are signed out and cannot sign in until you activate them.', 'Suspend').then(function (y) { if (y) staffAct(s, 'suspend', 'Suspended'); }); } }, 'Suspend'));
      if (s.status === 'suspended') b.push(h('button', { type: 'button', 'class': 'sm', onclick: function () { staffAct(s, 'activate', 'Activated'); } }, 'Activate'));
      b.push(h('button', { type: 'button', 'class': 'sec sm', onclick: function () { memberForm(null, s); } }, 'Edit'));
      b.push(h('button', { type: 'button', 'class': 'sec sm', onclick: function () { staffAct(s, 'invite', ''); } }, 'New link'));
      b.push(h('button', { type: 'button', 'class': 'sec sm', onclick: function () { confirmBox('Reset the password?', 'A new temporary password is created and they are signed out.', 'Reset').then(function (y) { if (y) staffAct(s, 'reset', ''); }); } }, 'Reset password'));
      b.push(h('button', { type: 'button', 'class': 'danger sm', onclick: function () { confirmBox('Remove ' + s.name + '?', 'Their login is deleted. Past approvals stay on record.', 'Remove').then(function (y) { if (y) api('DELETE', '/wf/staff/' + s.id).then(function () { toast('Removed'); load(); }).catch(fail); }); } }, 'Remove'));
      return h('tr', null, h('td', null, h('b', null, s.name), h('small', { 'class': 'blk' }, s.email)), h('td', null, meta.roles[s.role]), h('td', null, h('span', { 'class': 'tag ' + st[1] }, st[0]), h('small', { 'class': 'blk' }, s.registered_via === 'signup' ? 'Requested an account' : s.registered_via === 'invite' ? 'Joined by link' : 'Added by admin')), h('td', { 'class': 'wf-acts' }, b));
    }
    function deptCard(d) {
      var members = staffList.filter(function (s) { return s.dept_id === d.id; });
      var fileIn = h('input', { type: 'file', accept: 'application/pdf,image/png,image/jpeg,.docx', style: 'display:none', onchange: function () { var f = fileIn.files[0]; if (!f) return; var fd = new FormData(); fd.append('file', f); api('POST', '/wf/departments/' + d.id + '/files', fd).then(function () { toast('Uploaded'); load(); }).catch(fail); fileIn.value = ''; } });
      var card = h('div', { 'class': 'card wf-dept' + (d.active ? '' : ' off') },
        h('div', { 'class': 'wf-dh' }, h('div', null, h('h2', { style: 'border:0;padding:0;margin:0' }, d.name, d.active ? null : h('span', { 'class': 'pill' }, 'Inactive')), h('p', { 'class': 'sub', style: 'margin:4px 0 0' }, d.description || 'No description')),
          h('div', { 'class': 'xacts' }, h('button', { type: 'button', 'class': 'sec sm', onclick: function () { deptForm(d); } }, 'Edit'), h('button', { type: 'button', 'class': 'danger sm', onclick: function () { confirmBox('Delete ' + d.name + '?', 'Its members, approvals and files are deleted. Open applications must be finished first.', 'Delete department').then(function (y) { if (y) api('DELETE', '/wf/departments/' + d.id).then(function () { toast('Deleted'); load(); }).catch(fail); }); } }, 'Delete'))),
        h('div', { 'class': 'minis' }, [[d.open_items, 'Waiting for approval'], [d.staff_active, 'Active members'], [d.staff_pending, 'Sign-ups to approve'], [d.doc_keys.length, 'Documents handled'], [d.clr_owners.length, 'Clearance areas']].map(function (x) { return h('div', { 'class': 'mini' }, h('b', null, String(x[0])), h('span', null, x[1])); })),
        h('p', { 'class': 'hint' }, 'Handles: ', d.doc_keys.length ? d.doc_keys.map(function (k) { var i = meta.items.filter(function (x) { return x.key === k; })[0]; return i ? i.title : k; }).join(', ') : 'no documents', d.clr_owners.length ? '. Clearance: ' + d.clr_owners.join(', ') : ''),
        d.signup_open ? h('p', { 'class': 'hint' }, 'Open sign-up page: ', h('a', { href: location.origin + '/staff/#/signup/' + d.slug, target: '_blank', rel: 'noopener' }, location.origin + '/staff/#/signup/' + d.slug), ' ', h('button', { type: 'button', 'class': 'sec sm', onclick: function () { copyText(location.origin + '/staff/#/signup/' + d.slug, 'Link copied'); } }, 'Copy')) : h('p', { 'class': 'hint' }, 'Open sign-up is off. Add members yourself or turn it on in Edit.'),
        h('div', { 'class': 'wf-sub' }, h('b', null, 'Members'), h('button', { type: 'button', 'class': 'sm', onclick: function () { memberForm(d); } }, 'Add member')),
        members.length ? h('div', { 'class': 'tblwrap' }, h('table', { 'class': 'tbl' }, h('thead', null, h('tr', null, ['Member', 'Role', 'Status', ''].map(function (x) { return h('th', null, x); }))), h('tbody', null, members.map(staffRow)))) : h('p', { 'class': 'empty' }, 'No members yet.'),
        h('div', { 'class': 'wf-sub' }, h('b', null, 'Shared files'), fileIn, h('button', { type: 'button', 'class': 'sec sm', onclick: function () { fileIn.click(); } }, 'Upload a file')),
        d.files.length ? h('ul', { 'class': 'wf-files' }, d.files.map(function (f) { return fileLi(f, '/wf/departments/' + d.id + '/files/' + f.id, load); })) : h('p', { 'class': 'hint' }, 'PDF, PNG, JPG or Word, up to 5 MB each. Everyone in the department can see these.'));
      return card;
    }
    function paint(list) {
      depList = list; clear(root);
      root.appendChild(h('div', { 'class': 'xhead' }, h('div', null, h('h1', null, 'Departments'), h('p', { 'class': 'sub' }, 'Each department has its own sign-in and dashboard. Applications reach the right department automatically, and come to you once every department has approved.')),
        h('button', { type: 'button', onclick: function () { deptForm(); } }, 'New department')));
      if (!list.length) root.appendChild(h('div', { 'class': 'empty' }, 'No departments yet. Create the first one.'));
      list.forEach(function (d) { root.appendChild(deptCard(d)); });
    }
    load(); return root;
  }
  function fileLi(f, delUrl, reload) {
    return h('li', null, h('a', { href: '/api/admin/wf/files/' + f.id, target: '_blank', rel: 'noopener' }, f.file_name), h('small', null, ' ' + kb(f.size) + ' · ' + f.by_name + ' · ' + ddt(f.created_at)),
      delUrl ? h('button', { type: 'button', 'class': 'danger sm', onclick: function () { confirmBox('Delete this file?', f.file_name, 'Delete').then(function (y) { if (y) api('DELETE', delUrl).then(function () { toast('Deleted'); reload(); }).catch(fail); }); } }, 'Delete') : null);
  }

  // ----- applications (document requests)
  function applications() {
    var root = h('div', null), filter = 'awaiting_admin', all = [], term = '', deptF = '';
    var TABS = [['awaiting_admin', 'Needs your approval'], ['in_review', 'With departments'], ['rejected', 'Returned'], ['released', 'Released'], ['', 'All']];
    function load() { api('GET', '/wf/requests').then(function (l) { all = l; state.wfAwait = l.filter(function (x) { return x.status === 'awaiting_admin'; }).length; paint(); }).catch(fail); }
    function detail(id) {
      api('GET', '/wf/requests/' + id).then(function (r) {
        var q = r.request, L = r.letter, E = L.employee, body = h('div', { 'class': 'wf-detail' });
        function reload() { m.close(); detail(id); load(); }
        body.appendChild(h('div', { 'class': 'wf-sum' }, h('div', null, h('b', null, E.name), h('small', { 'class': 'blk' }, [E.code, E.designation, E.department].filter(Boolean).join(' · '))), h('span', { 'class': 'tag ' + RST[q.status][1] }, RST[q.status][0])));
        body.appendChild(h('p', null, h('b', null, q.title), ' applied on ' + dd(q.created_at) + (q.created_by === 'admin' ? ' (entered by admin)' : ''), q.reason ? ': “' + q.reason + '”' : '.'));
        body.appendChild(h('h3', null, 'Department approvals'));
        body.appendChild(q.approvals.length ? h('ul', { 'class': 'wf-tl' }, q.approvals.map(function (a) {
          return h('li', { 'class': a.status }, h('div', null, h('b', null, a.dept_name), ' ', h('span', { 'class': 'pill ' + (AST[a.status][1] || '') }, AST[a.status][0]), a.decided_at ? h('small', null, ' ' + ddt(a.decided_at) + ' · ' + a.decided_by) : null, a.note ? h('div', { 'class': 'hint' }, '“' + a.note + '”') : null),
            h('div', { 'class': 'xacts' }, ['approved', 'rejected', 'pending'].filter(function (s) { return s !== a.status; }).map(function (s) { return h('button', { type: 'button', 'class': 'sec sm', title: 'Override this department', onclick: function () { api('PUT', '/wf/requests/' + id + '/approvals/' + a.dept_id, { status: s, note: s === 'pending' ? '' : 'Set by admin' }).then(reload).catch(fail); } }, s === 'approved' ? 'Mark approved' : s === 'rejected' ? 'Return' : 'Reset'); })));
        })) : h('p', { 'class': 'hint' }, 'No department handles this document, so it came straight to you.'));
        body.appendChild(h('h3', null, 'Files'));
        var fin = h('input', { type: 'file', accept: 'application/pdf,image/png,image/jpeg,.docx', style: 'display:none', onchange: function () { var f = fin.files[0]; if (!f) return; var fd = new FormData(); fd.append('file', f); api('POST', '/wf/requests/' + id + '/files', fd).then(function () { toast('Uploaded'); reload(); }).catch(fail); fin.value = ''; } });
        body.appendChild(q.files.length ? h('ul', { 'class': 'wf-files' }, q.files.map(function (f) { return fileLi(f, '/wf/requests/' + id + '/files/' + f.id, reload); })) : h('p', { 'class': 'hint' }, 'No files attached.'));
        body.appendChild(h('div', { 'class': 'xacts' }, fin, h('button', { type: 'button', 'class': 'sec sm', onclick: function () { fin.click(); } }, 'Upload a file'),
          I3Letters.hasFields(q.doc_key) ? h('button', { type: 'button', 'class': 'sec sm', onclick: function () { I3Letters.openEditor(q.doc_key, q.data, function (dd2) { return api('PUT', '/wf/requests/' + id + '/data', { data: dd2 }).then(function () { toast('Details saved'); reload(); }); }); } }, 'Document details') : null,
          I3Letters.hasTemplate(q.doc_key) ? h('button', { type: 'button', 'class': 'sec sm', onclick: function () { showLetter(q.doc_key, L, q.title); } }, 'Preview the document') : null,
          h('a', { 'class': 'btn sm sec', href: '#/exit/' + q.emp_id + '/overview', onclick: function () { m.close(); } }, 'Open employee record')));
        var note = h('input', { type: 'text', maxlength: 500, placeholder: 'Note for the employee (optional)', value: q.admin_note || '' });
        body.appendChild(q.status === 'released' ? h('p', { 'class': 'hint' }, 'Released by ' + q.decided_by + ' on ' + dd(q.decided_at) + '. It now shows in the employee dashboard.') : h('label', null, 'Your decision note', note));
        var btns = [h('button', { type: 'button', 'class': 'sec', onclick: function () { m.close(); } }, 'Close')];
        btns.unshift(h('button', { type: 'button', 'class': 'danger', onclick: function () { confirmBox('Delete this application?', 'It and its files are removed for good.', 'Delete').then(function (y) { if (y) api('DELETE', '/wf/requests/' + id).then(function () { m.close(); toast('Deleted'); load(); }).catch(fail); }); } }, 'Delete'));
        if (q.status !== 'released' && q.status !== 'cancelled') {
          if (q.status !== 'rejected') btns.push(h('button', { type: 'button', 'class': 'danger', onclick: function () { api('POST', '/wf/requests/' + id + '/decision', { decision: 'reject', note: note.value }).then(function () { toast('Returned to the employee'); reload(); }).catch(fail); } }, 'Reject'));
          btns.push(h('button', { type: 'button', 'class': 'sec', onclick: function () { api('POST', '/wf/requests/' + id + '/decision', { decision: 'reopen' }).then(function () { toast('Sent back to the departments'); reload(); }).catch(fail); } }, 'Send back to departments'));
          btns.push(h('button', { type: 'button', onclick: function () {
            api('POST', '/wf/requests/' + id + '/decision', { decision: 'approve', note: note.value }).then(function () { toast('Approved and released to the employee'); reload(); }).catch(fail); } }, 'Approve and release'));
          if (q.status !== 'awaiting_admin') btns[btns.length - 1].disabled = true, btns[btns.length - 1].title = 'Every department and the reporting manager must approve first';
        }
        var m = modal('Application #' + q.id, body, btns, true);
      }).catch(fail);
    }
    function newApp() {
      Promise.all([api('GET', '/exit/employees'), api('GET', '/wf/meta')]).then(function (r) {
        var emp = h('select', null, r[0].map(function (e) { return h('option', { value: e.id }, e.name + (e.code ? ' (' + e.code + ')' : '')); })), doc = h('select', null, r[1].items.map(function (i) { return h('option', { value: i.key }, i.title); })), why = h('input', { type: 'text', maxlength: 500, placeholder: 'Reason (optional)' });
        var m = modal('New application for an employee', h('div', null, h('label', null, 'Employee', emp), h('label', null, 'Document', doc), h('label', null, 'Reason', why)), [h('button', { type: 'button', 'class': 'sec', onclick: function () { m.close(); } }, 'Cancel'), h('button', { type: 'button', onclick: function () { api('POST', '/wf/requests', { emp_id: parseInt(emp.value, 10), doc_key: doc.value, reason: why.value }).then(function () { m.close(); toast('Application created and sent to the departments'); load(); }).catch(fail); } }, 'Create')]);
      }).catch(fail);
    }
    function bulk() {
      Promise.all([api('GET', '/exit/employees'), api('GET', '/wf/meta')]).then(function (r) {
        var doc = h('select', { 'aria-label': 'Document' }, r[1].items.map(function (i) { return h('option', { value: i.key }, i.title); })), why = h('input', { type: 'text', maxlength: 500, placeholder: 'Reason (optional)', 'aria-label': 'Reason' }), boxes = [];
        var list = h('div', { 'class': 'bulklist' }, r[0].map(function (e) { var cb = h('input', { type: 'checkbox', value: e.id }); boxes.push(cb); return h('label', { 'class': 'cb' }, cb, ' ' + e.name + (e.code ? ' (' + e.code + ')' : '')); }));
        var all2 = h('button', { type: 'button', 'class': 'sec sm', onclick: function () { var on = boxes.some(function (b) { return !b.checked; }); boxes.forEach(function (b) { b.checked = on; }); } }, 'Select or clear all');
        var m = modal('Issue a document to several employees', h('div', null, h('p', { 'class': 'hint' }, 'Creates one application per employee. Each goes to the departments that handle the document.'), h('label', null, 'Document', doc), h('label', null, 'Reason', why), h('div', { style: 'margin:10px 0 6px' }, all2), list),
          [h('button', { type: 'button', 'class': 'sec', onclick: function () { m.close(); } }, 'Cancel'), h('button', { type: 'button', onclick: function () { var ids = boxes.filter(function (b) { return b.checked; }).map(function (b) { return parseInt(b.value, 10); }); if (!ids.length) { toast('Choose at least one employee.', true); return; } api('POST', '/wf/requests/bulk', { doc_key: doc.value, emp_ids: ids, reason: why.value }).then(function (x) { m.close(); toast(x.created + ' created' + (x.skipped ? ', ' + x.skipped + ' skipped (already open)' : '')); load(); }).catch(fail); } }, 'Create applications')]);
      }).catch(fail);
    }
    function paint() {
      clear(root);
      root.appendChild(h('div', { 'class': 'xhead' }, h('div', null, h('h1', null, 'Applications'), h('p', { 'class': 'sub' }, 'Document applications from employees. They go to the departments first, then appear here for your approval.')),
        h('div', { 'class': 'xacts' }, h('button', { type: 'button', 'class': 'sec', onclick: function () { letterheadDialog(); } }, 'Letterhead and signature'), h('a', { 'class': 'btn sec', href: '/api/admin/wf/requests.csv', download: 'applications.csv' }, 'Export CSV'), h('button', { type: 'button', 'class': 'sec', onclick: bulk }, 'Issue to several'), h('button', { type: 'button', onclick: newApp }, 'New application'))));
      root.appendChild(h('nav', { 'class': 'xtabs', 'aria-label': 'Filter' }, TABS.map(function (t) {
        var n = t[0] ? all.filter(function (x) { return x.status === t[0]; }).length : all.length;
        return h('a', { href: 'javascript:void 0', 'class': filter === t[0] ? 'on' : '', onclick: function (e) { e.preventDefault(); filter = t[0]; paint(); } }, t[1], h('span', { 'class': 'pill' }, String(n)));
      })));
      var dn = {}; all.forEach(function (x) { x.approvals.forEach(function (a) { dn[a.dept_name] = 1; }); });
      var si = h('input', { type: 'search', placeholder: 'Search employee, code or document', 'aria-label': 'Search applications', value: term, oninput: function () { term = si.value; var pos = si.selectionStart; paint(); var n = root.querySelector('input[type=search]'); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (e) {} } } });
      var ds = h('select', { 'aria-label': 'Department', onchange: function () { deptF = ds.value; paint(); } }, [h('option', { value: '' }, 'All departments')].concat(Object.keys(dn).sort().map(function (n) { var o = h('option', { value: n }, n); if (n === deptF) o.selected = true; return o; })));
      root.appendChild(h('div', { 'class': 'xfilter' }, si, ds));
      var tl = term.trim().toLowerCase();
      var rows = all.filter(function (x) { return (!filter || x.status === filter) && (!deptF || x.approvals.some(function (a) { return a.dept_name === deptF; })) && (!tl || (x.employee_name + ' ' + (x.emp_code || '') + ' ' + x.title).toLowerCase().indexOf(tl) > -1); });
      if (!rows.length) { root.appendChild(h('div', { 'class': 'empty' }, filter === 'awaiting_admin' && !tl && !deptF ? 'Nothing is waiting for your approval.' : 'No applications here.')); return; }
      root.appendChild(h('div', { 'class': 'tblwrap card' }, h('table', { 'class': 'tbl' }, h('thead', null, h('tr', null, ['Employee', 'Document', 'Departments', 'Status', 'Applied'].map(function (x) { return h('th', null, x); }))),
        h('tbody', null, rows.map(function (q) { return h('tr', { 'class': 'clk', tabindex: '0', onclick: function () { detail(q.id); }, onkeydown: function (e) { if (e.key === 'Enter') detail(q.id); } },
          h('td', null, h('b', null, q.employee_name), h('small', { 'class': 'blk' }, q.emp_code || '')), h('td', null, q.title), h('td', null, q.approvals.length ? chipsOf(q.approvals) : h('small', null, 'Direct to admin')), h('td', null, h('span', { 'class': 'tag ' + RST[q.status][1] }, RST[q.status][0])), h('td', null, dd(q.created_at))); })))));
    }
    load(); return root;
  }

  function render() {
    clear(app);
    if (!state.user) { app.appendChild(loginView()); return; }
    var parts = (location.hash.replace(/^#\/?/, '') || '').split('/');
    var route = parts[0], view;
    if (!allowed(route)) route = '';
    if (route === 'inbox') view = inbox();
    else if (route === 'pages') { view = pages(parts[1], parts[2]); if (!can('pages.edit')) lock(view); }
    else if (route === 'company') { view = company(); if (!can('company.edit')) lock(view); }
    else if (route === 'seo') view = seo();
    else if (route === 'media') { view = media(); if (!can('media.manage')) lock(view); }
    else if (route === 'users') view = users();
    else if (route === 'roles') view = roles();
    else if (route === 'settings') view = settings();
    else if (route === 'design') view = design();
    else if (route === 'exit') view = /^\d+$/.test(parts[1] || '') ? exitDocs(parts[1], parts[2]) : exitList(parts[1]);
    else if (route === 'itroles') view = I3RolesAdmin.view({ h: h, api: api, toast: toast, fail: fail, modal: modal, confirmBox: confirmBox, can: can, clear: clear });
    else if (route === 'offers') view = I3OfferAdmin.view({ h: h, api: api, toast: toast, fail: fail, modal: modal, confirmBox: confirmBox, can: can, clear: clear, mode: 'admin' });
    else if (route === 'idcards') view = I3IdAdmin.view({ h: h, api: api, toast: toast, fail: fail, modal: modal, confirmBox: confirmBox, can: can, clear: clear });
    else if (route === 'depts') view = depts();
    else if (route === 'apps') view = applications();
    else if (route === 'activity') view = activity();
    else if (route === 'password') view = password();
    else { route = ''; view = dashboard(); }
    app.appendChild(shell(route, view));
    document.title = 'Admin | I3 Mitrakosh Infotech';
  }
  window.addEventListener('hashchange', function () { if (state.user) render(); });
  api('GET', '/me').then(function (r) { state.user = r.user; state.csrf = r.csrf || ''; render(); }).catch(function () { render(); });
})();
