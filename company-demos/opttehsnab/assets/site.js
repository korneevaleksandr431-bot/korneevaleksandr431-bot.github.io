const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const nav = $('#nav');
const menu = $('.menu');
const params = new URLSearchParams(location.search);
const items = new Map(JSON.parse($('#catalog-data').textContent).map(item => [item.id, item.title]));
const storeKey = 'demo-request:' + document.documentElement.dataset.site;
const basket = new Map();

function setMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
}
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
menu.addEventListener('keydown', event => { if (event.key === 'Escape') setMenu(false); });
nav.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    setMenu(false);
    menu.focus();
  }
});

const filters = $('#filters');
if (filters) {
  const tiles = all('[data-item]');
  const fields = filters.elements;
  if ([...fields.category.options].some(option => option.value === params.get('category'))) fields.category.value = params.get('category');
  const filter = () => {
    const query = fields.query.value.trim().toLocaleLowerCase('ru').replaceAll('ё', 'е');
    let count = 0;
    for (const tile of tiles) {
      const title = tile.dataset.title.toLocaleLowerCase('ru').replaceAll('ё', 'е');
      const matches = title.includes(query) && (!fields.category.value || tile.dataset.category === fields.category.value);
      tile.hidden = !matches;
      if (matches) count++;
    }
    $('#result-count').textContent = String(count);
    $('#empty-results').hidden = count !== 0;
  };
  filters.addEventListener('input', filter);
  filters.addEventListener('reset', () => requestAnimationFrame(filter));
  filters.addEventListener('submit', event => { event.preventDefault(); filter(); });
  filter();
}

let statusTimer;
function notify(message) {
  $('#status').textContent = message;
  clearTimeout(statusTimer);
  statusTimer = setTimeout(() => { $('#status').textContent = ''; }, 2500);
}
try {
  const saved = JSON.parse(localStorage.getItem(storeKey) || '{}');
  for (const [id, quantity] of Object.entries(saved)) {
    if (items.has(id) && Number.isInteger(quantity) && quantity > 0 && quantity <= 999) basket.set(id, quantity);
  }
} catch {}
const basketList = $('#basket-list');
const create = (tag, text) => {
  const element = document.createElement(tag);
  if (text) element.textContent = text;
  return element;
};
function syncBasket() {
  all('[data-count]').forEach(node => { node.textContent = String(basket.size); });
  all('[data-add]').forEach(button => {
    const included = basket.has(button.dataset.add);
    button.setAttribute('aria-pressed', String(included));
    button.textContent = included ? 'В списке ✓' : 'В список запроса';
  });
}
function persistBasket() {
  try { localStorage.setItem(storeKey, JSON.stringify(Object.fromEntries(basket))); }
  catch { notify('Список доступен до закрытия страницы.'); }
  syncBasket();
}
function renderBasket() {
  if (!basketList) return;
  $('#basket-empty').hidden = basket.size !== 0;
  basketList.replaceChildren(...[...basket].map(([id, quantity]) => {
    const row = create('li');
    const label = create('label', 'Кол-во');
    const input = create('input');
    input.type = 'number';
    input.min = '1';
    input.max = '999';
    input.value = String(quantity);
    input.setAttribute('aria-label', 'Количество: ' + items.get(id));
    input.addEventListener('change', () => {
      const value = Math.max(1, Math.min(999, Math.trunc(Number(input.value)) || 1));
      input.value = String(value);
      basket.set(id, value);
      persistBasket();
      $('#request-result').hidden = true;
    });
    label.append(input);
    const remove = create('button', 'Удалить');
    remove.type = 'button';
    remove.addEventListener('click', () => {
      basket.delete(id);
      persistBasket();
      renderBasket();
      $('#request-result').hidden = true;
      if (basketList.firstElementChild) basketList.querySelector('input').focus();
      else $('#basket-empty a').focus();
    });
    row.append(create('span', items.get(id)), label, remove);
    return row;
  }));
}
all('[data-add]').forEach(button => button.addEventListener('click', () => {
  const id = button.dataset.add;
  if (basket.has(id)) return notify('Позиция уже в списке запроса.');
  basket.set(id, 1);
  persistBasket();
  notify('Позиция добавлена в список.');
}));
syncBasket();
renderBasket();

const request = $('#request-form');
if (request) {
  const object = items.get(params.get('object'));
  const details = request.elements.details;
  if (object) details.value = 'Интересует объект: ' + object + '.\n';
  request.addEventListener('input', () => {
    $('#request-result').hidden = true;
    $('#form-error').hidden = true;
  });
  request.addEventListener('submit', event => {
    event.preventDefault();
    const name = request.elements.name.value.trim();
    const body = details.value.trim();
    if (!basket.size && !body) {
      $('#form-error').hidden = false;
      return;
    }
    const lines = [name ? 'Здравствуйте! Меня зовут ' + name + '.' : 'Здравствуйте!'];
    if (basketList && basket.size) {
      lines.push('', 'Прошу уточнить цену и наличие:', ...[...basket].map(([id, count]) => '— ' + items.get(id) + ' × ' + count));
    }
    if (body) lines.push('', body);
    $('#request-text').value = lines.join('\n');
    $('#form-error').hidden = true;
    $('#request-result').hidden = false;
    $('#request-text').focus();
  });
  $('#copy').addEventListener('click', async () => {
    const field = $('#request-text');
    try {
      await navigator.clipboard.writeText(field.value);
      notify('Текст скопирован.');
    } catch { field.select(); }
  });
}

const viewer = $('#viewer');
const photo = $('.dialog-stage img');
let active = [];
let index = 0;
let trigger = null;
let swipeX = null;
function showPhoto(offset) {
  index = (index + offset + active.length) % active.length;
  const button = active[index];
  photo.src = button.dataset.photo;
  photo.alt = button.querySelector('img').alt;
  viewer.querySelector('output').textContent = (index + 1) + ' / ' + active.length;
  all('[data-step]').forEach(control => { control.disabled = active.length < 2; });
}
all('[data-photo]').forEach(button => button.addEventListener('click', () => {
  trigger = button;
  active = [...button.closest('[data-album]').querySelectorAll('[data-photo]')];
  index = active.indexOf(button);
  showPhoto(0);
  viewer.showModal();
  $('[data-close]').focus();
}));
all('[data-step]').forEach(button => button.addEventListener('click', () => showPhoto(Number(button.dataset.step))));
viewer.addEventListener('keydown', event => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  showPhoto(event.key === 'ArrowLeft' ? -1 : 1);
});
$('[data-close]').addEventListener('click', () => viewer.close());
viewer.addEventListener('click', event => { if (event.target === viewer) viewer.close(); });
viewer.addEventListener('close', () => trigger?.focus());
photo.addEventListener('touchstart', event => { swipeX = event.changedTouches[0].clientX; }, { passive: true });
photo.addEventListener('touchend', event => {
  if (swipeX === null) return;
  const delta = event.changedTouches[0].clientX - swipeX;
  if (Math.abs(delta) > 40) showPhoto(delta > 0 ? -1 : 1);
  swipeX = null;
}, { passive: true });
