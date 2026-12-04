export default function decorate(block) {
  [...block.children].forEach((row) => {
    [...row.children].forEach((column, index) => {
      column.classList.add(index === 0 ? 'promo-media' : 'promo-content');
      if (column.querySelector('picture') && !column.parentElement.classList.contains('promo-reverse')) {
        column.classList.add('has-picture');
      }
    });
  });

  block.querySelectorAll('a').forEach((link) => {
    if (!link.classList.contains('button')) link.classList.add('promo-link');
  });
}
