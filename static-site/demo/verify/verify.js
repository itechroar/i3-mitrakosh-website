(function () {
  var f = document.getElementById('f'), c = document.getElementById('c'), out = document.getElementById('out');
  var MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function dl(s) { var p = String(s || '').slice(0, 10).split('-'); return p.length === 3 ? parseInt(p[2], 10) + ' ' + MON[parseInt(p[1], 10) - 1] + ' ' + p[0] : ''; }
  function el(t, cls, txt) { var e = document.createElement(t); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; }
  function show(box) { out.textContent = ''; out.appendChild(box); }
  function check(code) {
    show(el('p', 'note', 'Checking'));
    fetch('/api/verify/' + encodeURIComponent(code), { credentials: 'omit' }).then(function (r) { return r.json(); }).then(function (r) {
      var b;
      if (!r.found) { b = el('div', 'res no'); b.appendChild(el('h2', '', 'No matching document')); b.appendChild(el('p', '', 'This code is not valid. Check it and try again. A document without a valid code should not be trusted.')); }
      else if (!r.valid) { b = el('div', 'res wait'); b.appendChild(el('h2', '', 'Not released')); b.appendChild(el('p', '', 'This code exists, but the document has not been released or is no longer valid.')); }
      else { b = el('div', 'res ok'); b.appendChild(el('h2', '', 'Genuine document')); var dl_ = el('dl'); [['Document', r.document], ['Issued to', r.employee], ['Issued by', r.company], ['Issued on', dl(r.issued)]].forEach(function (x) { if (x[1]) { dl_.appendChild(el('dt', '', x[0])); dl_.appendChild(el('dd', '', x[1])); } }); b.appendChild(dl_); b.appendChild(el('p', 'note', 'Compare these details with the document you hold.')); }
      show(b);
    }).catch(function () { var b = el('div', 'res no'); b.appendChild(el('h2', '', 'Could not check')); b.appendChild(el('p', '', 'Try again in a minute.')); show(b); });
  }
  f.addEventListener('submit', function (e) { e.preventDefault(); if (c.value.trim()) check(c.value.trim()); });
  var q = new URLSearchParams(location.search).get('c'); if (q) { c.value = q; check(q); }
})();
