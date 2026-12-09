const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const menu = $('.menu-toggle');
const nav = $('#primary');

function setMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
}
menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});

const favoriteKey = 'bd-favourites';
let saved = new Set();
try {
  const values = JSON.parse(localStorage.getItem(favoriteKey) || '[]');
  if (Array.isArray(values)) saved = new Set(values.map(String));
} catch {}

function updateSaved() {
  all('[data-favorite]').forEach(button => {
    const active = saved.has(button.dataset.favorite);
    button.setAttribute('aria-pressed', String(active));
    button.setAttribute('aria-label', active ? document.body.dataset.unsave : document.body.dataset.save);
    button.firstElementChild.textContent = active ? '♥' : '♡';
  });
  const cards = all('#saved-list [data-property]');
  if (cards.length) {
    cards.forEach(card => card.classList.toggle('is-saved', saved.has(card.dataset.property)));
    $('#saved-empty').hidden = cards.some(card => card.classList.contains('is-saved'));
  }
}
all('[data-favorite]').forEach(button => button.addEventListener('click', () => {
  const id = button.dataset.favorite;
  if (!saved.delete(id)) saved.add(id);
  try { localStorage.setItem(favoriteKey, JSON.stringify([...saved])); } catch {}
  updateSaved();
}));
updateSaved();

const filters = $('#filters');
if (filters) {
  const cards = all('[data-property]');
  const container = cards[0].parentElement;
  function refresh() {
    const { city, type, budget, sort } = Object.fromEntries(new FormData(filters));
    const visible = cards.filter(card =>
      (!city || card.dataset.city === city) &&
      (!type || card.dataset.type === type) &&
      (!budget || Number(card.dataset.price) <= Number(budget))
    );
    const sorted = [...cards];
    if (sort === 'asc') sorted.sort((a, b) => Number(a.dataset.price) - Number(b.dataset.price));
    if (sort === 'desc') sorted.sort((a, b) => Number(b.dataset.price) - Number(a.dataset.price));
    if (sort === 'area') sorted.sort((a, b) => Number(b.dataset.area) - Number(a.dataset.area));
    const ids = new Set(visible);
    sorted.forEach(card => { card.hidden = !ids.has(card); container.append(card); });
    $('#result-count').textContent = String(visible.length);
    $('#no-results').hidden = visible.length > 0;
  }
  const params = new URLSearchParams(location.search);
  for (const name of ['city', 'type', 'budget']) {
    const field = filters.elements.namedItem(name);
    const value = params.get(name);
    if (value === null || value === '') continue;
    if (field instanceof HTMLSelectElement && [...field.options].some(option => option.value === value)) field.value = value;
    if (field instanceof HTMLInputElement && /^\d+$/.test(value)) field.value = value;
  }
  refresh();
  filters.addEventListener('input', refresh);
  filters.addEventListener('reset', () => requestAnimationFrame(refresh));
}

const viewer = $('#viewer');
const viewerImage = $('#viewer-image');
let activeAlbum = [];
let index = 0;
let trigger = null;
let swipeStart = null;

function step(offset) {
  index = (index + offset + activeAlbum.length) % activeAlbum.length;
  viewerImage.src = activeAlbum[index].dataset.photo;
  viewerImage.alt = activeAlbum[index].querySelector('img').alt;
  $('#photo-count').textContent = `${index + 1} / ${activeAlbum.length}`;
}
all('[data-photo]').forEach(button => button.addEventListener('click', () => {
  activeAlbum = [...button.closest('[data-album]').querySelectorAll('[data-photo]')];
  index = activeAlbum.indexOf(button);
  trigger = button;
  step(0);
  viewer.showModal();
  $('[data-close]').focus();
}));
$('[data-close]').addEventListener('click', () => viewer.close());
all('[data-step]').forEach(button => button.addEventListener('click', () => step(Number(button.dataset.step))));
viewer.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    step(event.key === 'ArrowLeft' ? -1 : 1);
  }
});
viewer.addEventListener('click', event => { if (event.target === viewer) viewer.close(); });
viewer.addEventListener('close', () => trigger?.focus());
viewerImage.addEventListener('touchstart', event => { swipeStart = event.changedTouches[0].clientX; }, { passive: true });
viewerImage.addEventListener('touchend', event => {
  if (swipeStart === null) return;
  const delta = event.changedTouches[0].clientX - swipeStart;
  if (Math.abs(delta) > 40) step(delta < 0 ? 1 : -1);
  swipeStart = null;
}, { passive: true });

const enquiry = $('#enquiry');
if (enquiry) {
  const locales = {
    ru: ['Здравствуйте! Меня зовут ', 'Интересует объект ', 'Скопировано.'],
    en: ['Hello! My name is ', 'I’m interested in property ', 'Copied.'],
    'sr-Latn-ME': ['Zdravo! Zovem se ', 'Zanima me nekretnina ', 'Kopirano.'],
  };
  const [greeting, introduction, copied] = locales[document.documentElement.lang];
  const property = new URLSearchParams(location.search).get('property');
  const posts = enquiry.dataset.posts;
  if (property && /^1\.\d{3}$/.test(property)) {
    enquiry.elements.details.value = introduction + property + '.';
    const post = JSON.parse(posts || '{}')[property];
    if (post) {
      $('#listing-source').href = 'https://t.me/enjoyprotertymontenegro/' + post;
      $('#listing-context').hidden = false;
    }
  }
  enquiry.addEventListener('submit', event => {
    event.preventDefault();
    $('#enquiry-text').value = greeting + enquiry.elements.name.value.trim() + '.\n\n' + enquiry.elements.details.value.trim();
    $('#enquiry-output').hidden = false;
    $('#copy-status').textContent = '';
    $('#enquiry-text').focus();
  });
  $('#copy-enquiry').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText($('#enquiry-text').value);
      $('#copy-status').textContent = copied;
    } catch { $('#enquiry-text').select(); }
  });
}
