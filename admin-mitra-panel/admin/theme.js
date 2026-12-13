/* Colour theme picker: remembers the choice in this browser. */
(function () {
  var T = [
    ['', 'Soft blue', ['#1f5a8a', '#c4601f', '#1b7f70', '#5a50b5']],
    ['teal', 'Deep teal, gold and plum', ['#0f6466', '#a06d00', '#2e7d52', '#86397a']],
    ['indigo', 'Indigo, emerald and rose', ['#4338ca', '#be185d', '#047857', '#7c3aed']],
    ['earth', 'Forest, sand and terracotta', ['#2f6b4f', '#b4532a', '#8a6a1c', '#8f4e3a']]
  ];
  var KEY = 'i3-theme', root = document.documentElement;
  function get() { try { return localStorage.getItem(KEY) || 'indigo'; } catch (e) { return ''; } }
  function set(v) { try { if (v) localStorage.setItem(KEY, v); else localStorage.removeItem(KEY); } catch (e) {} apply(v); }
  function apply(v) { if (v) root.setAttribute('data-theme', v); else root.removeAttribute('data-theme'); }
  apply(get());
  function build() {
    if (document.querySelector('.tp-wrap') || !document.body) return;
    var wrap = document.createElement('div'); wrap.className = 'tp-wrap';
    var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'tp-btn'; btn.setAttribute('aria-haspopup', 'true'); btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML = '<span class="tp-dot"></span>Colours';
    var menu = document.createElement('div'); menu.className = 'tp-menu'; menu.hidden = true; menu.setAttribute('role', 'menu');
    var h = document.createElement('b'); h.textContent = 'Choose a colour theme'; menu.appendChild(h);
    T.forEach(function (t) {
      var b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'menuitemradio'); b.setAttribute('aria-checked', String(get() === t[0]));
      var sw = document.createElement('span'); sw.className = 'tp-sw'; t[2].forEach(function (c) { var i = document.createElement('i'); i.style.background = c; sw.appendChild(i); });
      b.appendChild(sw); b.appendChild(document.createTextNode(t[1]));
      b.addEventListener('click', function () { set(t[0]); [].forEach.call(menu.querySelectorAll('[role=menuitemradio]'), function (x, n) { x.setAttribute('aria-checked', String(T[n][0] === t[0])); }); });
      menu.appendChild(b);
    });
    btn.addEventListener('click', function () { var o = menu.hidden; menu.hidden = !o; btn.setAttribute('aria-expanded', String(o)); });
    document.addEventListener('click', function (e) { if (!wrap.contains(e.target)) { menu.hidden = true; btn.setAttribute('aria-expanded', 'false'); } });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { menu.hidden = true; btn.setAttribute('aria-expanded', 'false'); } });
    wrap.appendChild(menu); wrap.appendChild(btn); document.body.appendChild(wrap);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();
