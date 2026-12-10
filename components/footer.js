/* components/footer.js - Person 6
   Plain JS (no fetch), so it also works when the page is opened by
   double-click (file://). theme.js puts this HTML into the matching
   <div data-component=".../footer.html"> slot.
   Links are written relative to /components ("../"); theme.js rewrites
   them for pages in the project root. */
window.SaharComponents = window.SaharComponents || {};
window.SaharComponents.footer = `
<!-- Footer (Person 6). Same look in light and dark (as in Figma). -->
<footer class="footer">
  <div class="footer__top">
    <div class="footer__inner">
      <a class="footer__logo t-logo" href="../index.html">SAHAR</a>

      <ul class="footer__col footer__col--1">
        <li><a href="../index.html">Home</a></li>
        <li><a href="../pages/destinations.html">Destinations</a></li>
        <li><a href="../pages/booking.html">Booking</a></li>
      </ul>

      <ul class="footer__col footer__col--2">
        <li><a href="../pages/about-contact.html#contact">Contact Us</a></li>
        <li><a href="../pages/about-contact.html">About Us</a></li>
        <li><a href="#">Privacy policy</a></li>
      </ul>

      <ul class="footer__col footer__col--3">
        <li class="footer__heading">Contact Info</li>
        <li class="footer__icon-row">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25c1.1.37 2.3.57 3.6.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.3.2 2.5.57 3.6a1 1 0 0 1-.25 1z"/></svg>
          <span>+20 100 000 0000</span>
        </li>
        <li class="footer__icon-row">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/></svg>
          <span>Bahariya Oasis, Egypt</span>
        </li>
      </ul>

      <ul class="footer__col footer__col--4">
        <li><a href="mailto:hello@sahar.eg">hello@sahar.eg</a></li>
        <li><a href="mailto:trips@sahar.eg">trips@sahar.eg</a></li>
        <li><a href="mailto:support@sahar.eg">support@sahar.eg</a></li>
      </ul>
    </div>
  </div>

  <div class="footer__bottom">
    <div class="footer__inner">
      <p class="footer__copy">&copy; 2026 Sahar. All Rights Reserved.</p>
      <div class="footer__social">
        <a href="#" aria-label="LinkedIn"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.9 9.5H4V19h2.9V9.5zM5.5 5a1.7 1.7 0 1 0 0 3.4A1.7 1.7 0 0 0 5.5 5zM19 13.5c0-2.6-1.4-4.2-3.5-4.2-1.2 0-2 .6-2.4 1.2V9.5h-2.8V19h2.9v-5.2c0-1.1.5-1.9 1.5-1.9s1.4.8 1.4 1.9V19H19v-5.5z"/></svg></a>
        <a href="#" aria-label="Instagram"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r="1" fill="currentColor" stroke="none"/></svg></a>
        <a href="#" aria-label="Facebook"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.5 21v-8h2.7l.4-3.2h-3.1V7.8c0-.9.3-1.5 1.600-1.5h1.700V3.4c-.3 0-1.300-.1-2.400-.1-2.400 0-4 1.500-4 4.100v2.400H7.700V13h2.700v8z"/></svg></a>
      </div>
    </div>
  </div>
</footer>
`;