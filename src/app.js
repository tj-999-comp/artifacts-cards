const gallery = document.querySelector("#gallery");
const count = document.querySelector("#result-count");
const searchInput = document.querySelector("#search-input");
const tagFilter = document.querySelector("#tag-filter");
const emptyState = document.querySelector("#empty-state");
const loadError = document.querySelector("#load-error");
const template = document.querySelector("#card-template");
const dialog = document.querySelector("#diagram-dialog");
const dialogTitle = document.querySelector("#dialog-title");
const frame = document.querySelector("#diagram-frame");
const closeButton = document.querySelector("#close-dialog");

let diagrams = [];
let previouslyFocused = null;

function formatDate(date) {
  return new Intl.DateTimeFormat("ja-JP", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}

function createCard(diagram) {
  const card = template.content.firstElementChild.cloneNode(true);
  card.setAttribute("aria-label", `${diagram.title}を開く`);
  card.querySelector(".card__title").textContent = diagram.title;
  card.querySelector(".card__description").textContent = diagram.description;

  const time = card.querySelector(".card__date");
  time.dateTime = diagram.date;
  time.textContent = formatDate(diagram.date);

  const tags = card.querySelector(".card__tags");
  for (const name of diagram.tags) {
    const tag = document.createElement("span");
    tag.className = "tag";
    tag.textContent = name;
    tags.append(tag);
  }

  card.addEventListener("click", () => openDiagram(diagram, card));
  return card;
}

function render() {
  const keyword = searchInput.value.trim().toLocaleLowerCase("ja");
  const selectedTag = tagFilter.value;
  const matches = diagrams.filter((diagram) => {
    const searchable = [diagram.title, diagram.description, ...diagram.tags]
      .join(" ")
      .toLocaleLowerCase("ja");
    return (
      (!keyword || searchable.includes(keyword)) &&
      (!selectedTag || diagram.tags.includes(selectedTag))
    );
  });

  gallery.replaceChildren(...matches.map(createCard));
  count.textContent = `${matches.length} 件`;
  emptyState.hidden = matches.length !== 0;
}

function openDiagram(diagram, trigger) {
  previouslyFocused = trigger;
  dialogTitle.textContent = diagram.title;
  frame.title = `${diagram.title}の図解`;
  frame.src = diagram.path;
  dialog.showModal();
  document.body.classList.add("dialog-open");
}

function closeDiagram() {
  dialog.close();
}

function cleanUpDialog() {
  frame.src = "about:blank";
  document.body.classList.remove("dialog-open");
  previouslyFocused?.focus();
}

async function load() {
  try {
    const response = await fetch("diagrams.json");
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    diagrams = await response.json();
    diagrams.sort((a, b) => b.date.localeCompare(a.date));

    const tags = [...new Set(diagrams.flatMap((diagram) => diagram.tags))].sort((a, b) =>
      a.localeCompare(b, "ja"),
    );
    for (const tag of tags) {
      const option = document.createElement("option");
      option.value = tag;
      option.textContent = tag;
      tagFilter.append(option);
    }
    render();
  } catch (error) {
    console.error("Failed to load diagram metadata", error);
    loadError.hidden = false;
  }
}

searchInput.addEventListener("input", render);
tagFilter.addEventListener("change", render);
closeButton.addEventListener("click", closeDiagram);
dialog.addEventListener("close", cleanUpDialog);
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) {
    closeDiagram();
  }
});

load();
