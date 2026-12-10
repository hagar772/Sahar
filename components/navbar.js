/* components/navbar.js - Person 6
   Plain JS (no fetch), so it also works when the page is opened by
   double-click (file://). theme.js puts this HTML into the matching
   <div data-component=".../navbar.html"> slot.
   Links are written relative to /components ("../"); theme.js rewrites
   them for pages in the project root. */
window.SaharComponents = window.SaharComponents || {};
window.SaharComponents.navbar = `
<!-- Navbar (Person 6). Links are written relative to this folder (../),
     js/theme.js rewrites them when the page is in the project root. -->
<header class="navbar">
  <div class="navbar__inner">
    <a class="navbar__logo t-logo" href="../index.html">SAHAR</a>

    <nav class="navbar__links t-nav-link" aria-label="Main">
      <a href="../index.html">Home</a>
      <a href="../pages/destinations.html">Destinations</a>
      <a href="../pages/booking.html">Booking</a>
      <a href="../pages/about-contact.html">About us</a>
      <a href="../pages/about-contact.html#contact">Contact us</a>
    </nav>

    <button id="theme-toggle" class="theme-toggle" type="button" aria-label="Toggle light / dark theme">
      <svg class="icon-moon" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>
      <svg class="icon-sun" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4" fill="currentColor"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/></svg>
    </button>

    <a class="navbar__btn t-btn" href="../pages/booking.html">Book Now</a>
    <span class="navbar__line" aria-hidden="true"></span>
  </div>
</header>
`;