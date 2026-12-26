/* Scroll progress, back to top, and a questions section on the home and services pages. */
(function () {
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; }
  function run() {
    var own = document.getElementById('totop') || document.getElementById('progress'), bar = el('div', 'en-progress'); bar.setAttribute('aria-hidden', 'true'); if (!own) document.body.appendChild(bar);
    var up = el('button', 'en-top'); up.type = 'button'; up.setAttribute('aria-label', 'Back to top'); up.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
    up.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }); if (!own) document.body.appendChild(up);
    var tick = false;
    function onScroll() { if (tick) return; tick = true; requestAnimationFrame(function () { tick = false; var h = document.documentElement, max = h.scrollHeight - h.clientHeight, y = window.scrollY || h.scrollTop; bar.style.width = (max > 0 ? Math.min(100, y / max * 100) : 0) + '%'; up.classList.toggle('on', y > 600); }); }
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
    var page = location.pathname.split('/').pop() || 'index.html', main = document.querySelector('#site main, main');
    if (!main || !/^(index\.html|services\.html|products\.html)?$/.test(page) || document.querySelector('.en-faq, .hx-faq')) return;
    var Q = [
      ['How long does a typical project take?', 'Small websites and tools usually take 3 to 6 weeks. A custom system or mobile app takes 2 to 4 months. After the first call we send a plan with dates.'],
      ['Can you work with our existing software?', 'Yes. We connect new work to your current accounts, ERP or spreadsheets so you do not have to start over.'],
      ['What does support look like after launch?', 'Every project includes a support period. After that you can choose a monthly plan with fixes, updates and a named contact.'],
      ['Who owns the code and the data?', 'You do. The code is handed over in your own repository and your data stays in your own account.'],
      ['How do we get a quote?', 'Use the quote button on any page. Tell us what you need and we reply within one working day.']
    ];
    var sec = el('section', 'en-faq'), wrap = el('div', 'en-wrap'); wrap.appendChild(el('h2', '', 'Questions we hear often'));
    Q.forEach(function (x, i) { var d = el('details'); if (i === 0) d.open = true; d.appendChild(el('summary', '', x[0])); d.appendChild(el('p', '', x[1])); wrap.appendChild(d); });
    sec.appendChild(wrap); var last = main.lastElementChild; main.insertBefore(sec, last && /cta|contact/i.test(last.className + last.id) ? last : null);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
