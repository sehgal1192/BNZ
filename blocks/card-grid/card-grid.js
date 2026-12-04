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

    const title = item.querySelector('h2, h3');
    const authoredLink = item.querySelector('a[href]');

    if (authoredLink) {
      const overlay = document.createElement('a');
      overlay.className = 'card-grid-card-link';
      overlay.href = authoredLink.href;
      overlay.title = authoredLink.title || title?.textContent.trim() || '';
      overlay.setAttribute('aria-label', title?.textContent.trim() || authoredLink.textContent.trim());
      item.append(overlay);
      item.classList.add('card-grid-clickable');

      // The link is retained only as the card URL; do not render its label text.
      const linkContainer = authoredLink.closest('p, strong, em');
      if (linkContainer) linkContainer.remove();
      else authoredLink.remove();
    }

    item.querySelectorAll('a').forEach((link) => {
      if (!link.closest('strong') && !link.closest('em') && !link.classList.contains('card-grid-card-link')) {
        link.classList.add('card-grid-link');
      }
    });
    list.append(item);
  });

  block.replaceChildren(list);
}
