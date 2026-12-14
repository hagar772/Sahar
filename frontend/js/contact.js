/*  P9: Contact form  */
(function () {
  var form = document.getElementById('contact-form');
  if (!form) return;

  var V = window.SaharValidate;
  var msg = form.elements.message;
  var count = document.getElementById('c-count');
  var MIN_MSG = 10;
  var sendError = document.getElementById('contact-error');
  var button = form.querySelector('[type="submit"]');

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

  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    var firstBad = null;
    Object.keys(checks).forEach(function (name) {
      var el = form.elements[name];
      if (el && !validateField(el) && !firstBad) firstBad = el;
    });
    if (firstBad) { firstBad.focus(); return; }

    var data = {
      fullName: form.elements.fullName.value.trim(),
      email: form.elements.email.value.trim(),
      phone: form.elements.phone.value.trim(),
      subject: form.elements.subject.value,
      message: msg.value.trim()
    };
    sendError.hidden = true;
    button.disabled = true;
    button.textContent = 'Sending...';

    try {
      await createMessage(data);

      document.getElementById('contact-success-text').textContent =
        'Thank you, ' + data.fullName.split(' ')[0] + '! We received your message about "' +
        data.subject + '" and will reply to ' + data.email + ' within one working day.';
      form.hidden = true;
      document.getElementById('contact-success').hidden = false;
    } catch (err) {
      // keep what the visitor typed so they can try again
      sendError.textContent = 'Message not sent: ' + err.message;
      sendError.hidden = false;
    } finally {
      button.disabled = false;
      button.textContent = 'Send Message';
    }
  });

  var again = document.getElementById('contact-again');
  if (again) again.addEventListener('click', function () {
    form.reset();
    sendError.hidden = true;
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

/*  P9: About numbers that come from the data  */
(async function () {
  var places = document.getElementById('stat-destinations');
  var packs = document.getElementById('stat-packages');
  if (!places || !packs) return;

  try {
    var list = await getDestinations();
    places.textContent = list.length;
    packs.textContent = new Set(list.map(function (d) { return d.package; })).size;
  } catch (err) {
    console.error('Loading the numbers failed:', err.message);
  }
})();
