(function () {
  const items = document.querySelectorAll('#faq .faq__item');
  items.forEach(function (item) {
    const btn = item.querySelector('.faq__q');
    btn.addEventListener('click', function () {
      const willOpen = !item.classList.contains('open');
      items.forEach(function (other) {
        other.classList.remove('open');
        other.querySelector('.faq__q').setAttribute('aria-expanded', 'false');
      });
      if (willOpen) {
        item.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });
})();
