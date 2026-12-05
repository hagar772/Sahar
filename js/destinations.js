/* Owner: P7 -- destinations search + filter */
(function () {
  let cards = document.querySelectorAll('.dest-card');
  let search = document.getElementById('dest-search');
  let chips = document.querySelectorAll('.dest__chip');
  let empty = document.getElementById('dest-empty');
  if (!search || !cards.length) return;
  let activeFilter = 'all';

  function apply() {
    let q = search.value.trim().toLowerCase();
    let visible = 0;
    cards.forEach(function (card) {
      let show = (activeFilter === 'all' || card.dataset.type === activeFilter) &&
          card.dataset.name.toLowerCase().indexOf(q) !== -1;
      card.hidden = !show;
      if (show) visible++;
    });
    empty.hidden = visible !== 0;
  }

  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      chips.forEach(function (c) { c.classList.remove('is-active'); });
      chip.classList.add('is-active');
      activeFilter = chip.dataset.filter;
      apply();
    });
  });
  search.addEventListener('input', apply);
})();