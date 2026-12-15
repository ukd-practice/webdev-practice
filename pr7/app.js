// Практичні роботи 4 – 7: DOM, події, BOM, localStorage, SPA-маршрутизація, стани екрана.
// ПР 7: чисті функції (validateInput, isValidRoute, parseRoute, isValidState, filterTemplates,
// formatDuration) оголошені через function — їх перевіряє tests.js через console.assert().
// Підключено в <head> з defer — скрипт виконується після повної побудови DOM.

// ---------- ПР 4.1: «пам'ять інтерфейсу» (localStorage) ----------
const storage = {
  get(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch {
      return fallback;              // приватний режим або зіпсовані дані
    }
  },
  set(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* сховище недоступне — просто не зберігаємо */
    }
  },
};

// ---------- 1. Перемикач теми ----------
// ПР 6: тема — це атрибут data-theme на <html>; у tokens.css він перевизначає лише семантичні токени.
const themeBtn = document.querySelector('#theme-toggle');
const themeButtons = document.querySelectorAll('#theme-toggle, .js-theme-toggle');

function applyTheme(isDark) {
  document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
  themeButtons.forEach((btn) => btn.setAttribute('aria-pressed', String(isDark)));
  themeBtn.setAttribute('aria-label', isDark ? 'Увімкнути світлу тему' : 'Увімкнути темну тему');
}
applyTheme(storage.get('tb-theme', 'light') === 'dark');

themeButtons.forEach((btn) => btn.addEventListener('click', () => {
  const isDark = document.documentElement.dataset.theme !== 'dark';
  applyTheme(isDark);
  storage.set('tb-theme', isDark ? 'dark' : 'light');
}));

// ---------- 2. Модальне вікно «Поділитися» ----------
const modal = document.querySelector('#share-modal');
const shareOpen = document.querySelector('#share-open');
const shareClose = document.querySelector('#share-close');
const shareCopy = document.querySelector('#share-copy');
const shareUrl = document.querySelector('#share-url');

function openModal() {
  shareUrl.value = window.location.href;          // BOM: location
  modal.classList.add('is-open');
  shareCopy.focus();
}
function closeModal() {
  modal.classList.remove('is-open');
  shareOpen.focus();
}

shareOpen.addEventListener('click', openModal);
shareClose.addEventListener('click', closeModal);
modal.addEventListener('click', (event) => {
  if (event.target === modal) closeModal();       // клік по затемненню
});
shareCopy.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(shareUrl.value);   // BOM: navigator
    shareCopy.textContent = 'Скопійовано!';
  } catch {
    shareUrl.select();
    window.alert('Не вдалося скопіювати автоматично. Натисніть Ctrl+C.');   // BOM: діалогове вікно
  }
  setTimeout(() => { shareCopy.textContent = 'Копіювати'; }, 1500);
});

// ---------- 3. Клавіатура: Escape закриває модалку, пробіл — пауза відео ----------
const video = document.querySelector('.video video');

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && modal.classList.contains('is-open')) {
    closeModal();
    return;
  }
  const typing = ['INPUT', 'TEXTAREA', 'BUTTON'].includes(document.activeElement.tagName);
  // ПР 5: відео керується пробілом лише тоді, коли розділ «Огляд» видимий
  if (event.code === 'Space' && !typing && !modal.classList.contains('is-open') && currentRoute === 'overview') {
    event.preventDefault();                        // щоб сторінка не прокручувалась
    if (video.paused) video.play(); else video.pause();
  }
});

// ---------- 4. Лічильник вподобань ----------
const likeBtn = document.querySelector('#like-btn');
const likeCount = document.querySelector('#like-count');

const likes = storage.get('tb-likes', { count: 12, liked: false });

function renderLikes() {
  likeCount.textContent = likes.count;
  likeBtn.classList.toggle('is-liked', likes.liked);
  likeBtn.setAttribute('aria-pressed', String(likes.liked));
}
renderLikes();

likeBtn.addEventListener('click', () => {
  likes.liked = !likes.liked;
  likes.count += likes.liked ? 1 : -1;
  renderLikes();
  storage.set('tb-likes', likes);
});

// ---------- 5. Форма відгуків з валідацією ----------
const form = document.querySelector('#review-form');
const nameInput = document.querySelector('#review-name');
const textInput = document.querySelector('#review-text');
const textCounter = document.querySelector('#review-text-counter');
const list = document.querySelector('#reviews-list');
const reviewsCount = document.querySelector('#reviews-count');

// ПР 7: чиста функція валідації — приймає значення й обмеження, повертає текст помилки
// або порожній рядок, якщо все гаразд. DOM усередині не читає, тому її легко тестувати.
function validateInput(value, minLength = 1, maxLength = Infinity) {
  if (typeof value !== 'string') return 'Некоректний тип даних.';
  const text = value.trim();
  if (text === '') return 'Заповніть це поле.';
  if (text.length < minLength) return `Мінімум ${minLength} символів.`;
  if (text.length > maxLength) return `Максимум ${maxLength} символів.`;
  return '';
}

function validateField(input) {
  const error = document.querySelector(`#${input.id}-error`);
  const max = input.maxLength > 0 ? input.maxLength : Infinity;
  const message = validateInput(input.value, input.minLength > 0 ? input.minLength : 1, max);
  error.textContent = message;
  input.classList.toggle('is-invalid', message !== '');
  return message === '';
}

// подія input: лічильник символів і повторна перевірка «на льоту»
textInput.addEventListener('input', () => {
  textCounter.textContent = textInput.value.length;
  if (textInput.classList.contains('is-invalid')) validateField(textInput);
});
// подія blur: перевірка, коли користувач залишає поле
[nameInput, textInput].forEach((input) => {
  input.addEventListener('blur', () => validateField(input));
});

const DEFAULT_REVIEWS = [
  { id: 1, name: 'Олена, ІПЗ', text: 'Нарешті вся команда бачить, хто що робить. Здали курсову на тиждень раніше.' },
  { id: 2, name: 'Максим, тімлід', text: 'Зручно, що нагадування приходять за добу до дедлайну.' },
];
let reviews = storage.get('tb-reviews', DEFAULT_REVIEWS);

function createReviewNode(review) {
  const item = document.createElement('li');
  item.classList.add('review');
  item.dataset.id = review.id;
  const text = document.createElement('p');
  text.classList.add('review__text');
  text.textContent = review.text;                  // textContent — захист від HTML-ін'єкцій
  const author = document.createElement('p');
  author.classList.add('review__author');
  author.textContent = review.name;
  const del = document.createElement('button');
  del.type = 'button';
  del.classList.add('review__delete');
  del.setAttribute('aria-label', `Видалити відгук: ${review.name}`);
  del.textContent = '×';
  item.append(text, author, del);
  return item;
}

function updateCount() {
  reviewsCount.textContent = reviews.length;
}

reviews.forEach((review) => list.append(createReviewNode(review)));
updateCount();

form.addEventListener('submit', (event) => {
  event.preventDefault();                          // без перезавантаження сторінки
  const ok = [nameInput, textInput].map(validateField).every(Boolean);
  if (!ok) {
    form.querySelector('.is-invalid').focus();
    return;
  }
  const review = { id: Date.now(), name: nameInput.value.trim(), text: textInput.value.trim() };
  reviews.unshift(review);
  storage.set('tb-reviews', reviews);
  const node = createReviewNode(review);
  node.classList.add('review--new');
  list.prepend(node);
  updateCount();
  filterReviews();
  form.reset();
  textCounter.textContent = '0';
});

// ---------- ПР 4.1: делегування подій + анімація видалення ----------
// Один слухач на весь список замість обробника на кожній кнопці.
list.addEventListener('click', (event) => {
  const button = event.target.closest('.review__delete');
  if (!button) return;
  const item = button.closest('.review');
  reviews = reviews.filter((r) => String(r.id) !== item.dataset.id);
  storage.set('tb-reviews', reviews);
  updateCount();
  item.classList.add('is-removing');               // запускає CSS-перехід
  // якщо анімації вимкнені (prefers-reduced-motion), transitionend не настане
  if (window.getComputedStyle(item).transitionDuration === '0s') {
    item.remove();
    return;
  }
  item.addEventListener('transitionend', (e) => {
    if (e.target === item) item.remove();          // ігноруємо переходи дочірніх кнопок
  });
});

// ---------- ПР 4.1: жива фільтрація ----------
const search = document.querySelector('#reviews-search');
const empty = document.querySelector('#reviews-empty');

function filterReviews() {
  const query = search.value.trim().toLowerCase();
  let visible = 0;
  list.querySelectorAll('.review:not(.is-removing)').forEach((item) => {
    const match = item.textContent.toLowerCase().includes(query);
    item.classList.toggle('is-hidden', !match);
    if (match) visible += 1;
  });
  empty.classList.toggle('is-visible', visible === 0);
}
search.addEventListener('input', filterReviews);
filterReviews();

// ---------- 6. BOM: прокрутка вікна ----------
const toTop = document.querySelector('#to-top');
const header = document.querySelector('.header');

window.addEventListener('scroll', () => {
  toTop.classList.toggle('is-visible', window.scrollY > 400);
  header.classList.toggle('is-scrolled', window.scrollY > 10);
});
toTop.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// ---------- ПР 5: State Monitor — таймер сесії (window.setInterval) ----------
// Таймер запускається один раз при завантаженні документа. У SPA документ не перезавантажується,
// тому відлік не скидається під час переходів між розділами.
const sessionTime = document.querySelector('#session-time');
const routeCount = document.querySelector('#route-count');
const sessionStart = Date.now();
let transitions = 0;

function formatDuration(totalSeconds) {
  const seconds = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  const mm = String(Math.floor(seconds / 60)).padStart(2, '0');
  const ss = String(seconds % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}
function tick() {
  sessionTime.textContent = formatDuration((Date.now() - sessionStart) / 1000);
}
tick();
window.setInterval(tick, 1000);

// ---------- ПР 5: клієнтська маршрутизація (підхід А — hashchange) ----------
const ROUTES = {
  overview: 'Огляд',
  pricing: 'Тарифи',
  templates: 'Шаблони',
  reviews: 'Відгуки',
  uikit: 'UI-Kit',
};
const DEFAULT_ROUTE = 'overview';
const routeSections = document.querySelectorAll('[data-route]');
const navLinks = document.querySelectorAll('#main-nav a');
let currentRoute = null;

function isValidRoute(route) {
  return typeof route === 'string' && Object.hasOwn(ROUTES, route);
}
// '#pricing' → 'pricing'; порожній або невідомий хеш → маршрут за замовчуванням
function parseRoute(hash) {
  const route = String(hash ?? '').replace(/^#\/?/, '');
  return isValidRoute(route) ? route : DEFAULT_ROUTE;
}

function showRoute(route) {
  routeSections.forEach((section) => {
    section.classList.toggle('is-hidden', section.dataset.route !== route);
  });
  navLinks.forEach((link) => {
    const active = link.hash === `#${route}`;
    link.classList.toggle('is-active', active);
    if (active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  document.title = `${ROUTES[route]} — TeamBoard`;
  if (route !== 'overview' && !video.paused) video.pause();   // відео не грає «за кадром»
}

function onRouteChange() {
  const route = parseRoute(window.location.hash);
  if (route === currentRoute) return;               // повторний клік по активному пункту
  const firstRender = currentRoute === null;
  currentRoute = route;
  showRoute(route);
  if (route === 'templates' && !templatesRequested) {   // «запит» даних при першому відкритті розділу
    templatesRequested = true;
    loadTemplates();
  }
  if (firstRender) return;
  transitions += 1;
  routeCount.textContent = transitions;
  window.scrollTo(0, 0);
  // фокус на заголовок розділу — екранний диктор озвучить нову «сторінку»
  const heading = document.querySelector(`[data-route="${route}"] [tabindex="-1"]`);
  if (heading) heading.focus({ preventScroll: true });
}

// ---------- ПР 6: стани екрана (loading / content / empty / error) ----------
const SCREEN_STATES = ['loading', 'content', 'empty', 'error'];
const LOAD_DELAY = 1600;                              // мс, імітація мережевої затримки (1.5–2 с)
const DEFAULT_TEMPLATES = [
  { id: 'coursework', title: 'Курсова робота', desc: 'Етапи від теми до захисту: огляд джерел, практична частина, оформлення.', tag: 'Навчання', columns: 4 },
  { id: 'lab', title: 'Лабораторні з програмування', desc: 'Окрема картка на кожну лабораторну з дедлайном і чеклістом звіту.', tag: 'Навчання', columns: 3 },
  { id: 'hackathon', title: 'Хакатон за 48 годин', desc: 'Ідея, прототип, пітч — з таймлайном для команди з 4–5 людей.', tag: 'Команда', columns: 5 },
  { id: 'diploma', title: 'Дипломний проєкт', desc: 'Довгий план на семестр з контрольними точками керівника.', tag: 'Навчання', columns: 6 },
  { id: 'startup', title: 'Студентський стартап', desc: 'Дослідження користувачів, MVP і перші метрики.', tag: 'Команда', columns: 4 },
];

const tplScreen = document.querySelector('#tpl-screen');
const stateViews = tplScreen.querySelectorAll('[data-state]');
const stateChips = document.querySelectorAll('[data-set-state]');
const tplList = document.querySelector('#tpl-list');
const tplSearch = document.querySelector('#tpl-search');
const tplEmptyText = document.querySelector('#tpl-empty-text');
const tplCardTemplate = document.querySelector('#tpl-card');

let templates = DEFAULT_TEMPLATES.map((item) => ({ ...item }));
let templatesRequested = false;
let loadTimer = null;
let currentState = null;

function isValidState(state) {
  return typeof state === 'string' && SCREEN_STATES.includes(state);
}

// чиста функція: не читає DOM, повертає новий масив
function filterTemplates(items, query) {
  const q = String(query ?? '').trim().toLowerCase();
  if (q === '') return items.slice();
  return items.filter((item) => `${item.title} ${item.desc} ${item.tag}`.toLowerCase().includes(q));
}

// Показує один стан і ховає інші (лише через classList). Будь-який новий стан
// скасовує незавершене «завантаження», щоб старий таймер не перемкнув екран.
function renderState(stateName) {
  if (!isValidState(stateName)) return false;
  window.clearTimeout(loadTimer);
  loadTimer = null;
  stateViews.forEach((view) => view.classList.toggle('is-hidden', view.dataset.state !== stateName));
  stateChips.forEach((chip) => chip.setAttribute('aria-pressed', String(chip.dataset.setState === stateName)));
  tplScreen.setAttribute('aria-busy', String(stateName === 'loading'));
  currentState = stateName;
  return true;
}

// 1 колонка, 2–4 колонки, 5–20 колонок
function pluralColumns(n) {
  const mod10 = n % 10, mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return 'колонка';
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'колонки';
  return 'колонок';
}

function createTemplateNode(item) {
  const node = tplCardTemplate.content.firstElementChild.cloneNode(true);
  node.dataset.id = item.id;
  node.querySelector('.tpl-card__title').textContent = item.title;
  node.querySelector('.tpl-card__desc').textContent = item.desc;
  node.querySelector('.tag').textContent = item.tag;
  node.querySelector('.tpl-card__cols').textContent = `${item.columns} ${pluralColumns(item.columns)}`;
  node.querySelector('.tpl-card__delete').setAttribute('aria-label', `Видалити шаблон: ${item.title}`);
  return node;
}

// перебудовує список за фільтром і сам обирає стан: content або empty
function renderTemplates() {
  const visible = filterTemplates(templates, tplSearch.value);
  tplList.replaceChildren(...visible.map(createTemplateNode));
  if (visible.length > 0) {
    renderState('content');
    return;
  }
  const query = tplSearch.value.trim();
  tplEmptyText.textContent = query
    ? `За запитом «${query}» шаблонів немає. Спробуйте інше слово.`
    : 'Ви видалили всі шаблони. Відновіть стандартний набір.';
  renderState('empty');
}

function loadTemplates() {
  renderState('loading');
  loadTimer = window.setTimeout(() => {
    loadTimer = null;
    renderTemplates();
  }, LOAD_DELAY);
}

function resetTemplates() {
  templates = DEFAULT_TEMPLATES.map((item) => ({ ...item }));
  tplSearch.value = '';
  renderTemplates();
}

// панель тестування станів
stateChips.forEach((chip) => chip.addEventListener('click', () => {
  const state = chip.dataset.setState;
  templatesRequested = true;
  if (state === 'content') {
    if (filterTemplates(templates, tplSearch.value).length === 0) resetTemplates();
    else renderTemplates();
  } else {
    renderState(state);
  }
}));
document.querySelector('#tpl-refresh').addEventListener('click', loadTemplates);
document.querySelector('#tpl-retry').addEventListener('click', loadTemplates);
document.querySelector('#tpl-reset').addEventListener('click', resetTemplates);
tplSearch.addEventListener('input', () => {
  if (currentState === 'content' || currentState === 'empty') renderTemplates();
});
// делегування: одна обробка кліку для всіх кнопок видалення
tplList.addEventListener('click', (event) => {
  const button = event.target.closest('.tpl-card__delete');
  if (!button) return;
  const { id } = button.closest('.tpl-card').dataset;
  templates = templates.filter((item) => item.id !== id);
  renderTemplates();
  const next = tplList.querySelector('.tpl-card__delete');
  if (next) next.focus();                            // фокус не «губиться» після видалення
  else document.querySelector('#tpl-reset').focus();
});

window.addEventListener('hashchange', onRouteChange);
onRouteChange();                                     // hashchange не спрацьовує при першому завантаженні
