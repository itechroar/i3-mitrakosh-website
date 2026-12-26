/* Consent, cookie settings and form-consent helper.
   Configure with data attributes on the script tag:
   data-company, data-email, data-privacy, data-cookies, data-categories (comma list: embeds,analytics,marketing)
   - Nothing optional loads before the visitor agrees.
   - Add a tracker later as: <script type="text/plain" data-consent="analytics" src="..."></script>
   - Gate an embed with: <div data-embed-src="https://..." data-embed-title="Map" data-embed-label="Google Maps"></div>
   Choices are kept in localStorage under cc_consent (necessary, disclosed in the cookie policy).
   The banner is shown once per visitor (cc_consent_seen). Until they choose, only essential storage is used; the footer "Cookie settings" link reopens the choices. */
(function () {
  'use strict';
  var S = document.currentScript || document.querySelector('script[src$="compliance.js"]');
  var D = (S && S.dataset) || {};
  var C = { v: '2026-12', key: 'cc_consent', company: D.company || 'this website', email: D.email || '', privacy: D.privacy || 'privacy.html', cookies: D.cookies || 'cookie-policy.html', cats: (D.categories || '').split(',').filter(Boolean) };
  var LABEL = { embeds: ['Embedded maps and videos', 'Content from other companies, such as Google Maps. They receive your IP address and may set their own cookies.'], analytics: ['Analytics', 'Counts visits so we can improve the site. Off unless you allow it.'], marketing: ['Marketing', 'Used to measure or show advertising. Off unless you allow it.'] };
  var st = null, listeners = [];
  function read() { try { var j = JSON.parse(localStorage.getItem(C.key) || 'null'); if (j && j.v === C.v) return j; } catch (e) {} return null; }
  function seen() { try { return localStorage.getItem(C.key + '_seen') === C.v; } catch (e) { return false; } }
  function markSeen() { try { localStorage.setItem(C.key + '_seen', C.v); } catch (e) {} }
  function save(ch) { st = { v: C.v, ts: new Date().toISOString(), choices: ch }; try { localStorage.setItem(C.key, JSON.stringify(st)); } catch (e) {} activate(); listeners.forEach(function (f) { try { f(st.choices); } catch (e) {} }); }
  function allowed(c) { return !!(st && st.choices && st.choices[c]); }
  function el(tag, attrs, html) { var e = document.createElement(tag); for (var k in (attrs || {})) e.setAttribute(k, attrs[k]); if (html) e.innerHTML = html; return e; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---- gated scripts and embeds ---- */
  function loadEmbed(box) {
    if (box.__loaded) return; box.__loaded = true;
    var f = el('iframe', { src: box.getAttribute('data-embed-src'), title: box.getAttribute('data-embed-title') || 'Embedded content', loading: 'lazy', referrerpolicy: 'no-referrer-when-downgrade', allowfullscreen: '' });
    f.style.cssText = 'border:0;width:100%;height:' + (box.getAttribute('data-embed-height') || '380px') + ';display:block;border-radius:10px';
    box.innerHTML = ''; box.appendChild(f);
  }
  function placeholders() {
    document.querySelectorAll('[data-embed-src]').forEach(function (box) {
      if (box.__loaded || box.querySelector('.cc-ph')) return;
      var who = box.getAttribute('data-embed-label') || 'a third party';
      var ph = el('div', { class: 'cc-ph' }, '<p><strong>' + esc(box.getAttribute('data-embed-title') || 'Embedded content') + '</strong></p><p>This is provided by ' + esc(who) + '. Loading it sends your IP address to them and they may set cookies. See our <a href="' + esc(C.cookies) + '">cookie policy</a>.</p>');
      var b = el('button', { type: 'button', class: 'cc-btn' }, 'Load ' + esc(who) + ' content once'); b.addEventListener('click', function () { loadEmbed(box); });
      ph.appendChild(b); box.appendChild(ph);
    });
  }
  function activate() {
    if (allowed('embeds')) document.querySelectorAll('[data-embed-src]').forEach(loadEmbed);
    document.querySelectorAll('script[type="text/plain"][data-consent]').forEach(function (s) {
      if (s.__done || !allowed(s.getAttribute('data-consent'))) return; s.__done = true;
      var n = document.createElement('script'); for (var i = 0; i < s.attributes.length; i++) { var a = s.attributes[i]; if (a.name !== 'type' && a.name !== 'data-consent') n.setAttribute(a.name, a.value); }
      n.text = s.text; s.parentNode.insertBefore(n, s.nextSibling);
    });
  }

  /* ---- banner and settings dialog ---- */
  var banner = null, dlg = null;
  function close(n) { if (n && n.parentNode) n.parentNode.removeChild(n); }
  function showBanner() {
    if (banner) return;
    var cats = C.cats;
    var msg = cats.length
      ? 'We use only essential storage by default. With your permission we also load optional items (' + cats.map(function (c) { return LABEL[c] ? LABEL[c][0].toLowerCase() : c; }).join(', ') + '). Your choice is kept on this device and you can change it at any time.'
      : 'This website uses only essential storage, such as remembering this choice. It has no analytics or advertising trackers. You can read the details in our cookie policy.';
    banner = el('div', { class: 'cc-banner', role: 'region', 'aria-label': 'Cookie and privacy notice' },
      '<div class="cc-txt"><strong>Your privacy</strong><p>' + msg + ' <a href="' + esc(C.cookies) + '">Cookie policy</a> · <a href="' + esc(C.privacy) + '">Privacy policy</a></p></div><div class="cc-act"></div>');
    var act = banner.querySelector('.cc-act');
    function btn(t, fn) { var b = el('button', { type: 'button', class: 'cc-btn' }, t); b.addEventListener('click', fn); act.appendChild(b); }
    if (cats.length) {
      btn('Allow all', function () { var o = {}; cats.forEach(function (c) { o[c] = true; }); save(o); close(banner); banner = null; });
      btn('Necessary only', function () { var o = {}; cats.forEach(function (c) { o[c] = false; }); save(o); close(banner); banner = null; });
      btn('Choose', function () { openSettings(); });
    } else {
      btn('OK', function () { save({}); close(banner); banner = null; });
    }
    document.body.appendChild(banner);
  }
  function openSettings(e) {
    if (e && e.preventDefault) e.preventDefault();
    if (dlg) return;
    var cur = (st && st.choices) || {};
    var rows = '<li><label><input type="checkbox" checked disabled><span><strong>Essential</strong><small>Keeps the site working and remembers this choice and your display preferences. Always on.</small></span></label></li>';
    C.cats.forEach(function (c) { var L = LABEL[c] || [c, '']; rows += '<li><label><input type="checkbox" data-cat="' + esc(c) + '"' + (cur[c] ? ' checked' : '') + '><span><strong>' + esc(L[0]) + '</strong><small>' + esc(L[1]) + '</small></span></label></li>'; });
    if (!C.cats.length) rows += '<li class="cc-none">No optional cookies, analytics or advertising trackers are used on this website.</li>';
    dlg = el('div', { class: 'cc-ov' }, '<div class="cc-dlg" role="dialog" aria-modal="true" aria-labelledby="cc-t"><h2 id="cc-t">Cookie settings</h2><p>Choose what this website may store or load. You can change this whenever you like. See the <a href="' + esc(C.cookies) + '">cookie policy</a> for details.</p><ul>' + rows + '</ul><div class="cc-act"></div></div>');
    var act = dlg.querySelector('.cc-act');
    function done() { close(dlg); dlg = null; document.removeEventListener('keydown', onKey); }
    function onKey(ev) { if (ev.key === 'Escape') done(); }
    var s = el('button', { type: 'button', class: 'cc-btn cc-pri' }, 'Save choices'); s.addEventListener('click', function () { var o = {}; dlg.querySelectorAll('[data-cat]').forEach(function (i) { o[i.getAttribute('data-cat')] = i.checked; }); save(o); close(banner); banner = null; done(); });
    var x = el('button', { type: 'button', class: 'cc-btn' }, 'Cancel'); x.addEventListener('click', done);
    act.appendChild(x); act.appendChild(s); document.body.appendChild(dlg); document.addEventListener('keydown', onKey); s.focus();
  }

  /* ---- consent tick-box on every form that collects personal details ---- */
  function boxText(form) {
    var sub = (form.getAttribute('data-subject') || '') + ' ' + (form.id || '');
    var what = /applic|career|job/i.test(sub) ? 'to review my application and contact me about it' : 'to reply to my message and contact me about it';
    return 'I have read the <a href="' + esc(C.privacy) + '" target="_blank" rel="noopener">Privacy Policy</a> and I agree that ' + esc(C.company) + ' may use the details I enter here ' + what + '.' + (C.email ? ' I can withdraw this consent at any time by writing to ' + esc(C.email) + '.' : '');
  }
  function forms() {
    document.querySelectorAll('form').forEach(function (f) {
      if (f.__cc || f.hasAttribute('data-no-consent') || f.closest('[data-no-consent]')) return;
      var submit = f.querySelector('button[type=submit], input[type=submit]'); if (!submit) return;
      if (!f.querySelector('input[type=email], input[type=tel], input[type=text], textarea')) return;
      f.__cc = 1;
      var lab = el('label', { class: 'cc-consent' });
      var cb = el('input', { type: 'checkbox', name: 'consent', 'data-label': 'Consent', 'data-consent-box': '', required: '', 'aria-required': 'true' });
      cb.value = 'Agreed to the Privacy Policy (version ' + C.v + ') and consented to the use of these details to respond';
      var span = el('span', {}, boxText(f)); var err = el('p', { class: 'cc-err', role: 'alert', hidden: '' }, 'Please tick the box to agree before sending.');
      lab.appendChild(cb); lab.appendChild(span);
      var holder = submit; while (holder.parentNode && holder.parentNode !== f) holder = holder.parentNode;
      holder.parentNode.insertBefore(err, holder); holder.parentNode.insertBefore(lab, err);
      cb.addEventListener('change', function () { err.hidden = true; });
    });
  }
  function guard(ev) {
    var t = ev.target, f = ev.type === 'submit' ? t : (t.closest && t.closest('form'));
    if (!f || !f.querySelector) return;
    if (ev.type === 'click' && !(t.closest('button[type=submit], input[type=submit]'))) return;
    var cb = f.querySelector('[data-consent-box]'); if (!cb || cb.checked) return;
    ev.preventDefault(); ev.stopImmediatePropagation();
    var err = f.querySelector('.cc-err'); if (err) err.hidden = false; cb.focus();
  }
  document.addEventListener('submit', guard, true); document.addEventListener('click', guard, true);

  /* ---- footer link ---- */
  function footerLink() {
    var ft = document.querySelector('footer'); if (!ft || ft.querySelector('[data-cookie-settings]')) return;
    var a = el('a', { href: '#', 'data-cookie-settings': '', class: 'cc-fl' }, 'Cookie settings');
    var last = ft.lastElementChild; (last || ft).appendChild(a);
  }
  document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('[data-cookie-settings]'); if (a) openSettings(e); });

  function init() {
    st = read(); placeholders(); forms(); footerLink(); activate();
    if (!st && !seen()) { showBanner(); markSeen(); }
    new MutationObserver(function () { forms(); placeholders(); }).observe(document.body, { childList: true, subtree: true });
  }
  window.Consent = { allowed: allowed, open: openSettings, on: function (f) { listeners.push(f); }, version: C.v };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
