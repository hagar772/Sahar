
/* ==================================================
   SAHAR - SLIDERS
   1. Testimonials Slider
   2. Service Areas Carousel
   Plain JavaScript - No Libraries
================================================== */

(function () {
  'use strict';

  /* ---------- TOUCHPAD SWIPE ---------- */

  function onSwipe(el, next, prev) {
    var locked = false;

    el.addEventListener('wheel', function (e) {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;

      e.preventDefault();

      if (locked || Math.abs(e.deltaX) < 20) return;

      locked = true;

      if (e.deltaX > 0) next();
      else prev();

      setTimeout(function () {
        locked = false;
      }, 800);

    }, { passive: false });
  }


  /* ==================================================
     1. TESTIMONIALS SLIDER
  ================================================== */

  function initTestimonials() {

    var root = document.getElementById('testimonials');
    if (!root) return;

    var track = root.querySelector('.testi__track');
    var cards = Array.prototype.slice.call(
      root.querySelectorAll('.review')
    );

    var dotsBox = root.querySelector('.testi__dots');
    var prevBtn = root.querySelector('.testi__arrow--prev');
    var nextBtn = root.querySelector('.testi__arrow--next');
    var viewport = root.querySelector('.testi__viewport');

    if (
      !track || !dotsBox || !prevBtn ||
      !nextBtn || !viewport || cards.length < 2
    ) return;

    var visible = 2;
    var pages = Math.max(1, cards.length - visible + 1);

    /* Start with Stephen and Robert */
    var index = Math.min(2, pages - 1);

    var dots = [];

    dotsBox.innerHTML = '';

    for (var i = 0; i < pages; i++) {

      var dot = document.createElement('button');

      dot.type = 'button';
      dot.className = 'testi__dot';

      dot.setAttribute(
        'aria-label',
        'Show review pair ' + (i + 1)
      );

      dot.setAttribute('aria-controls', 'testimonials');

      (function (page) {
        dot.addEventListener('click', function () {
          go(page);
        });
      })(i);

      dotsBox.appendChild(dot);
      dots.push(dot);
    }


    function getStep() {

      var cardWidth =
        cards[0].getBoundingClientRect().width;

      var styles = window.getComputedStyle(track);

      var gap =
        parseFloat(styles.columnGap || styles.gap) || 0;

      return cardWidth + gap;
    }


    function go(nextIndex) {

      index = (nextIndex + pages) % pages;

      track.style.transform =
        'translate3d(' + (-index * getStep()) + 'px, 0, 0)';

      dots.forEach(function (dot, i) {

        var active = i === index;

        dot.classList.toggle('is-active', active);

        dot.setAttribute(
          'aria-selected',
          active ? 'true' : 'false'
        );

        dot.setAttribute(
          'tabindex',
          active ? '0' : '-1'
        );

      });
    }


    prevBtn.addEventListener('click', function () {
      go(index - 1);
    });

    nextBtn.addEventListener('click', function () {
      go(index + 1);
    });

    window.addEventListener('resize', function () {
      go(index);
    });

    go(index);

    onSwipe(
      viewport,
      function () { go(index + 1); },
      function () { go(index - 1); }
    );

  }


  /* ==================================================
     2. SERVICE AREAS CAROUSEL
  ================================================== */

  /* Fetch featured destinations, build the slides, then start the carousel. */
  function loadAreas() {

    var box = document.getElementById('areas-carousel');
    var status = document.getElementById('areas-status');

    if (!box) return;

    function showStatus(text, isError) {
      if (!status) return;
      status.textContent = text;
      status.hidden = false;
      status.classList.toggle('is-error', !!isError);
    }

    showStatus('Loading destinations…', false);

    getDestinations({ featured: 'true' }).then(function (list) {

      if (!Array.isArray(list) || !list.length) {
        showStatus('No destinations available yet.', true);
        return;
      }

      var html = list.map(function (d) {
        return '<figure class="slide" data-name="' + escapeHtml(d.title) + '">' +
          '<img src="' + escapeHtml(d.image) + '" alt="' + escapeHtml(d.title) + '">' +
          '</figure>';
      }).join('');

      box.insertAdjacentHTML('beforeend', html);
      if (status) status.hidden = true;
      initAreas();

    }).catch(function (err) {
      showStatus('Could not load destinations: ' + err.message, true);
    });
  }

  function initAreas() {

    var box = document.getElementById('areas-carousel');

    if (!box) return;

    var slides = Array.prototype.slice.call(
      box.querySelectorAll('.slide')
    );

    var nameEl = box.querySelector('.carousel__name');
    var thumb = box.querySelector('.carousel__thumb');

    var n = slides.length;

    if (!n || !nameEl || !thumb) return;

    var current = 0;
    var timer = null;

    var THUMB_MIN = 107;
    var THUMB_MAX = 369;


    /* ---------- RENDER ---------- */

    function render() {

      slides.forEach(function (s, i) {

        var d = (i - current + n) % n;

        s.classList.remove(
          'is-active',
          'is-next',
          'is-prev',
          'is-hidden-left',
          'is-hidden-right'
        );

        if (d === 0) {
          s.classList.add('is-active');
        }

        else if (d === 1) {
          s.classList.add('is-next');
        }

        else if (d === n - 1) {
          s.classList.add('is-prev');
        }

        else if (d <= n / 2) {
          s.classList.add('is-hidden-right');
        }

        else {
          s.classList.add('is-hidden-left');
        }

        s.setAttribute(
          'aria-hidden',
          d === 0 ? 'false' : 'true'
        );

      });


      /* Update destination name */

      nameEl.classList.add('is-changing');

      setTimeout(function () {

        nameEl.textContent =
          slides[current].getAttribute('data-name');

        nameEl.classList.remove('is-changing');

      }, 250);


      /* Update timeline thumb */

      var pos = ((current + 3) % n) / (n - 1);

      thumb.style.left =
        (THUMB_MIN + (THUMB_MAX - THUMB_MIN) * pos) + 'px';

    }


    /* ---------- NAVIGATION ---------- */

    function go(k) {
      current = (k + n) % n;
      render();
    }

    function next() {
      go(current + 1);
    }

    function prev() {
      go(current - 1);
    }


    /* ---------- SIDE IMAGE CLICK ---------- */

    slides.forEach(function (s) {

      s.addEventListener('click', function () {

        if (s.classList.contains('is-next')) {
          next();
          restart();
        }

        else if (s.classList.contains('is-prev')) {
          prev();
          restart();
        }

      });

    });


    /* ---------- KEYBOARD ---------- */

    box.addEventListener('keydown', function (e) {

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        next();
        restart();
      }

      else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        prev();
        restart();
      }

    });


    /* ---------- POINTER SWIPE ---------- */

    var startX = null;
    var moved = false;

    box.addEventListener('pointerdown', function (e) {
      startX = e.clientX;
      moved = false;
    });

    box.addEventListener('pointermove', function (e) {

      if (startX === null) return;

      if (Math.abs(e.clientX - startX) > 10) {
        moved = true;
      }

    });

    box.addEventListener('pointerup', function (e) {

      if (startX === null) return;

      var dx = e.clientX - startX;

      startX = null;

      if (Math.abs(dx) > 50) {

        if (dx < 0) next();
        else prev();

        restart();

      }

    });

    box.addEventListener('pointercancel', function () {
      startX = null;
      moved = false;
    });


    /* ---------- AUTOPLAY ---------- */

    var reduce =
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function start() {

      stop();

      if (!reduce && !box.matches(':hover') &&
          !box.contains(document.activeElement)) {

        timer = setInterval(next, 3500);

      }

    }

    function stop() {
      clearInterval(timer);
      timer = null;
    }

    function restart() {
      stop();
      start();
    }

    box.addEventListener('mouseenter', stop);
    box.addEventListener('mouseleave', start);

    box.addEventListener('focusin', stop);
    box.addEventListener('focusout', start);


    /* ---------- TOUCHPAD ---------- */

    onSwipe(
      box,
      function () {
        next();
        restart();
      },
      function () {
        prev();
        restart();
      }
    );


    /* ---------- INITIALIZE ---------- */

    nameEl.textContent =
      slides[0].getAttribute('data-name');

    render();
    start();

  }


  /* ==================================================
     INITIALIZE BOTH SLIDERS
  ================================================== */

  function init() {
    initTestimonials();
    loadAreas();
  }

  if (document.readyState === 'loading') {

    document.addEventListener('DOMContentLoaded', init);

  } else {

    init();

  }

})();
