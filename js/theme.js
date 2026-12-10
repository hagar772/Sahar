/* =====================================================================
   theme.js 
   1) applies the saved theme (data-theme on <html>) as early as possible
   2) toggles light/dark from any #theme-toggle button
   3) fills shared components into <div data-component="..."> slots
   Load it in <head> (no defer) so there is no light->dark flash.

   Components are plain JS files (components/navbar.js, footer.js), loaded
   with a <script> tag, so everything works on file:// (double-click) AND
   on Live Server. The slot's data-component value only decides the name
   and the folder, e.g. "../components/navbar.html" -> navbar.js.
   ===================================================================== */
(function () {
  var root = document.documentElement;
  var KEY = 'sahar-theme';

  /* 1) saved theme */
  var saved = 'light';
  try { if (localStorage.getItem(KEY) === 'dark') saved = 'dark'; } catch (e) {}
  root.setAttribute('data-theme', saved);

  /* 2) toggle (event delegation: the button is injected later) */
  document.addEventListener('click', function (e) {
    if (!e.target.closest('#theme-toggle')) return;
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem(KEY, next); } catch (err) {}
  });

  /* 3) components */
  function render(slot, name, inRoot) {
    var html = window.SaharComponents && window.SaharComponents[name];
    if (!html) return;
    slot.innerHTML = html;
    /* component links are written relative to /components ("../x").
       Pages in /pages already match; pages in the root drop the "../". */
    if (inRoot) {
      slot.querySelectorAll('a[href]').forEach(function (a) {
        var href = a.getAttribute('href');
        if (href.indexOf('../') === 0) a.setAttribute('href', href.slice(3));
      });
    }
  }

  function loadSlot(slot) {
    var url = slot.getAttribute('data-component');
    if (!url) return;
    var inRoot = url.indexOf('../') !== 0;               /* "components/x.html" => root page */
    var name = url.split('/').pop().replace(/\.html.*$/, '');
    var src = url.replace(/\.html.*$/, '.js');

    if (window.SaharComponents && window.SaharComponents[name]) {
      render(slot, name, inRoot);
      return;
    }
    var s = document.createElement('script');
    s.src = src;
    s.onload = function () { render(slot, name, inRoot); };
    document.head.appendChild(s);
  }

  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('[data-component]').forEach(loadSlot);
  });
})();