(function () {
  'use strict';
  var app = document.getElementById('app'), token = (location.hash || '').replace(/^#\/?/, '').trim();
  function h(t, a) { var e = document.createElement(t); if (a) Object.keys(a).forEach(function (k) { if (k === 'class') e.className = a[k]; else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), a[k]); else if (a[k] === true) e.setAttribute(k, ''); else if (a[k] !== false && a[k] != null) e.setAttribute(k, a[k]); });
    for (var i = 2; i < arguments.length; i++) { var c = arguments[i]; if (c == null) continue; e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); } return e; }
  function say(cls, title, text) { app.textContent = ''; app.appendChild(h('div', { 'class': 'card msg ' + cls }, h('h2', null, title), h('p', null, text))); }
  if (!/^[a-f0-9]{32}$/.test(token)) return say('bad', 'This link is not complete', 'Please open the link from the email you received, without changing it.');
  document.title = 'Your offer letter';

  function load() {
    fetch('/api/offer/' + token, { headers: { accept: 'application/json' } }).then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); }).then(function (x) {
      if (!x.ok) return say('bad', 'Offer not found', x.j.error || 'This link is not valid.');
      var o = x.j; if (o.withdrawn) return say('bad', 'This offer was withdrawn', 'Please contact the HR team if you have questions.');
      if (o.notReady) return say('', 'Not ready yet', 'This offer has not been sent to you yet. Please check again later.');
      paint(o);
    }).catch(function () { say('bad', 'Could not load the offer', 'Check your internet connection and refresh the page.'); });
  }
  function paint(o) {
    app.textContent = '';
    var d = o.data, answered = o.status === 'accepted' || o.status === 'declined';
    var top = h('div', { 'class': 'top' }, h('h1', null, 'Offer of employment'), h('button', { type: 'button', 'class': 'sec', onclick: function () { I3Offer.print({ ref_no: o.ref_no, template: o.template, data: d }, answered && o.status === 'accepted' ? { accepted: { name: o.response_name, at: o.responded_at } } : {}); } }, 'Print or save as PDF'));
    app.appendChild(top);
    if (answered) app.appendChild(h('div', { 'class': 'card msg ' + (o.status === 'accepted' ? 'ok' : 'bad') }, h('h2', null, o.status === 'accepted' ? 'You accepted this offer' : 'You declined this offer'), h('p', null, 'Recorded on ' + I3Offer.dmy(o.responded_at) + ' under the name ' + o.response_name + '. HR has been told.')));
    else if (o.expired) app.appendChild(h('div', { 'class': 'card msg bad' }, h('h2', null, 'This offer has expired'), h('p', null, 'It was valid until ' + I3Offer.dmy(o.valid_until) + '. Please contact the HR team.')));
    else if (o.revising) app.appendChild(h('div', { 'class': 'card msg' }, h('h2', null, 'A new version is being prepared'), h('p', null, 'HR is updating this letter. You can read the version you received below, but you cannot answer it until the new one is sent.')));
    app.appendChild(h('div', { 'class': 'letter', id: 'letter' }, I3Offer.render({ ref_no: o.ref_no, template: o.template, data: d }, { scale: 3.78, accepted: o.status === 'accepted' ? { name: o.response_name, at: o.responded_at } : null })));
    if (o.can_respond) app.appendChild(form(o));
  }
  function form(o) {
    var name = h('input', { type: 'text', maxlength: 100, autocomplete: 'name', id: 'nm' }), agree = h('input', { type: 'checkbox', id: 'ag' }), note = h('textarea', { rows: 3, maxlength: 300, id: 'nt' }), err = h('p', { 'class': 'err', role: 'alert' });
    var yes = h('button', { type: 'button' }, 'Accept offer'), no = h('button', { type: 'button', 'class': 'no' }, 'Decline offer');
    function send(decision) {
      err.textContent = ''; yes.disabled = no.disabled = true;
      fetch('/api/offer/' + token + '/respond', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ decision: decision, name: name.value, agree: agree.checked, note: note.value }) })
        .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
        .then(function (x) { if (!x.ok) { err.textContent = x.j.error || 'Something went wrong.'; yes.disabled = no.disabled = false; return; } load(); window.scrollTo(0, 0); })
        .catch(function () { err.textContent = 'Could not reach the server. Try again.'; yes.disabled = no.disabled = false; });
    }
    yes.addEventListener('click', function () { send('accept'); }); no.addEventListener('click', function () { if (confirm('Decline this offer? This cannot be undone.')) send('decline'); });
    return h('form', { 'class': 'card', onsubmit: function (e) { e.preventDefault(); } }, h('h2', null, 'Your answer'), h('p', { 'class': 'sub' }, 'Please answer by ' + I3Offer.dmy(o.valid_until) + '. Your typed name works as your signature.'),
      h('label', { 'class': 'f', 'for': 'nm' }, 'Type your full name as written in the letter (' + o.data.candidate_name + ')', name),
      h('div', { 'class': 'chk' }, agree, h('label', { 'for': 'ag' }, 'I have read the letter and its terms, and I accept the offer.')),
      h('label', { 'class': 'f', 'for': 'nt' }, 'Note for HR (optional)', note), err, h('div', { 'class': 'row' }, yes, no));
  }
  load();
})();
