/* Owner: P7 -- destinations page.
   The cards are built from the API (GET /api/destinations): no hard-coded data.
   Uses the global helpers from js/api.js (#6): getDestinations, formatPrice, escapeHtml. */
(function () {
  let grid = document.getElementById('dest-grid');
  let search = document.getElementById('dest-search');
  let chips = document.querySelectorAll('.dest__chip');
  let empty = document.getElementById('dest-empty');
  let status = document.getElementById('dest-status');
  if (!grid || !search) return;

  let activeFilter = 'all';   // all | oasis | desert
  let requestId = 0;          // lets us ignore an old response that arrives late
  let timer = null;           // search debounce

  function hideStatus() { status.hidden = true; status.textContent = ''; }

  function showLoading() {
    grid.innerHTML = '';
    empty.hidden = true;
    grid.setAttribute('aria-busy', 'true');
    status.textContent = 'Loading destinations...';
    status.hidden = false;
  }

  function showError(message) {
    grid.innerHTML = '';
    empty.hidden = true;
    grid.setAttribute('aria-busy', 'false');
    status.textContent = '';
    let text = document.createElement('p');
    text.textContent = message;
    let retry = document.createElement('button');
    retry.type = 'button';
    retry.className = 'dest__retry t-btn';
    retry.textContent = 'Try again';
    retry.addEventListener('click', load);
    status.appendChild(text);
    status.appendChild(retry);
    status.hidden = false;
  }

  function cardHtml(d) {
    let id = encodeURIComponent(d._id);
    let details = '/pages/details.html?id=' + id;
    let booking = '/pages/booking.html?destination=' + id;
    let nights = d.duration + (d.duration === 1 ? ' night' : ' nights');
    let img = d.image
      ? '<img src="' + escapeHtml(d.image) + '" alt="' + escapeHtml(d.title) + '" loading="lazy" onerror="this.remove()">'
      : '';

    return '<article class="dest-card">' +
      '<div class="dest-card__media"><a class="dest-card__link" href="' + details + '" aria-label="View ' + escapeHtml(d.title) + '"></a>' + img + '</div>' +
      '<div class="dest-card__body">' +
        '<h2 class="dest-card__name"><a href="' + details + '">' + escapeHtml(d.title) + '</a></h2>' +
        '<p class="dest-card__text">' + escapeHtml(d.description) + '</p>' +
        '<p class="dest-card__meta"><span>' + escapeHtml(d.package) + ' · ' + escapeHtml(nights) + '</span>' +
          '<strong>From ' + escapeHtml(formatPrice(d.price)) + '</strong></p>' +
        '<a class="dest-card__btn t-btn" href="' + booking + '">Book this trip</a>' +
      '</div>' +
    '</article>';
  }

  function render(list) {
    grid.setAttribute('aria-busy', 'false');
    hideStatus();
    if (!Array.isArray(list) || !list.length) {
      grid.innerHTML = '';
      empty.hidden = false;
      return;
    }
    empty.hidden = true;
    grid.innerHTML = list.map(cardHtml).join('');
  }

  function load() {
    if (typeof getDestinations !== 'function') {
      showError('The page could not start (js/api.js is missing).');
      return;
    }
    let params = {};
    if (activeFilter !== 'all') params.category = activeFilter;
    let q = search.value.trim();
    if (q) params.search = q;

    let myRequest = ++requestId;
    showLoading();
    getDestinations(params)
      .then(function (list) {
        if (myRequest === requestId) render(list);
      })
      .catch(function (err) {
        if (myRequest !== requestId) return;
        // api.js already gives a clear message (server down, 400, 404...)
        showError((err && err.message) || 'Something went wrong. Please try again.');
      });
  }

  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      chips.forEach(function (c) { c.classList.remove('is-active'); });
      chip.classList.add('is-active');
      activeFilter = chip.dataset.filter;
      load();
    });
  });

  // wait a moment after typing, so we do not call the API on every key
  search.addEventListener('input', function () {
    clearTimeout(timer);
    timer = setTimeout(load, 300);
  });

  load();
})();
