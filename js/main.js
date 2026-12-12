// Liste espandibili ("carica più progetti")
document.querySelectorAll('[data-collapsible]').forEach((list) => {
  const visible = parseInt(list.dataset.visible, 10) || 4;
  const items = [...list.children];
  const btn = list.parentElement.querySelector('[data-toggle-more]');
  if (items.length <= visible) { btn?.remove(); return; }
  items.slice(visible).forEach((el) => el.classList.add('is-hidden'));
  btn?.addEventListener('click', () => {
    items.forEach((el) => el.classList.remove('is-hidden'));
    list.closest('section')?.classList.add('is-expanded');
    btn.remove();
  });
});
