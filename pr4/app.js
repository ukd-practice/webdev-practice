// Практична робота 4: DOM, події, BOM. Підключено в <head> з defer —
// скрипт виконується після повної побудови DOM, тому елементи вже існують.

// ---------- 1. Перемикач теми (classList.toggle) ----------
const themeBtn = document.querySelector('#theme-toggle');

themeBtn.addEventListener('click', () => {
  const isDark = document.body.classList.toggle('theme-dark');
  themeBtn.setAttribute('aria-pressed', String(isDark));
  themeBtn.setAttribute('aria-label', isDark ? 'Увімкнути світлу тему' : 'Увімкнути темну тему');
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
  if (event.code === 'Space' && !typing && !modal.classList.contains('is-open')) {
    event.preventDefault();                        // щоб сторінка не прокручувалась
    if (video.paused) video.play(); else video.pause();
  }
});

// ---------- 4. Лічильник вподобань ----------
const likeBtn = document.querySelector('#like-btn');
const likeCount = document.querySelector('#like-count');

likeBtn.addEventListener('click', () => {
  const liked = likeBtn.classList.toggle('is-liked');
  const count = Number(likeCount.textContent) + (liked ? 1 : -1);
  likeCount.textContent = count;
  likeBtn.setAttribute('aria-pressed', String(liked));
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

form.addEventListener('submit', (event) => {
  event.preventDefault();                          // без перезавантаження сторінки
  const ok = [nameInput, textInput].map(validateField).every(Boolean);
  if (!ok) {
    form.querySelector('.is-invalid').focus();
    return;
  }
  const item = document.createElement('li');
  item.classList.add('review', 'review--new');
  const text = document.createElement('p');
  text.classList.add('review__text');
  text.textContent = textInput.value.trim();       // textContent — захист від HTML-ін'єкцій
  const author = document.createElement('p');
  author.classList.add('review__author');
  author.textContent = nameInput.value.trim();
  item.append(text, author);
  list.prepend(item);

  reviewsCount.textContent = list.querySelectorAll('.review').length;
  form.reset();
  textCounter.textContent = '0';
});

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
