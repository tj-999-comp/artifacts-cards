const grid = document.querySelector('#card-grid');
const searchInput = document.querySelector('#search-input');
const tagFilter = document.querySelector('#tag-filter');
const resultCount = document.querySelector('#result-count');
const emptyState = document.querySelector('#empty-state');
const dialog = document.querySelector('#diagram-dialog');
const dialogTitle = document.querySelector('#dialog-title');
const frame = document.querySelector('#diagram-frame');

let diagrams = [];

function render() {
  const query = searchInput.value.trim().toLocaleLowerCase('ja');
  const selectedTag = tagFilter.value;
  const visible = diagrams.filter((diagram) => {
    const searchable = [diagram.title, diagram.description, ...diagram.tags].join(' ').toLocaleLowerCase('ja');
    return searchable.includes(query) && (!selectedTag || diagram.tags.includes(selectedTag));
  });

  resultCount.textContent = `${visible.length}件`;
  emptyState.hidden = visible.length !== 0;
  grid.replaceChildren(...visible.map((diagram, index) => {
    const card = document.createElement('button');
    card.className = 'diagram-card';
    card.type = 'button';
    card.setAttribute('aria-label', `${diagram.title}を開く`);

    const top = document.createElement('span');
    top.className = 'card-top';
    const ordinal = document.createElement('span');
    ordinal.className = 'card-index';
    ordinal.textContent = `DIAGRAM ${String(index + 1).padStart(2, '0')}`;
    const arrow = document.createElement('span');
    arrow.className = 'card-arrow';
    arrow.setAttribute('aria-hidden', 'true');
    arrow.textContent = '↗';
    top.append(ordinal, arrow);

    const title = document.createElement('span');
    title.className = 'card-title';
    title.textContent = diagram.title;
    const description = document.createElement('span');
    description.className = 'card-description';
    description.textContent = diagram.description;
    const meta = document.createElement('span');
    meta.className = 'card-meta';
    const date = document.createElement('span');
    date.className = 'date';
    date.textContent = diagram.createdAt.replaceAll('-', '.');
    const tags = document.createElement('span');
    tags.className = 'tags';
    for (const label of diagram.tags) {
      const tag = document.createElement('span');
      tag.className = 'tag';
      tag.textContent = label;
      tags.append(tag);
    }
    meta.append(date, tags);
    card.append(top, title, description, meta);
    card.addEventListener('click', () => openDiagram(diagram));
    return card;
  }));
}

function openDiagram(diagram) {
  dialogTitle.textContent = diagram.title;
  frame.src = diagram.url;
  dialog.showModal();
}

function closeDialog() {
  if (dialog.open) dialog.close();
}

searchInput.addEventListener('input', render);
tagFilter.addEventListener('change', render);
document.querySelector('#close-dialog').addEventListener('click', closeDialog);
dialog.addEventListener('click', (event) => {
  if (event.target === dialog) closeDialog();
});
dialog.addEventListener('close', () => {
  frame.removeAttribute('src');
});

fetch('/gallery-data.json')
  .then((response) => {
    if (!response.ok) throw new Error(`Gallery data request failed: ${response.status}`);
    return response.json();
  })
  .then((items) => {
    diagrams = items;
    const tags = [...new Set(diagrams.flatMap((diagram) => diagram.tags))].sort((a, b) => a.localeCompare(b, 'ja'));
    for (const tag of tags) {
      const option = document.createElement('option');
      option.value = tag;
      option.textContent = tag;
      tagFilter.append(option);
    }
    render();
  })
  .catch((error) => {
    console.error(error);
    resultCount.textContent = '読込エラー';
    emptyState.hidden = false;
    emptyState.textContent = '図解一覧を読み込めませんでした。ページを再読み込みしてください。';
  });
