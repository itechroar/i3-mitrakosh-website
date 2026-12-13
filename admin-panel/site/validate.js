/* Field checks for email, Indian mobile and name. Works on any form, including forms added later.
   The server repeats every check; this only helps people fix mistakes before sending. */
(function () {
  'use strict';
  var EMAIL = /^[A-Za-z0-9.!#$%&'*+\/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)*\.[A-Za-z]{2,24}$/;
  function email(v) {
    v = String(v || '').trim().toLowerCase(); if (!v) return { ok: true, v: v };
    if (v.length > 254 || v.split('@')[0].length > 64 || /\.\./.test(v) || /^\.|\.@/.test(v) || !EMAIL.test(v)) return { ok: false, v: v, e: 'Enter a valid email address, like name@company.com.' };
    return { ok: true, v: v };
  }
  function phone(v) {
    var raw = String(v || '').replace(/[\s\-().]/g, ''); if (!raw) return { ok: true, v: '' };
    if (/^\+(?!91)\d{8,15}$/.test(raw)) return { ok: true, v: raw, show: raw };
    if (!/^\+?\d+$/.test(raw)) return { ok: false, v: raw, e: 'Use digits only, like 98765 43210.' };
    var d = raw.replace(/^\+/, '').replace(/^(?:91|0)(?=\d{10}$)/, '');
    if (!/^[6-9]\d{9}$/.test(d) || /^(\d)\1{9}$/.test(d)) return { ok: false, v: raw, e: 'Enter a valid 10-digit mobile number that starts with 6, 7, 8 or 9.' };
    return { ok: true, v: '+91' + d, show: d.slice(0, 5) + ' ' + d.slice(5) };
  }
  function pname(v) {
    v = String(v || '').replace(/\s+/g, ' ').trim(); if (!v) return { ok: true, v: v };
    if (v.length < 2) return { ok: false, v: v, e: 'Enter your full name.' };
    if (/[<>{}\[\]\\\/=;"`$%^*|~]|https?:|\d{4,}/i.test(v) || !/[A-Za-zÀ-ɏऀ-ॿঀ-෿]/.test(v)) return { ok: false, v: v, e: "Use letters, spaces and . ' - only." };
    return { ok: true, v: v };
  }
  function kind(el) {
    if (!el || el.tagName !== 'INPUT') return '';
    var t = (el.type || '').toLowerCase(); if (t === 'hidden' || t === 'password' || t === 'checkbox' || t === 'radio' || t === 'file' || t === 'number' || t === 'date') return '';
    var k = ((el.name || '') + ' ' + (el.id || '') + ' ' + (el.getAttribute('autocomplete') || '')).toLowerCase();
    if (el.hasAttribute('data-no-validate')) return '';
    if (t === 'email' || /\be?-?mail\b/.test(k) && !/password/.test(k)) return 'email';
    if (t === 'tel' || /\b(phone|mobile|tel|whatsapp)\b/.test(k)) return 'phone';
    if (/^\s*(your[_ -]?|full[_ -]?|first[_ -]?|last[_ -]?)?name\s*$/.test((el.name || el.id || '')) && t === 'text') return 'name';
    return '';
  }
  var CHECK = { email: email, phone: phone, name: pname };
  function msgEl(el) {
    var id = el.__vl; if (id && document.getElementById(id)) return document.getElementById(id);
    var p = document.createElement('p'); p.className = 'vl-err'; p.setAttribute('role', 'alert'); p.hidden = true; p.id = 'vl' + Math.random().toString(36).slice(2, 8);
    el.__vl = p.id; el.insertAdjacentElement('afterend', p); el.setAttribute('aria-describedby', ((el.getAttribute('aria-describedby') || '') + ' ' + p.id).trim()); return p;
  }
  function show(el, r) { var m = msgEl(el); if (r.ok) { m.hidden = true; el.removeAttribute('aria-invalid'); el.classList.remove('vl-bad'); } else { m.textContent = r.e; m.hidden = false; el.setAttribute('aria-invalid', 'true'); el.classList.add('vl-bad'); } }
  function check(el, tidy) {
    var k = kind(el); if (!k) return null; var r = (el.required && !String(el.value).trim()) ? { ok: false, v: '', e: 'This field is required.' } : CHECK[k](el.value);
    if (tidy && r.ok && el.value) { el.value = k === 'phone' && r.show ? r.show : r.v; }
    show(el, r); return r;
  }
  function prep(el) {
    if (el.__vp) return; var k = kind(el); if (!k) return; el.__vp = 1;
    if (k === 'email') { el.setAttribute('inputmode', 'email'); el.setAttribute('autocomplete', el.getAttribute('autocomplete') || 'email'); el.setAttribute('maxlength', '254'); el.setAttribute('autocapitalize', 'off'); el.setAttribute('spellcheck', 'false'); }
    if (k === 'phone') { el.setAttribute('inputmode', 'tel'); el.setAttribute('autocomplete', el.getAttribute('autocomplete') || 'tel'); el.setAttribute('maxlength', '18'); if (!el.placeholder) el.placeholder = '98765 43210'; }
    if (k === 'name') { el.setAttribute('autocomplete', el.getAttribute('autocomplete') || 'name'); el.setAttribute('maxlength', '100'); }
  }
  function scan() { document.querySelectorAll('input').forEach(prep); }
  document.addEventListener('focusout', function (e) { if (kind(e.target)) check(e.target, true); }, true);
  document.addEventListener('input', function (e) { var el = e.target; if (kind(el) && el.classList.contains('vl-bad')) check(el, false); }, true);
  function guard(ev) {
    var f = ev.type === 'submit' ? ev.target : (ev.target.closest && ev.target.closest('form')); if (!f || !f.querySelectorAll) return;
    if (ev.type === 'click' && !ev.target.closest('button[type=submit], input[type=submit]')) return;
    var first = null; f.querySelectorAll('input').forEach(function (el) { var r = check(el, true); if (r && !r.ok && !first) first = el; });
    if (first) { ev.preventDefault(); ev.stopImmediatePropagation(); first.focus(); }
  }
  document.addEventListener('submit', guard, true); document.addEventListener('click', guard, true);
  function start() { scan(); new MutationObserver(scan).observe(document.body, { childList: true, subtree: true }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  window.Validate = { email: email, phone: phone, name: pname };
})();
