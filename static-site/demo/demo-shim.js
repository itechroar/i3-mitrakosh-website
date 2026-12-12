/* Demo mode: answers the admin and portal API calls from data.json, so the real interface
   runs on GitHub Pages without a server. Nothing is saved anywhere. */
(function () {
  var app = document.currentScript.getAttribute('data-app');
  var base = document.currentScript.src.replace(/demo-shim\.js.*$/, '');
  var data = null;
  var store = (function () { try { return window.sessionStorage; } catch (e) { return { getItem: function () { return null; }, setItem: function () {}, removeItem: function () {} }; } })();
  var realFetch = window.fetch.bind(window);
  function J(obj, status) { return new Response(JSON.stringify(obj), { status: status || 200, headers: { 'content-type': 'application/json' } }); }
  function load() { return data ? Promise.resolve(data) : realFetch(base + 'data.json').then(function (r) { return r.json(); }).then(function (d) { data = d; return d; }); }
  function pick(map, key) {
    if (key in map) return map[key];
    var p = key.split('?')[0];
    if (p in map) return map[p];
    var ks = Object.keys(map);
    for (var i = 0; i < ks.length; i++) if (ks[i].split('?')[0] === p) return map[ks[i]];
    return null;
  }
  window.fetch = function (url, opt) {
    url = String(url);
    var m = url.match(/\/api\/(admin|portal|staff|verify)(\/.*)?$/);
    if (!m) return realFetch(url, opt);
    var kind = m[1], path = m[2] || '/', method = ((opt && opt.method) || 'GET').toUpperCase();
    return load().then(function (d) {
      if (kind === 'verify') { var vc = decodeURIComponent(path.slice(1)).toUpperCase(); return J(d.verify[vc] || { found: false }); }
      var np = path.replace(/^\/wf/, '');
      if (np === '/notifications') { var now = Date.now(); var L = { admin: [['Ready for release', 'Experience letter (application #7) has every department approval.', '#/apps'], ['New application', 'Salary payslips requested by an employee (application #4).', '#/apps']], staff: [['New application', 'No dues certificate (application #8) is waiting for your department.', '#/']], portal: [['Document released', 'Your Relieving letter is ready. Open Documents to view or print it.', '#/dashboard/documents']] }[kind] || []; return J({ unread: L.length, items: L.map(function (x, i) { return { id: i + 1, title: x[0], body: x[1], link: x[2], is_read: false, created_at: new Date(now - (i + 1) * 3600000).toISOString() }; }) }); }
      if (np === '/notifications/read') return J({ ok: true });
      if (kind === 'staff') {
        if (path === '/me') return store.getItem('demo_staff') ? J(d.staff['/me']) : J({ error: 'Please sign in.' }, 401);
        if (path === '/login') { store.setItem('demo_staff', '1'); return J({ ok: true, csrf: 'demo' }); }
        if (path === '/logout') { store.removeItem('demo_staff'); return J({ ok: true }); }
        if (/^\/(invite|signup)\//.test(path)) return method === 'GET' ? J(/signup/.test(path) ? { name: 'Human Resources' } : { name: 'Pooja Verma', email: 'pooja@i3mitrakosh.example', dept: 'Human Resources', role: 'member' }) : J({ ok: true });
        if (method === 'GET') { var sr = pick(d.staff, path); return sr === null ? J({ error: 'Not part of this demo.' }, 404) : J(sr); }
        return J({ ok: true, demo: true });
      }
      if (kind === 'admin') {
        if (path === '/me') return J(store.getItem('demo_out') ? { user: null } : { user: { id: 1, email: 'demo@example.com', name: 'Priya Sharma', role: 'admin' }, csrf: 'demo' });
        if (path === '/login') { store.removeItem('demo_out'); return J({ ok: true, user: { id: 1, email: 'demo@example.com', name: 'Priya Sharma', role: 'admin' }, csrf: 'demo' }); }
        if (path === '/logout') { store.setItem('demo_out', '1'); return J({ ok: true }); }
        if (method === 'GET') { var r = pick(d.admin, path); return r === null ? J({}) : J(r); }
        var inv = path.match(/^\/exit\/e\/(\d+)\/invite$/);
        if (inv && method === 'POST') { var e = pick(d.admin, '/exit/e/' + inv[1]); return J(e ? { id: +inv[1], portal: e.portal } : { ok: true }); }
        if (/\/account$/.test(path)) return J({ ok: true, temp_password: 'Demo-1234-xyz' });
        if (path === '/exit/employees') return J({ id: 999 });
        return J({ ok: true, demo: true });
      }
      if (method === 'GET' && (path === '/requests' || /^\/letter\//.test(path))) { var pr = pick(d.portal, path); return pr === null ? J({ error: 'This document is not part of the demo.' }, 404) : J(pr); }
      if (method === 'POST' && /^\/requests/.test(path)) return J({ ok: true, id: 99 });
      if (path === '/me') return store.getItem('demo_in') ? J(d.portal['/me']) : J({ error: 'Please sign in.' }, 401);
      if (path === '/login') {
        var b = {}; try { b = JSON.parse(opt.body); } catch (e2) {}
        if (/susp/i.test(b.id || '')) return J({ error: 'This account is suspended. Please contact HR.', suspended: true }, 403);
        store.setItem('demo_in', '1'); return J({ ok: true });
      }
      if (path === '/logout') { store.removeItem('demo_in'); return J({ ok: true }); }
      if (/^\/invite\//.test(path)) {
        if (method === 'GET') return J(d.portal['/invite/*']);
        if (/\/submit$/.test(path)) return J({ ok: true, registration_no: d.demo.reg, id_no: d.demo.id_no });
        return J({ ok: true });
      }
      return J({}, 404);
    });
  };
  // Banner
  document.addEventListener('DOMContentLoaded', function () {
    var bar = document.createElement('div');
    bar.setAttribute('style', 'position:fixed;z-index:99999;left:50%;bottom:14px;transform:translateX(-50%);background:#0b2447;color:#fff;font:500 13px Inter,system-ui,sans-serif;padding:9px 16px;border-radius:99px;box-shadow:0 8px 24px rgba(0,0,0,.3);max-width:92vw;text-align:center');
    var hint = app === 'staff' ? ' Sign in with meera@i3mitrakosh.example and any password.' : app === 'verify' ? ' Try I3V-000005-1377A7.' : app === 'portal' ? ' Sign in with ID ' + ((data && data.demo && data.demo.id_no) || 'I3-EMP-001036') + ' and any password.' : ' Click Sign in if asked.';
    bar.innerHTML = 'Demo with sample data. Changes are not saved.' + hint + ' <a href="../" style="color:#ffb775;margin-left:6px">All demos</a>';
    document.body.appendChild(bar);
    load().then(function (d) { if (app === 'portal') bar.innerHTML = bar.innerHTML.replace('I3-EMP-001036', d.demo.id_no); });
  });
})();
