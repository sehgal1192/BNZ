export default function decorate(block) {
  const list = document.createElement('ul');
  [...block.children].forEach((row) => {
    const item = document.createElement('li');
    while (row.firstElementChild) item.append(row.firstElementChild);
    const link = item.querySelector('a');
    if (link) {
      item.classList.add('quick-link-item');
      link.classList.add('quick-link');
    }
    list.append(item);
  });
  block.replaceChildren(list);
}
