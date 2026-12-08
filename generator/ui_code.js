(function (root) {
  if (!root || root.__ui) return; root.__ui = 1;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function mk(h) { var d = document.createElement('div'); d.innerHTML = h.trim(); return d.firstChild; }
  var ICON = {
    success: '<svg class="sw-i" viewBox="0 0 52 52" width="76" height="76" fill="none" stroke="#0d7a6e" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><circle class="sw-c" cx="26" cy="26" r="23"/><path class="sw-k" d="M15 27l8 8 14-16"/></svg>',
    error: '<svg class="sw-i" viewBox="0 0 52 52" width="76" height="76" fill="none" stroke="#c2570a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><circle class="sw-c" cx="26" cy="26" r="23"/><path class="sw-k" d="M18 18l16 16M34 18L18 34"/></svg>',
    question: '<svg class="sw-i" viewBox="0 0 52 52" width="76" height="76" fill="none" stroke="#14407a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><circle class="sw-c" cx="26" cy="26" r="23"/><path class="sw-k" d="M20 21a6 6 0 1 1 8 5.6c-1.4.7-2 1.6-2 3.4M26 36v.5"/></svg>'
  };
  var lastFocus = null;
  function lock(on) { document.body.style.overflow = on ? 'hidden' : ''; }
  function alertBox(o) {
    return new Promise(function (res) {
      var ov = mk('<div class="sw-ov" role="alertdialog" aria-modal="true"><div class="sw-box" style="text-align:center">' + (ICON[o.type] || '') + '<h2 class="sw-t"></h2><p class="sw-p"></p><div class="sw-b"></div></div></div>');
      ov.querySelector('.sw-t').textContent = o.title || '';
      ov.querySelector('.sw-p').textContent = o.text || '';
      var bar = ov.querySelector('.sw-b');
      function done(v) { ov.remove(); if (!root.querySelector('.sw-ov:not([hidden])')) lock(false); res(v); }
      function add(label, v) { var b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.addEventListener('click', function () { done(v); }); bar.appendChild(b); return b; }
      var ok = add(o.confirm || 'OK', true);
      if (o.cancel) add(o.cancel, false);
      ov.addEventListener('click', function (e) { if (e.target === ov) done(false); });
      ov.addEventListener('keydown', function (e) { if (e.key === 'Escape') done(false); });
      root.appendChild(ov); lock(true); ok.focus();
    });
  }
  function toast(msg) {
    var t = mk('<div class="sw-toast" role="status"></div>'); t.textContent = msg; root.appendChild(t);
    setTimeout(function () { t.style.opacity = '0'; setTimeout(function () { t.remove(); }, 400); }, 3200);
  }
  function mailto(form, subject, to) {
    var lines = [];
    form.querySelectorAll('input, select, textarea').forEach(function (el) {
      if ((el.type === 'checkbox' || el.type === 'radio') && !el.checked) return;
      if (!el.value) return;
      var label = el.getAttribute('data-label') || el.name || (el.closest('label') && el.closest('label').firstChild.textContent.trim()) || el.id;
      lines.push(label + ': ' + el.value);
    });
    try { window.location.href = 'mailto:' + to + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(lines.join('\n')); } catch (e) {}
  }
  var apiMeta = document.querySelector('meta[name="i3-api"]');
  function collect(form) {
    var o = {};
    form.querySelectorAll('input, select, textarea').forEach(function (el) {
      if ((el.type === 'checkbox' || el.type === 'radio') && !el.checked) return;
      if (['file', 'submit', 'button', 'hidden'].indexOf(el.type) > -1 || !(el.value || '').trim()) return;
      var label = el.getAttribute('data-label') || el.name || (el.closest('label') && el.closest('label').firstChild.textContent.trim()) || el.id;
      o[label] = el.value.trim();
    });
    return o;
  }
  var capMeta = document.querySelector('meta[name="i3-captcha"]');
  function askCaptcha(retry) {
    return fetch(capMeta.content).then(function (r) { return r.json(); }).then(function (c) {
      return new Promise(function (res) {
        var ov = mk('<div class="sw-ov" role="alertdialog" aria-modal="true"><div class="sw-box" style="text-align:center">' + ICON.question + '<h2 class="sw-t">Quick check</h2><p class="sw-p"></p><input type="text" inputmode="numeric" maxlength="3" aria-label="Your answer" style="max-width:140px;text-align:center;border:1px solid #b5bdc9;border-radius:6px;padding:10px;font:inherit;margin-bottom:18px"><div class="sw-b"></div></div></div>');
        ov.querySelector('.sw-p').textContent = (retry ? 'That was not right. ' : 'To stop spam, please answer: ') + c.q;
        var inp = ov.querySelector('input'), bar = ov.querySelector('.sw-b');
        function done(v) { ov.remove(); if (!root.querySelector('.sw-ov:not([hidden])')) lock(false); res(v); }
        var go = document.createElement('button'); go.type = 'button'; go.textContent = 'Continue'; go.addEventListener('click', function () { if (inp.value.trim()) done({ token: c.token, answer: inp.value.trim() }); else inp.focus(); });
        var no = document.createElement('button'); no.type = 'button'; no.textContent = 'Cancel'; no.addEventListener('click', function () { done(null); });
        bar.appendChild(no); bar.appendChild(go);
        inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); go.click(); } if (e.key === 'Escape') done(null); });
        root.appendChild(ov); lock(true); inp.focus();
      });
    });
  }
  function send(form, kind, subject, to, cap, tries) {
    var body = { kind: kind, subject: subject, fields: collect(form) };
    if (cap) body.captcha = cap;
    return fetch(apiMeta.content, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(function (r) {
      if (r.ok) return 'api';
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (j.captcha && tries < 3) return askCaptcha(true).then(function (c2) { return c2 ? send(form, kind, subject, to, c2, tries + 1) : 'cancel'; });
        if (r.status === 400) { return alertBox({ type: 'error', title: 'Could not send', text: j.error || 'Please check the form.' }).then(function () { return 'cancel'; }); }
        throw new Error('server');
      });
    });
  }
  function deliver(form, kind, subject, to) {
    if (!apiMeta) { mailto(form, subject, to); return Promise.resolve('mail'); }
    var first = capMeta ? askCaptcha(false) : Promise.resolve(undefined);
    return first.then(function (cap) {
      if (cap === null) return 'cancel';
      return send(form, kind, subject, to, cap, 0);
    }).catch(function () { mailto(form, subject, to); return 'mail'; });
  }
  function okText(how, what) { return how === 'api' ? 'Thank you. We have received your ' + what + ' and will reply soon.' : 'Your email app should open with the details filled in. Press Send to deliver them.'; }
  function check(form, need) {
    var bad = null;
    form.querySelectorAll('input, select, textarea').forEach(function (el) { el.removeAttribute('aria-invalid'); });
    form.querySelectorAll('input, select, textarea').forEach(function (el) {
      var v = (el.value || '').trim(), req = need && need.indexOf(el.id) > -1;
      var msg = null;
      if (req && !v) msg = 'Please fill in "' + (el.getAttribute('data-label') || el.id) + '".';
      else if (el.type === 'email' && v && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) msg = 'That email address does not look right. Check it and try again.';
      if (msg && !bad) bad = { el: el, msg: msg };
      if (msg) el.setAttribute('aria-invalid', 'true');
    });
    return bad;
  }
  function shake(box) { if (reduce || !box.animate) return; box.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-10px)' }, { transform: 'translateX(10px)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(0)' }], { duration: 350 }); }
  var modal = root.querySelector('#quote-modal'), qf = root.querySelector('#quote-form');
  function dirty() { var d = false; qf.querySelectorAll('input, textarea').forEach(function (e) { if (e.value) d = true; }); return d; }
  function openQ(e) { if (e) e.preventDefault(); if (!modal) return; lastFocus = document.activeElement; modal.hidden = false; lock(true); var f = qf.querySelector('input'); if (f) f.focus(); }
  function closeQ(force) {
    if (!modal || modal.hidden) return;
    function hide() { modal.hidden = true; lock(false); if (lastFocus && lastFocus.focus) lastFocus.focus(); }
    if (!force && dirty()) alertBox({ type: 'question', title: 'Discard this request?', text: 'What you typed will be cleared.', confirm: 'Yes, discard', cancel: 'Keep editing' }).then(function (ok) { if (ok) { qf.reset(); hide(); } });
    else hide();
  }
  root.querySelectorAll('[data-quote]').forEach(function (a) { a.addEventListener('click', openQ); });
  root.querySelectorAll('[data-close-quote]').forEach(function (b) { b.addEventListener('click', function () { closeQ(false); }); });
  if (modal) {
    modal.addEventListener('click', function (e) { if (e.target === modal) closeQ(false); });
    modal.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !root.querySelector('.sw-ov[role=alertdialog]')) closeQ(false); });
    qf.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = check(qf, ['qn', 'qe', 'qd']);
      if (bad) { shake(modal.firstChild); alertBox({ type: 'error', title: 'Something is missing', text: bad.msg }).then(function () { bad.el.focus(); }); return; }
      deliver(qf, 'quote', 'Quote request', 'info@example.com').then(function (how) {
        if (how === 'cancel') return;
        alertBox({ type: 'success', title: how === 'api' ? 'Request sent' : 'Request ready', text: okText(how, 'request') }).then(function () { qf.reset(); closeQ(true); toast(how === 'api' ? 'Quote request sent' : 'Quote request prepared'); });
      });
    });
  }
  root.querySelectorAll('form[data-mail]').forEach(function (form) {
    function go(e) {
      e.preventDefault();
      var any = false; form.querySelectorAll('textarea, input').forEach(function (x) { if (['checkbox','radio','file','submit','button','hidden'].indexOf(x.type) < 0 && (x.value || '').trim()) any = true; });
      var bad = check(form, []);
      if (!any) bad = { el: form.querySelector('input'), msg: 'The form is empty. Fill in at least a few details first.' };
      if (bad) { alertBox({ type: 'error', title: 'Check the form', text: bad.msg }).then(function () { if (bad.el) bad.el.focus(); }); return; }
      var subj = form.dataset.subject || 'Website form';
      deliver(form, subj.toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '') || 'form', subj, form.dataset.mail).then(function (how) {
        if (how === 'cancel') return;
        alertBox({ type: 'success', title: how === 'api' ? 'Sent' : 'Email prepared', text: okText(how, 'message') });
      });
    }
    form.addEventListener('submit', go);
    var b = form.querySelector('button'); if (b) b.addEventListener('click', go);
  });
  window.i3Alert = alertBox; window.i3Toast = toast;
})(ROOT_EXPR);
