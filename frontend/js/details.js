(function () {
  var root = document.getElementById('det');
  if (!root) return;

  var LIST_URL = '/pages/destinations.html';

  function setBusy(b) { root.setAttribute('aria-busy', b ? 'true' : 'false'); }

  function showLoading() {
    setBusy(true);
    root.innerHTML =
      '<div class="det__state" role="status">' +
        '<div class="det__skeleton" aria-hidden="true"></div>' +
        '<p class="det__state-text">Loading destination&hellip;</p>' +
      '</div>';
  }

  function showError(heading, message, canRetry) {
    setBusy(false);
    root.innerHTML =
      '<div class="det__state det__state--error" role="alert">' +
        '<h1 class="det__state-title">' + escapeHtml(heading) + '</h1>' +
        '<p class="det__state-text">' + escapeHtml(message) + '</p>' +
        '<div class="det__actions">' +
          (canRetry ? '<button type="button" class="det__btn" id="det-retry">Try again</button>' : '') +
          '<a class="det__btn det__btn--ghost" href="' + LIST_URL + '">Back to destinations</a>' +
        '</div>' +
      '</div>';
    var retry = document.getElementById('det-retry');
    if (retry) retry.addEventListener('click', load);
  }

  function nights(n) { return n + (Number(n) === 1 ? ' night' : ' nights'); }

  function money(n) {
    var p = String(formatPrice(n));
    return /EGP/i.test(p) ? p : 'EGP ' + p;
  }

  function render(d) {
    var id = String(d._id);
    var cat = d.category === 'oasis' ? 'Oasis' : 'Desert';
    var includes = Array.isArray(d.includes) ? d.includes : [];

    var media = d.image
      ? '<img class="det__img" src="' + escapeHtml(d.image) + '" alt="' + escapeHtml(d.title) + '">'
      : '';

    var list = includes.map(function (t) {
      return '<li><svg viewBox="0 0 16 12" width="16" height="12" aria-hidden="true">' +
             '<polyline points="1,6 6,11 15,1" fill="none" stroke="currentColor" stroke-width="2"/></svg>' +
             '<span>' + escapeHtml(t) + '</span></li>';
    }).join('');

    setBusy(false);
    root.innerHTML =
      '<a class="det__back" href="' + LIST_URL + '">&larr; All destinations</a>' +
      '<article class="det__grid">' +
        '<div class="det__media">' + media +
          (d.featured ? '<span class="det__badge">Featured</span>' : '') +
        '</div>' +
        '<div class="det__info">' +
          '<p class="t-label det__cat">' + escapeHtml(cat) + '</p>' +
          '<h1 class="t-h2 det__title">' + escapeHtml(d.title) + '</h1>' +
          '<p class="t-body det__desc">' + escapeHtml(d.description) + '</p>' +
          '<div class="det__card">' +
            '<div class="det__row">' +
              '<div><span class="det__k">Package</span><span class="det__v">' + escapeHtml(d.package) + '</span></div>' +
              '<div><span class="det__k">Duration</span><span class="det__v">' + escapeHtml(nights(d.duration)) + '</span></div>' +
            '</div>' +
            '<p class="det__price"><strong>' + escapeHtml(money(d.price)) + '</strong> <span>per person</span></p>' +
            (list ? '<ul class="det__includes" aria-label="Included in this package">' + list + '</ul>' : '') +
            '<a class="det__btn" href="/pages/booking.html?destination=' + encodeURIComponent(id) + '">Book this trip</a>' +
          '</div>' +
        '</div>' +
      '</article>';

    document.title = d.title + ' | Sahar';
    var img = root.querySelector('.det__img');
    if (img) img.addEventListener('error', function () { img.remove(); });
  }

  function load() {
    var id = new URLSearchParams(window.location.search).get('id');
    if (!id) {
      showError('No destination selected', 'Open a destination from the list to see its details.', false);
      return;
    }
    showLoading();
    var request;
    try { request = getDestination(id); }
    catch (e) { showError('Something went wrong', 'The page could not start: ' + e.message, true); return; }

    request.then(render).catch(function (err) {
      var msg = (err && err.message) ? err.message : '';
      if (/not found|404/i.test(msg)) {
        showError('Destination not found', 'This destination does not exist or was removed.', false);
      } else if (/invalid/i.test(msg)) {
        showError('Invalid destination', msg, false);
      } else if (err && (err.name === 'TypeError' || /cannot reach|unreachable|fetch|network|failed/i.test(msg))) {
        showError('Server unavailable', 'We could not reach the server. Make sure it is running, then try again.', true);
      } else {
        showError('We could not load this destination', msg || 'Please try again.', true);
      }
    });
  }

  load();
})();
