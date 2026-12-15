// ПР 2. Валідацію робить сам браузер (required, pattern, type, minlength).
// Скрипт лише: 1) додає перевірку розміру файлу через Constraint Validation API;
// 2) після успішної (вже перевіреної браузером) відправки показує підтвердження.
const MAX_FILE_SIZE = 2 * 1024 * 1024;
const form = document.querySelector('#reg-form');
const fileInput = document.querySelector('#cv');
const success = document.querySelector('#success');

fileInput.addEventListener('change', () => {
  const file = fileInput.files[0];
  const tooBig = Boolean(file) && file.size > MAX_FILE_SIZE;
  fileInput.setCustomValidity(tooBig ? 'Файл завеликий: максимум 2 МБ.' : '');
});

// Подія submit настає тільки тоді, коли всі поля пройшли нативну валідацію.
form.addEventListener('submit', (event) => {
  event.preventDefault(); // демо без сервера: дані нікуди не надсилаються
  const data = new FormData(form);
  const section = form.querySelector('#section').selectedOptions[0].textContent;
  success.textContent = `Дякуємо, ${data.get('full_name')}! Вас зареєстровано на секцію «${section}». Квиток надіслано на ${data.get('email')}.`;
  success.hidden = false;
  form.reset();
  success.focus();
});

form.addEventListener('reset', () => {
  fileInput.setCustomValidity('');
});
