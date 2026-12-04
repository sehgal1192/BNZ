import { createOptimizedPicture } from '../../scripts/aem.js';

export default function decorate(block) {
  if (block.dataset.merged === 'true') return;

  // Support two separate authored Card Grid blocks by merging adjacent cards.
  let sibling = block.nextElementSibling;
  while (sibling?.classList.contains('card-grid')) {
    sibling.dataset.merged = 'true';
    while (sibling.firstElementChild) block.append(sibling.firstElementChild);
    sibling.remove();
    sibling = block.nextElementSibling;
  }

  const list = document.createElement('ul');

  [...block.children].forEach((row) => {
    const item = document.createElement('li');
    while (row.firstElementChild) item.append(row.firstElementChild);

    [...item.children].forEach((column) => {
      const picture = column.querySelector('picture');
      if (picture) {
        column.classList.add('card-grid-image');
        const img = picture.querySelector('img');
        if (img) picture.replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]));
      } else {
        column.classList.add('card-grid-content');
      }
    });

    item.querySelectorAll('a').forEach((link) => {
      if (!link.closest('strong') && !link.closest('em')) link.classList.add('card-grid-link');
    });
    list.append(item);
  });

  block.replaceChildren(list);
}
