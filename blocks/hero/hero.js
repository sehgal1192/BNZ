import { createOptimizedPicture } from '../../scripts/aem.js';

function movePictureToBackground(block) {
  const picture = block.querySelector('picture');
  if (!picture) return;

  const imageWrapper = picture.closest('div');
  picture.replaceWith(createOptimizedPicture(
    picture.querySelector('img')?.src || picture.src,
    picture.querySelector('img')?.alt || '',
    false,
    [{ media: '(min-width: 900px)', width: '1800' }, { width: '900' }],
  ));
  if (imageWrapper?.children.length === 0) imageWrapper.remove();
}

export default function decorate(block) {
  block.classList.add('hero-block');
  movePictureToBackground(block);

  const picture = block.querySelector('picture');
  if (picture) {
    block.classList.add('has-image');
    picture.closest('div')?.classList.add('hero-media');
  }

  block.querySelectorAll(':scope > div > div').forEach((column) => {
    if (!column.classList.contains('hero-media')
      && column.querySelector('h1, h2, h3, h4, a')) {
      column.classList.add('hero-content');
    }
  });

  const heading = block.querySelector('h1, h2');
  if (heading) heading.classList.add('hero-title');

  block.querySelectorAll('a').forEach((link) => {
    link.classList.add('button');
    if (!link.classList.contains('primary') && !link.classList.contains('secondary')) {
      link.classList.add(link === block.querySelector('p a:last-of-type') ? 'primary' : 'secondary');
    }
  });
}
