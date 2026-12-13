/* Notification bell shared by the admin, employee and department apps. */
(function () {
  'use strict';
  function h(t, a) { var e = document.createElement(t); a = a || {}; Object.keys(a).forEach(function (k) { if (k === 'class') e.className = a[k]; else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), a[k]); else e.setAttribute(k, a[k]); }); for (var i = 2; i < arguments.length; i++) { var c = arguments[i]; if (c != null) e.appendChild(c.nodeType ? c : document.createTextNode(c)); } return e; }
  function ago(t) { var m = Math.max(0, Math.round((Date.now() - new Date(t)) / 60000)); return m < 1 ? 'now' : m < 60 ? m + ' min ago' : m < 1440 ? Math.round(m / 60) + ' h ago' : Math.round(m / 1440) + ' d ago'; }
  // opts: load() -> Promise({unread, items}), markRead() -> Promise, go(link)
  function mount(host, opts) {
    var btn = h('button', { type: 'button', 'class': 'bell', 'aria-label': 'Notifications', 'aria-expanded': 'false' }), dot = h('span', { 'class': 'bell-n', hidden: '' }), panel = h('div', { 'class': 'bell-panel', hidden: '', role: 'dialog', 'aria-label': 'Notifications' });
    btn.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10 20a2 2 0 0 0 4 0"/></svg>'; btn.appendChild(dot);
    var wrap = h('div', { 'class': 'bell-wrap' }, btn, panel); host.appendChild(wrap);
    var timer;
    function paint(d) {
      dot.hidden = !d.unread; dot.textContent = d.unread > 9 ? '9+' : d.unread;
      panel.innerHTML = '';
      panel.appendChild(h('div', { 'class': 'bell-h' }, h('b', null, 'Notifications'), h('button', { type: 'button', 'class': 'bell-m', onclick: function () { opts.markRead().then(refresh); } }, 'Mark all read')));
      if (!d.items.length) panel.appendChild(h('p', { 'class': 'bell-e' }, 'Nothing yet. Updates about applications appear here.'));
      d.items.forEach(function (n) { panel.appendChild(h('a', { href: n.link || '#', 'class': 'bell-i' + (n.is_read ? '' : ' un'), onclick: function () { panel.hidden = true; btn.setAttribute('aria-expanded', 'false'); if (opts.go) opts.go(n.link); } }, h('b', null, n.title), h('span', null, n.body), h('small', null, ago(n.created_at)))); });
    }
    function refresh() { return opts.load().then(paint).catch(function () {}); }
    btn.addEventListener('click', function () { var open = panel.hidden; panel.hidden = !open; btn.setAttribute('aria-expanded', String(open)); if (open) refresh(); });
    document.addEventListener('click', function (e) { if (!wrap.contains(e.target)) { panel.hidden = true; btn.setAttribute('aria-expanded', 'false'); } });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') panel.hidden = true; });
    refresh(); timer = setInterval(function () { if (!document.hidden && document.body.contains(wrap)) refresh(); else if (!document.body.contains(wrap)) clearInterval(timer); }, 45000);
    return wrap;
  }
  window.I3Bell = { mount: mount };
})();
