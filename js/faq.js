/* Owner: Person 3 */
/* FAQ accordion: one item open at a time */
document.querySelectorAll('.faq__q').forEach(btn => {
  btn.addEventListener('click', () => {
    const item = btn.parentElement;
    const willOpen = !item.classList.contains('open');
    document.querySelectorAll('.faq__item').forEach(i => {
      i.classList.remove('open');
      i.querySelector('.faq__q').setAttribute('aria-expanded', 'false');
    });
    if (willOpen) { item.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); }
  });
});
