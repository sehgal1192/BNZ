import { createOptimizedPicture } from '../../scripts/aem.js';

export default function decorate(block) {
  if (block.dataset.merged === 'true') return;

  // Support separately authored adjacent Card Grid blocks.
  const wrapper = block.closest('.card-grid-wrapper');
  let siblingWrapper = wrapper?.nextElementSibling;

  while (siblingWrapper?.classList.contains('card-grid-wrapper')) {
    const siblingBlock = siblingWrapper.querySelector(':scope > .card-grid');
    if (!siblingBlock) break;

    siblingBlock.dataset.merged = 'true';
    while (siblingBlock.firstElementChild) block.append(siblingBlock.firstElementChild);
    siblingWrapper.remove();
    siblingWrapper = wrapper.nextElementSibling;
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
