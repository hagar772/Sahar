/* Owner: P8 (booking code only).
   Shared helpers are on window.SaharValidate -- the contact page loads this file too,
   then js/contact.js. */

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

/* P8: Booking form */
(function () {
  var form = document.getElementById('booking-form');
  if (!form) return;

  var V = window.SaharValidate;
  var pkgError = document.getElementById('package-error');
  var dateInput = form.elements.date;
  var guests = form.elements.guests;
  var destinationSelect = form.elements.destination;
  var packagesContainer = document.getElementById('packages-container');

  var destinations = [];
  var packages = {};

  // Earliest bookable date = tomorrow
  var t = new Date();
  t.setDate(t.getDate() + 1);
  dateInput.min = [
    t.getFullYear(),
    String(t.getMonth() + 1).padStart(2, '0'),
    String(t.getDate()).padStart(2, '0')
  ].join('-');

  function showMessage(message) {
    pkgError.textContent = message;
    pkgError.hidden = false;
  }

  function clearMessage() {
    pkgError.textContent = '';
    pkgError.hidden = true;
  }

  function selectedPackage() {
    var radio = form.querySelector('input[name="package"]:checked');
    if (!radio) return null;

    return {
      name: radio.value,
      price: Number(radio.closest('.package').dataset.price)
    };
  }

  function updateSummary() {
    var p = selectedPackage();
    var n = Math.max(1, parseInt(guests.value, 10) || 1);

    document.getElementById('sum-package').textContent =
      p ? p.name : 'Not selected';

    document.getElementById('sum-guests').textContent = n;

    document.getElementById('sum-total').textContent =
      'EGP ' + (p ? p.price * n : 0).toLocaleString('en-US');
  }

  // Build package cards using API data
  function renderPackages() {
    packagesContainer.innerHTML = '';

    Object.keys(packages).forEach(function (name) {
      var pkg = packages[name];
      var label = document.createElement('label');

      label.className = 'package' +
        (name === 'Milky Way Escape' ? ' package--featured' : '');

      label.dataset.price = pkg.price;

      var radio = document.createElement('input');
      radio.type = 'radio';
      radio.name = 'package';
      radio.value = name;
      radio.required = true;
      radio.setAttribute('form', 'booking-form');

      var body = document.createElement('span');
      body.className = 'package__body';

      if (name === 'Milky Way Escape') {
        var badge = document.createElement('span');
        badge.className = 'package__badge';
        badge.textContent = 'Most popular';
        body.appendChild(badge);
      }

      var title = document.createElement('span');
      title.className = 'package__name';
      title.textContent = name;

      var duration = document.createElement('span');
      duration.className = 'package__duration';
      duration.textContent = pkg.duration + ' nights';

      var price = document.createElement('span');
      price.className = 'package__price';

      var strong = document.createElement('strong');
      strong.textContent = 'EGP ' + pkg.price.toLocaleString('en-US');

      price.appendChild(strong);
      price.appendChild(document.createTextNode(' / person'));

      var list = document.createElement('ul');
      list.className = 'package__list';

      pkg.includes.forEach(function (item) {
        var li = document.createElement('li');
        li.textContent = item;
        list.appendChild(li);
      });

      body.appendChild(title);
      body.appendChild(duration);
      body.appendChild(price);
      body.appendChild(list);

      label.appendChild(radio);
      label.appendChild(body);
      packagesContainer.appendChild(label);

      radio.addEventListener('change', function () {
        updateDestinations();
        validatePackage();
        updateSummary();
      });
    });
  }

  // Show only destinations belonging to the selected package
  function updateDestinations(preferredId) {
    var p = selectedPackage();

    destinationSelect.innerHTML = '';

    var placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.textContent = p
      ? 'Choose a destination'
      : 'Choose a package first';

    destinationSelect.appendChild(placeholder);

    if (!p) {
      destinationSelect.disabled = true;
      return;
    }

    destinationSelect.disabled = false;

    destinations
      .filter(function (d) {
        return d.package === p.name;
      })
      .forEach(function (d) {
        var option = document.createElement('option');
        option.value = d._id;
        option.textContent = d.title;
        destinationSelect.appendChild(option);
      });

    if (preferredId) {
      destinationSelect.value = preferredId;
    }
  }

  // Load destinations from the API
  async function loadDestinations() {
    try {
      var result = await getDestinations();

      destinations = Array.isArray(result)
        ? result
        : (result.destinations || result.data || []);

      if (!Array.isArray(destinations) || !destinations.length) {
        throw new Error('No destinations were returned by the server.');
      }

      // Build unique packages from destination data
      destinations.forEach(function (d) {
        if (!packages[d.package]) {
          packages[d.package] = {
            price: d.price,
            duration: d.duration,
            includes: d.includes || []
          };
        }
      });

      renderPackages();

      // Handle destination ID passed in the URL
      var wanted = new URLSearchParams(location.search).get('destination');

      if (wanted) {
        var destination = destinations.find(function (d) {
          return d._id === wanted;
        });

        if (destination) {
          var radio = form.querySelector(
            'input[name="package"][value="' + destination.package + '"]'
          );

          if (radio) {
            radio.checked = true;
            updateDestinations(destination._id);
          }
        }
      }

      updateSummary();

    } catch (err) {
      showMessage('Could not load destinations. Please try again later.');
      console.error('Loading destinations failed:', err);
    }
  }

  // Validation rules
  var checks = {
    fullName: function (el) {
      if (!el.value.trim()) return 'Please enter your full name.';
      if (!V.rules.name(el.value))
        return 'Name must be at least 3 letters (letters only).';
      return '';
    },

    email: function (el) {
      if (!el.value.trim()) return 'Please enter your email.';
      return V.rules.email(el.value.trim())
        ? ''
        : 'Enter a valid email, e.g. you@example.com.';
    },

    phone: function (el) {
      if (!el.value.trim()) return 'Please enter your phone number.';
      return V.rules.phone(el.value)
        ? ''
        : 'Enter a valid Egyptian mobile number, e.g. 01012345678.';
    },

    date: function (el) {
      if (!el.value) return 'Please choose a trip date.';
      return el.value < el.min
        ? 'Trip date must be in the future.'
        : '';
    },

    guests: function (el) {
      var n = Number(el.value);
      if (!el.value) return 'Please enter the number of guests.';
      if (!Number.isInteger(n) || n < 1 || n > 12)
        return 'Guests must be a whole number from 1 to 12.';
      return '';
    },

    destination: function (el) {
      return el.value ? '' : 'Please choose a destination.';
    },

    terms: function (el) {
      return el.checked ? '' : 'You must accept the terms to continue.';
    }
  };

  function validateField(el) {
    var fn = checks[el.name];
    if (!fn) return true;

    var msg = fn(el);

    if (msg) {
      V.showError(el, msg);
      return false;
    }

    V.clearError(el);
    return true;
  }

  function validatePackage() {
    var ok = !!selectedPackage();

    pkgError.hidden = ok;
    if (!ok) pkgError.textContent = 'Please select a package.';

    return ok;
  }

  // Live validation
  Object.keys(checks).forEach(function (name) {
    var el = form.elements[name];
    if (!el) return;

    el.addEventListener('blur', function () {
      validateField(el);
    });

    el.addEventListener(
      el.type === 'checkbox' || el.tagName === 'SELECT'
        ? 'change'
        : 'input',
      function () {
        if (el.getAttribute('aria-invalid')) validateField(el);
      }
    );
  });

  guests.addEventListener('input', updateSummary);

  // Submit booking to MongoDB through the API
  form.addEventListener('submit', async function (e) {
    e.preventDefault();

    var firstBad = null;
    var okPkg = validatePackage();

    if (!okPkg) firstBad = packagesContainer.querySelector('input');

    Object.keys(checks).forEach(function (name) {
      var el = form.elements[name];

      if (el && !validateField(el) && !firstBad) {
        firstBad = el;
      }
    });

    if (firstBad) {
      firstBad.focus();
      return;
    }

    var p = selectedPackage();
    var n = Number(guests.value);

    var booking = {
      fullName: form.elements.fullName.value.trim(),
      email: form.elements.email.value.trim(),
      phone: form.elements.phone.value.trim(),
      date: dateInput.value,
      guests: n,
      destination: destinationSelect.value,
      package: p.name,
      notes: form.elements.notes.value.trim()
    };

    var submitButton = form.querySelector('[type="submit"]');
    submitButton.disabled = true;
    submitButton.textContent = 'Submitting...';

    try {
      await createBooking(booking);

      document.getElementById('booking-success-text').textContent =
        'Thank you, ' + booking.fullName.split(' ')[0] +
        '! Your ' + booking.package + ' booking for ' + n +
        (n === 1 ? ' guest' : ' guests') +
        ' on ' + booking.date +
        ' has been received. We will confirm at ' + booking.email + '.';

      form.hidden = true;
      document.querySelector('.booking__packages').hidden = true;
      document.getElementById('booking-success').hidden = false;

      window.scrollTo({ top: 0, behavior: 'smooth' });

    } catch (err) {
      showMessage(err.message || 'Booking failed. Please try again.');
      console.error('Booking submission failed:', err);

    } finally {
      submitButton.disabled = false;
      submitButton.textContent = 'Confirm Booking';
    }
  });

  loadDestinations();
  updateSummary();
})();