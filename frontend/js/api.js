/* ==========================================================
   js/api.js  —  shared API helpers (global functions, no modules)
   Owner: #6.  Every function throws Error(message) on failure.
   BASE_URL is empty: pages are served by the same Express server.
   ========================================================== */

var BASE_URL = '';

/* ---------- internal request helper ---------- */
async function apiRequest(path, options) {
  var res;
  try {
    res = await fetch(BASE_URL + path, options);
  } catch (e) {
    throw new Error('Cannot reach the server. Please try again later.');
  }

  var data = null;
  try {
    data = await res.json();
  } catch (e) {
    data = null;
  }

  if (!res.ok) {
    var msg = (data && data.error) ? data.error : 'Request failed (' + res.status + ')';
    throw new Error(msg);
  }
  return data;
}

function jsonOptions(method, body) {
  return {
    method: method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  };
}

/* ---------- Destinations ---------- */
function getDestinations(params) {
  var qs = new URLSearchParams();
  Object.keys(params || {}).forEach(function (k) {
    var v = params[k];
    if (v !== undefined && v !== null && v !== '') qs.append(k, v);
  });
  var q = qs.toString();
  return apiRequest('/api/destinations' + (q ? '?' + q : ''));
}

function getDestination(id) {
  return apiRequest('/api/destinations/' + encodeURIComponent(id));
}

function createDestination(data) {
  return apiRequest('/api/destinations', jsonOptions('POST', data));
}

function updateDestination(id, data) {
  return apiRequest('/api/destinations/' + encodeURIComponent(id), jsonOptions('PUT', data));
}

function deleteDestination(id) {
  return apiRequest('/api/destinations/' + encodeURIComponent(id), { method: 'DELETE' });
}

/* ---------- Bookings ---------- */
function getBookings() {
  return apiRequest('/api/bookings');
}

function createBooking(data) {
  return apiRequest('/api/bookings', jsonOptions('POST', data));
}

/* ---------- Messages ---------- */
function createMessage(data) {
  return apiRequest('/api/messages', jsonOptions('POST', data));
}

/* ---------- Helpers ---------- */
function formatPrice(n) {
  var num = Number(n);
  if (!isFinite(num)) return '';
  return 'EGP ' + num.toLocaleString('en-US');
}

function escapeHtml(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}