/* =====================================================================
   theme.js - 
   1) applies the saved theme (data-theme on <html>) as early as possible
   2) toggles light/dark from any #theme-toggle button
   3) loads shared components into <div data-component="..."> slots
   Load it in <head> (no defer) so there is no light->dark flash.
   NOTE: components use fetch(), so open the site with Live Server
   (http://), not by double-clicking the file (file://).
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
  function fixLinks(slot, inRoot) {
    var here = location.pathname.replace(/\/$/, '/index.html');
    slot.querySelectorAll('a[href]').forEach(function (a) {
      var href = a.getAttribute('href');
      /* component files are written relative to /components, i.e. "../x".
         Pages in /pages already match; pages in the root drop the "../". */
      if (inRoot && href.indexOf('../') === 0) a.setAttribute('href', href.slice(3));
      if (a.pathname === here && !a.hash) a.classList.add('is-active');
    });
  }

  function loadSlot(slot) {
    var url = slot.getAttribute('data-component');
    if (!url) return;
    var inRoot = url.indexOf('../') !== 0;       /* "components/x.html" => root page */
    fetch(url)
      .then(function (r) { return r.ok ? r.text() : ''; })
      .then(function (html) {
        if (!html) return;
        slot.innerHTML = html;
        fixLinks(slot, inRoot);
      })
      .catch(function () { /* file:// or offline: leave the slot empty */ });
  }

  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('[data-component]').forEach(loadSlot);
  });
})();
