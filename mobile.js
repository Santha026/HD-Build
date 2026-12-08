(function () {
  'use strict';
  var app = document.getElementById('app');
  var nav = document.getElementById('nav');
  var side = document.getElementById('sidebar');
  var content = document.getElementById('content');

  var scrim = document.createElement('div');
  scrim.className = 'scrim';
  side.after(scrim);
  scrim.addEventListener('click', function () { side.classList.remove('open'); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') side.classList.remove('open');
  });

  // Bottom bar: first four menu items for this role, plus the full menu.
  var bar = document.createElement('nav');
  bar.className = 'tabbar';
  bar.setAttribute('aria-label', 'Quick navigation');
  app.appendChild(bar);

  function mark() {
    bar.querySelectorAll('[data-go]').forEach(function (b) {
      if (location.hash === '#/' + b.dataset.go) b.setAttribute('aria-current', 'page');
      else b.removeAttribute('aria-current');
    });
  }
  function add(label, route, onClick) {
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = label;
    if (route) b.dataset.go = route;
    b.addEventListener('click', onClick);
    bar.appendChild(b);
  }
  function build() {
    bar.textContent = '';
    Array.from(nav.querySelectorAll('[data-route]')).slice(0, 4).forEach(function (src) {
      add(src.textContent.trim(), src.dataset.route, function () { src.click(); });
    });
    add('Menu', null, function () { side.classList.toggle('open'); });
    mark();
  }

  // Label table cells so rows can stack as cards on phones.
  function label() {
    content.querySelectorAll('table').forEach(function (table) {
      if (!table.tHead || table.tHead.rows.length !== 1) return;
      var heads = Array.from(table.tHead.rows[0].cells, function (c) { return c.textContent.trim(); });
      table.classList.add('as-cards');
      Array.from(table.tBodies).forEach(function (body) {
        Array.from(body.rows).forEach(function (row) {
          if (row.cells.length !== heads.length) return;
          Array.from(row.cells).forEach(function (cell, i) {
            if (heads[i]) cell.dataset.th = heads[i];
          });
        });
      });
    });
  }

  new MutationObserver(build).observe(nav, { childList: true, subtree: true });
  new MutationObserver(label).observe(content, { childList: true, subtree: true });
  window.addEventListener('hashchange', mark);
  build();
  label();

  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(function () {});
})();

// Desktop display switch: side menu or top menu.
(function () {
  var button = document.createElement('button');
  button.id = 'layoutToggle';
  button.type = 'button';
  button.className = 'btn btn-ghost btn-small';
  function apply(top) {
    document.documentElement.classList.toggle('layout-top', top);
    button.textContent = top ? 'Use side menu' : 'Use top menu';
  }
  var saved = false;
  try { saved = localStorage.getItem('hapLayout') === 'top'; } catch (e) {}
  apply(saved);
  button.addEventListener('click', function () {
    var top = !document.documentElement.classList.contains('layout-top');
    apply(top);
    try { localStorage.setItem('hapLayout', top ? 'top' : 'side'); } catch (e) {}
  });
  document.querySelector('.top-actions').prepend(button);
})();
