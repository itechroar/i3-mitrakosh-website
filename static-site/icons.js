/* Adds a small line icon beside each card heading. Icons are inline SVG, chosen by the heading's words. */
(function () {
  var P = {
    code: '<path d="m16 18 6-6-6-6M8 6l-6 6 6 6"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"/>',
    mobile: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
    cloud: '<path d="M17.5 19a4.5 4.5 0 1 0-1-8.9A6 6 0 0 0 4.7 12 3.5 3.5 0 0 0 6 19z"/>',
    spark: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9zM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
    pen: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    wrench: '<path d="M14.7 6.3a4 4 0 0 0 5 5L22 13.6a1.4 1.4 0 0 1 0 2l-5 5a1.4 1.4 0 0 1-2 0l-1-1-9 1 1-9-1-1a1.4 1.4 0 0 1 0-2l5-5a1.4 1.4 0 0 1 2 0z"/>',
    rocket: '<path d="M5 15c-1.5 1.3-2 5-2 5s3.7-.5 5-2M12 15l-3-3a22 22 0 0 1 3-6c2-3 6-4 9-4 0 3-1 7-4 9a22 22 0 0 1-5 4zM9 12H4s.6-3 2-4c1.6-1 5 0 5 0M12 15v5s3-.6 4-2c1-1.6 0-5 0-5"/>',
    headset: '<path d="M3 14v-2a9 9 0 0 1 18 0v2"/><path d="M21 15v3a3 3 0 0 1-3 3h-4M3 14h3v5H4a1 1 0 0 1-1-1zM18 14h3v5h-3z"/>',
    cap: '<path d="m22 9-10-5L2 9l10 5z"/><path d="M6 11v5c3 2.5 9 2.5 12 0v-5"/>',
    cart: '<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.7 11.4a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 7H6"/>',
    brief: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18"/>',
    bank: '<path d="M3 21h18M5 21V10M19 21V10M9 21V10M15 21V10M2 10l10-7 10 7z"/>',
    heart: '<path d="M19.5 12.6 12 20l-7.5-7.4a5 5 0 0 1 7.5-6.6 5 5 0 0 1 7.5 6.6z"/><path d="M3 12h4l2-3 3 6 2-3h2"/>',
    truck: '<path d="M1 4h13v12H1zM14 8h5l3 4v4h-8"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>',
    factory: '<path d="M2 21V9l6 4V9l6 4V4h4v17zM2 21h20"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9 2 2-2 2 2 2-3 3-2-2-2 2"/>',
    check: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="m8 12 3 3 5-6"/>',
    archive: '<rect x="2" y="3" width="20" height="5" rx="1"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8M10 12h4"/>',
    receipt: '<path d="M5 2h14v20l-3-2-2 2-2-2-2 2-2-2-3 2zM9 7h6M9 11h6M9 15h3"/>',
    box: '<path d="M21 8 12 3 3 8v8l9 5 9-5zM3 8l9 5 9-5M12 13v8"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2 21a7 7 0 0 1 14 0M16 4.5a3.5 3.5 0 0 1 0 7M22 21a7 7 0 0 0-4-6.3"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    wallet: '<path d="M20 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0 0 4h15v13H5a2 2 0 0 1-2-2V5"/><circle cx="16" cy="14" r="1.2"/>',
    play: '<circle cx="12" cy="12" r="10"/><path d="m10 8 6 4-6 4z"/>',
    clip: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 3h6v3H9zM9 12h6M9 16h4"/>',
    db: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
    flag: '<path d="M5 22V3M5 4h13l-2 4 2 4H5"/>',
    route: '<circle cx="6" cy="19" r="2.5"/><circle cx="18" cy="5" r="2.5"/><path d="M8.5 19H17a3.5 3.5 0 0 0 0-7H7a3.5 3.5 0 0 1 0-7h8.5"/>',
    trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8M8 17h5"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
    pin: '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
    phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5zM4 19.5V21h16v-4"/>',
    chart: '<path d="M3 3v18h18M7 15l4-5 3 3 5-7"/>',
    star: '<path d="m12 2 3 6.3 7 .9-5 4.9 1.2 6.9L12 17.7 5.8 21l1.2-6.9-5-4.9 7-.9z"/>',
    layers: '<path d="m12 2 10 5-10 5L2 7zM2 12l10 5 10-5M2 17l10 5 10-5"/>',
    cog: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 0 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 0 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 0 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 0 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'
  };
  var RULES = [
    [/custom software|software/i, 'code'], [/web/i, 'globe'], [/mobile|app/i, 'mobile'], [/cloud|devops/i, 'cloud'], [/\bai\b|data|insight/i, 'spark'],
    [/quality|test|human check|secur|privacy/i, 'shield'], [/discover|review|process review|research|fit/i, 'search'], [/design/i, 'pen'], [/build|develop|implement|setup|import/i, 'wrench'],
    [/launch|pilot|deliver|go live/i, 'rocket'], [/support|help|care|maintenance|training/i, 'headset'], [/education|school|college|admission|academ|learning/i, 'cap'],
    [/retail|trade|shop|stock|inventory/i, 'cart'], [/professional|consult|service/i, 'brief'], [/public|government|sector/i, 'bank'], [/health|clinic|hospital/i, 'heart'],
    [/logistic|transport|delivery|fleet/i, 'truck'], [/manufactur|factory|production/i, 'factory'], [/access|login|permission/i, 'key'], [/approval|approve/i, 'check'],
    [/archiv|record|history/i, 'archive'], [/billing|invoice|fees|account/i, 'receipt'], [/lead|crm|client|customer/i, 'users'], [/employee|hr\b|people|team|career/i, 'users'],
    [/payroll|salary|pay/i, 'wallet'], [/demo|demonstration/i, 'play'], [/challenge|problem/i, 'flag'], [/approach|process|steps|how/i, 'route'], [/result|outcome|impact/i, 'trophy'],
    [/contact|email|write/i, 'mail'], [/location|office|visit|address/i, 'pin'], [/call|phone/i, 'phone'], [/blog|article|read/i, 'book'], [/report|analytic|metric|growth/i, 'chart'],
    [/product|platform|suite/i, 'layers'], [/value|why|quality|award/i, 'star'], [/term|polic|legal|agreement|document|letter/i, 'file'], [/integration|automation|setting/i, 'cog'], [/database|storage|backup/i, 'db'], [/schedule|time|hours|duration/i, 'clock']
  ];
  var FALL = ['layers', 'star', 'cog', 'check'];
  function svg(name) { return '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + P[name] + '</svg>'; }
  function pick(t, i) { for (var k = 0; k < RULES.length; k++) if (RULES[k][0].test(t)) return RULES[k][1]; return FALL[i % FALL.length]; }
  function run() {
    var root = document.getElementById('site') || document.body, hs = root.querySelectorAll('main h3'), n = 0;
    for (var i = 0; i < hs.length; i++) {
      var h = hs[i], t = (h.textContent || '').trim();
      if (!t || h.querySelector('svg') || /what happens next|before we start/i.test(t) || h.closest('footer') || h.closest('.hx-tile,.hx-steps,.hx-why,.hx-case,.hx-post,.hx-ptext')) continue;
      var s = document.createElement('span'); s.className = 'i3ico'; s.innerHTML = svg(pick(t, n++)); h.insertBefore(s, h.firstChild);
    }
    var cs = root.querySelectorAll('footer a[href^="mailto:"],footer a[href^="tel:"]');
    for (var j = 0; j < cs.length; j++) { var a = cs[j]; if (a.querySelector('.i3ico')) continue; var sp = document.createElement('span'); sp.className = 'i3ico sm'; sp.innerHTML = svg(a.href.indexOf('mailto') === 0 ? 'mail' : 'phone'); a.insertBefore(sp, a.firstChild); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
