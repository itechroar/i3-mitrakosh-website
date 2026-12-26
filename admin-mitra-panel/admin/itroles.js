// IT roles: add, edit and remove the roles that exit and employment letters are worded from.
(function (root) {
  'use strict';
  root.I3RolesAdmin = { view: function (c) {
    var h = c.h, api = c.api, toast = c.toast, fail = c.fail, can = c.can, clear = c.clear, modal = c.modal, confirmBox = c.confirmBox;
    var box = h('div', null), list = [], families = [], q = '', fam = '', canEdit = can('exit.manage');
    function lines(a) { return (a || []).join('\n'); }

    function load() {
      api('GET', '/exit/roles').then(function (r) { list = r.roles; families = r.families; paint(); }).catch(function (e) { clear(box); box.appendChild(h('div', { 'class': 'card' }, h('p', null, e.message))); });
    }
    function paint() {
      clear(box);
      box.appendChild(h('h1', null, 'IT roles'));
      box.appendChild(h('p', { 'class': 'sub' }, 'Each role says what the person does, what it needs, and what must be handed over on exit. Letters for an employee use the matching role, so the offer, appointment, relieving and experience letters carry the right details.'));
      var search = h('input', { type: 'search', placeholder: 'Search roles', 'aria-label': 'Search roles', value: q }), ft = h('select', { 'aria-label': 'Group' }, [h('option', { value: '' }, 'All groups')].concat(families.map(function (f) { var o = h('option', { value: f }, f); if (f === fam) o.selected = true; return o; })));
      search.addEventListener('input', function () { q = search.value; rows(); }); ft.addEventListener('change', function () { fam = ft.value; rows(); });
      var add = h('button', { type: 'button', onclick: function () { edit(null); } }, 'Add role'); if (!canEdit) add.disabled = true;
      var body = h('div', null);
      box.appendChild(h('div', { 'class': 'card' }, h('div', { 'class': 'ofbar' }, search, ft, h('span', { 'class': 'sp' }), h('span', { 'class': 'sub' }, list.length + ' roles'), add), body));
      function rows() {
        clear(body);
        var f = list.filter(function (r) { var t = (r.name + ' ' + r.aliases + ' ' + r.family + ' ' + r.skills.join(' ')).toLowerCase(); return (!q || t.indexOf(q.toLowerCase()) > -1) && (!fam || r.family === fam); });
        if (!f.length) return body.appendChild(h('p', { 'class': 'sub' }, 'No roles match. Change the search, or add a role.'));
        families.forEach(function (g) {
          var gs = f.filter(function (r) { return r.family === g; }); if (!gs.length) return;
          body.appendChild(h('div', { 'class': 'rl-grp' }, h('h3', null, g), h('span', null, gs.length + (gs.length === 1 ? ' role' : ' roles'))));
          body.appendChild(h('div', { 'class': 'tblw' }, h('table', { 'class': 'tbl rl-tbl' }, h('colgroup', null, ['c-role', 'c-need', 'c-use', 'c-act'].map(function (x) { return h('col', { 'class': x }); })), h('thead', null, h('tr', null, ['Role', 'Needs', 'In use', ''].map(function (x) { return h('th', null, x); }))), h('tbody', null, gs.map(function (r) {
            return h('tr', null, h('td', null, h('b', null, r.name), r.active ? null : h('span', { 'class': 'pill bad' }, 'Inactive'), h('div', { 'class': 'sub' }, r.summary)),
              h('td', null, (r.min_years ? r.min_years + '+ years' : 'Freshers welcome'), h('div', { 'class': 'sub' }, r.qualification)),
              h('td', null, String(r.used)),
              h('td', { 'class': 'r' }, h('button', { type: 'button', 'class': 'sec sm', onclick: function () { edit(r); } }, canEdit ? 'Edit' : 'View')));
          })))));
        });
      }
      rows();
    }

    function edit(r) {
      var f = {}, E = {}, view = !canEdit;
      function fld(k, label, o) {
        o = o || {}; var el = o.area ? h('textarea', { rows: o.rows || 4, maxlength: o.max || 2500 }) : o.sel ? h('select', null, [h('option', { value: '' }, 'Choose')].concat(families.map(function (x) { return h('option', { value: x }, x); }))) : h('input', { type: o.type || 'text', maxlength: o.max || 120, min: 0, max: 40 });
        el.value = r ? (o.list ? lines(r[k]) : r[k] == null ? '' : r[k]) : (k === 'min_years' ? 0 : ''); if (view) el.disabled = true; f[k] = el; E[k] = h('small', { 'class': 'ferr' });
        return h('label', { 'class': 'f' + (o.wide ? ' wide' : '') }, label, o.hint ? h('small', { 'class': 'sub' }, o.hint) : null, el, E[k]);
      }
      var active = h('input', { type: 'checkbox' }); active.checked = r ? r.active : true; active.disabled = view;
      var body = h('div', { 'class': 'ofg' }, fld('name', 'Role name', { max: 80 }), fld('family', 'Group', { sel: 1 }), fld('summary', 'What the role does', { area: 1, rows: 2, wide: 1, max: 300 }),
        fld('aliases', 'Other names (comma separated)', { wide: 1, max: 300, hint: 'Used to match an employee\'s designation, for example "Software Engineer (Backend), Java Developer".' }),
        fld('responsibilities', 'Responsibilities', { area: 1, list: 1, rows: 6, wide: 1, hint: 'One per line.' }), fld('skills', 'Required skills', { area: 1, list: 1, rows: 4, hint: 'One per line.' }), fld('tools', 'Tools and technologies', { area: 1, list: 1, rows: 4, hint: 'One per line.' }),
        fld('qualification', 'Qualification', { wide: 1, max: 220 }), fld('min_years', 'Minimum experience (years)', { type: 'number', max: 3 }),
        fld('handover', 'Handover checklist on exit', { area: 1, list: 1, rows: 5, wide: 1, hint: 'One per line. Printed in the relieving letter.' }),
        h('label', { 'class': 'ofimg wide' }, active, h('span', null, 'Active (inactive roles cannot be picked for new employees)')));
      var m, btns = [h('button', { type: 'button', 'class': 'sec', onclick: function () { m.close(); } }, view ? 'Close' : 'Cancel')];
      function payload() { var p = { active: active.checked }; Object.keys(f).forEach(function (k) { p[k] = f[k].value; }); return p; }
      function showErr(e) { Object.keys(E).forEach(function (k) { E[k].textContent = ''; }); if (e.data && e.data.errors) { var first; Object.keys(e.data.errors).forEach(function (k) { if (E[k]) { E[k].textContent = e.data.errors[k]; first = first || k; } }); if (first && f[first].focus) f[first].focus(); } else fail(e); }
      if (!view) {
        var ok = h('button', { type: 'button', onclick: function () { ok.disabled = true; api(r ? 'PUT' : 'POST', '/exit/roles' + (r ? '/' + r.id : ''), payload()).then(function () { m.close(); toast('Saved'); load(); }).catch(function (e) { ok.disabled = false; showErr(e); }); } }, 'Save');
        if (r) {
          btns.unshift(h('button', { type: 'button', 'class': 'sec', onclick: function () { api('POST', '/exit/roles/' + r.id + '/duplicate').then(function () { m.close(); toast('Copy created'); load(); }).catch(fail); } }, 'Duplicate'));
          btns.unshift(h('button', { type: 'button', 'class': 'danger', onclick: function () { confirmBox('Delete ' + r.name, r.used ? r.used + ' employee(s) use this role, so it cannot be deleted. Mark it inactive instead.' : 'This removes the role.', 'Delete').then(function (y) { if (y) api('DELETE', '/exit/roles/' + r.id).then(function () { m.close(); toast('Deleted'); load(); }).catch(fail); }); } }, 'Delete'));
        }
        btns.push(ok);
      }
      m = modal(r ? r.name : 'Add a role', body, btns, true);
    }
    load();
    return box;
  } };
})(window);
