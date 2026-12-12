/* Owner: P8 (booking) + P9 (contact) -- shared file.
   Each page's block is wrapped so they don't clash. Shared helpers are on window.SaharValidate. */

/*  Shared helpers  */
window.SaharValidate = window.SaharValidate || {
  rules: {
    email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); },
    phone: function (v) { return /^(\+?20|0)?1[0125]\d{8}$/.test(v.replace(/[\s-]/g, '')); },
    name:  function (v) { return v.trim().length >= 3 && /^[\p{L}\s'.-]+$/u.test(v.trim()); }
  },
  showError: function (input, msg) {
    var box = input.closest('.field');
    var out = box && box.querySelector('.field__error');
    input.setAttribute('aria-invalid', 'true');
    if (box) box.classList.add('field--invalid');
    if (out) { out.textContent = msg; out.hidden = false; }
  },
  clearError: function (input) {
    var box = input.closest('.field');
    var out = box && box.querySelector('.field__error');
    input.removeAttribute('aria-invalid');
    if (box) box.classList.remove('field--invalid');
    if (out) { out.textContent = ''; out.hidden = true; }
  }
};

/*  P8: Booking form */
(function () {
  var form = document.getElementById('booking-form');
  if (!form) return;

  var V = window.SaharValidate;
  var pkgError = document.getElementById('package-error');
  var dateInput = form.elements.date;
  var guests = form.elements.guests;

  // earliest bookable date = tomorrow
  var t = new Date(); t.setDate(t.getDate() + 1);
  dateInput.min = t.toISOString().slice(0, 10);

  function selectedPackage() {
    var r = document.querySelector('input[name="package"]:checked');
    return r ? { name: r.value, price: Number(r.closest('.package').dataset.price) } : null;
  }

  function updateSummary() {
    var p = selectedPackage();
    var n = Math.max(1, parseInt(guests.value, 10) || 1);
    document.getElementById('sum-package').textContent = p ? p.name : 'Not selected';
    document.getElementById('sum-guests').textContent = n;
    document.getElementById('sum-total').textContent =
      'EGP ' + (p ? p.price * n : 0).toLocaleString('en-US');
  }

  // each check returns an error message, or '' when valid
  var checks = {
    fullName: function (el) {
      if (!el.value.trim()) return 'Please enter your full name.';
      if (!V.rules.name(el.value)) return 'Name must be at least 3 letters (letters only).';
      return '';
    },
    email: function (el) {
      if (!el.value.trim()) return 'Please enter your email.';
      return V.rules.email(el.value.trim()) ? '' : 'Enter a valid email, e.g. you@example.com.';
    },
    phone: function (el) {
      if (!el.value.trim()) return 'Please enter your phone number.';
      return V.rules.phone(el.value) ? '' : 'Enter a valid Egyptian mobile number, e.g. 01012345678.';
    },
    date: function (el) {
      if (!el.value) return 'Please choose a trip date.';
      return el.value < el.min ? 'Trip date must be in the future.' : '';
    },
    guests: function (el) {
      var n = Number(el.value);
      if (!el.value) return 'Please enter the number of guests.';
      if (!Number.isInteger(n) || n < 1 || n > 12) return 'Guests must be a whole number from 1 to 12.';
      return '';
    },
    destination: function (el) { return el.value ? '' : 'Please choose a destination.'; },
    terms: function (el) { return el.checked ? '' : 'You must accept the terms to continue.'; }
  };

  function validateField(el) {
    var fn = checks[el.name];
    if (!fn) return true;
    var msg = fn(el);
    if (msg) { V.showError(el, msg); return false; }
    V.clearError(el);
    return true;
  }

  function validatePackage() {
    var ok = !!selectedPackage();
    pkgError.hidden = ok;
    pkgError.textContent = ok ? '' : 'Please select a package.';
    return ok;
  }

  // live feedback: validate on blur, re-validate while fixing an invalid field
  Object.keys(checks).forEach(function (name) {
    var el = form.elements[name];
    if (!el) return;
    el.addEventListener('blur', function () { validateField(el); });
    el.addEventListener(el.type === 'checkbox' || el.tagName === 'SELECT' ? 'change' : 'input', function () {
      if (el.getAttribute('aria-invalid')) validateField(el);
    });
  });
  document.querySelectorAll('input[name="package"]').forEach(function (r) {
    r.addEventListener('change', function () { validatePackage(); updateSummary(); });
  });
  guests.addEventListener('input', updateSummary);

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var firstBad = null;
    var okPkg = validatePackage();
    if (!okPkg) firstBad = document.querySelector('input[name="package"]');
    Object.keys(checks).forEach(function (name) {
      var el = form.elements[name];
      if (el && !validateField(el) && !firstBad) firstBad = el;
    });
    if (firstBad) { firstBad.focus(); return; }

    var p = selectedPackage();
    var n = Number(guests.value);
    var booking = {
      package: p.name, total: p.price * n, guests: n,
      name: form.elements.fullName.value.trim(), email: form.elements.email.value.trim(),
      phone: form.elements.phone.value.trim(), date: dateInput.value,
      destination: form.elements.destination.value, notes: form.elements.notes.value.trim()
    };
    try { localStorage.setItem('saharBooking', JSON.stringify(booking)); } catch (err) {}

    document.getElementById('booking-success-text').textContent =
      'Thank you, ' + booking.name.split(' ')[0] + '! ' + booking.package + ' for ' + n +
      (n === 1 ? ' guest' : ' guests') + ' on ' + booking.date + ' (EGP ' +
      booking.total.toLocaleString('en-US') + '). We will confirm at ' + booking.email + '.';
    form.hidden = true;
    document.querySelector('.booking__packages').hidden = true;
    document.getElementById('booking-success').hidden = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
// prefill destination from ?destination=...
  try {
    var wanted = new URLSearchParams(location.search).get('destination');
    if (wanted) {
      var sel = form.elements.destination;
      Array.prototype.some.call(sel.options, function (o) {
        if (o.value.toLowerCase() === wanted.trim().toLowerCase()) { sel.value = o.value; return true; }
      });
    }
  } catch (err) {}
  updateSummary();
})();

/*  P9: Contact form  */
(function () {
  var form = document.getElementById('contact-form');
  if (!form) return;

  var V = window.SaharValidate;
  var msg = form.elements.message;
  var count = document.getElementById('c-count');
  var MIN_MSG = 10;

  // each check returns an error message, or '' when valid
  var checks = {
    fullName: function (el) {
      if (!el.value.trim()) return 'Please enter your full name.';
      if (!V.rules.name(el.value)) return 'Name must be at least 3 letters (letters only).';
      return '';
    },
    email: function (el) {
      if (!el.value.trim()) return 'Please enter your email.';
      return V.rules.email(el.value.trim()) ? '' : 'Enter a valid email, e.g. you@example.com.';
    },
    phone: function (el) {
      // optional: only checked when something is typed
      if (!el.value.trim()) return '';
      return V.rules.phone(el.value) ? '' : 'Enter a valid Egyptian mobile number, e.g. 01012345678.';
    },
    subject: function (el) { return el.value ? '' : 'Please choose a subject.'; },
    message: function (el) {
      var t = el.value.trim();
      if (!t) return 'Please write your message.';
      if (t.length < MIN_MSG) return 'Message must be at least ' + MIN_MSG + ' characters.';
      return '';
    }
  };

  function validateField(el) {
    var fn = checks[el.name];
    if (!fn) return true;
    var m = fn(el);
    if (m) { V.showError(el, m); return false; }
    V.clearError(el);
    return true;
  }

  function updateCount() {
    count.textContent = msg.value.length + ' / ' + msg.maxLength;
  }

  // live feedback: validate on blur, re-validate while fixing an invalid field
  Object.keys(checks).forEach(function (name) {
    var el = form.elements[name];
    if (!el) return;
    el.addEventListener('blur', function () { validateField(el); });
    el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', function () {
      if (el.getAttribute('aria-invalid')) validateField(el);
    });
  });
  msg.addEventListener('input', updateCount);

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var firstBad = null;
    Object.keys(checks).forEach(function (name) {
      var el = form.elements[name];
      if (el && !validateField(el) && !firstBad) firstBad = el;
    });
    if (firstBad) { firstBad.focus(); return; }

    var data = {
      name: form.elements.fullName.value.trim(),
      email: form.elements.email.value.trim(),
      phone: form.elements.phone.value.trim(),
      subject: form.elements.subject.value,
      message: msg.value.trim()
    };
    try { localStorage.setItem('saharContact', JSON.stringify(data)); } catch (err) {}

    document.getElementById('contact-success-text').textContent =
      'Thank you, ' + data.name.split(' ')[0] + '! We received your message about "' +
      data.subject + '" and will reply to ' + data.email + ' within one working day.';
    form.hidden = true;
    document.getElementById('contact-success').hidden = false;
  });

  var again = document.getElementById('contact-again');
  if (again) again.addEventListener('click', function () {
    form.reset();
    Object.keys(checks).forEach(function (name) {
      var el = form.elements[name];
      if (el) V.clearError(el);
    });
    updateCount();
    document.getElementById('contact-success').hidden = true;
    form.hidden = false;
    form.elements.fullName.focus();
  });

  updateCount();
})();

