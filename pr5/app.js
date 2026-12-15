// Практичні роботи 4, 4.1 і 5: DOM, події, BOM, localStorage, SPA-маршрутизація.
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

// ---------- 1. Перемикач теми (classList.toggle) ----------
const themeBtn = document.querySelector('#theme-toggle');

function applyTheme(isDark) {
  document.body.classList.toggle('theme-dark', isDark);
  themeBtn.setAttribute('aria-pressed', String(isDark));
  themeBtn.setAttribute('aria-label', isDark ? 'Увімкнути світлу тему' : 'Увімкнути темну тему');
}
applyTheme(storage.get('tb-theme', 'light') === 'dark');

themeBtn.addEventListener('click', () => {
  const isDark = !document.body.classList.contains('theme-dark');
  applyTheme(isDark);
  storage.set('tb-theme', isDark ? 'dark' : 'light');
});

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

function validateField(input) {
  const error = document.querySelector(`#${input.id}-error`);
  let message = '';
  if (input.value.trim() === '') message = 'Заповніть це поле.';
  else if (input.value.trim().length < input.minLength) message = `Мінімум ${input.minLength} символів.`;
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
  reviews: 'Відгуки',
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
  if (firstRender) return;
  transitions += 1;
  routeCount.textContent = transitions;
  window.scrollTo(0, 0);
  // фокус на заголовок розділу — екранний диктор озвучить нову «сторінку»
  const heading = document.querySelector(`[data-route="${route}"] [tabindex="-1"]`);
  if (heading) heading.focus({ preventScroll: true });
}

window.addEventListener('hashchange', onRouteChange);
onRouteChange();                                     // hashchange не спрацьовує при першому завантаженні
