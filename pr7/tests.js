// ПР 7: модульні перевірки (Unit Assertions) засобами браузера — console.assert().
// Підключено в <head> після app.js з defer, тому функції з app.js уже оголошені.
// Тести лише викликають чисті функції та створюють «від'єднані» DOM-вузли:
// інтерфейс і localStorage не змінюються.

function runUnitTests() {
  let total = 0;
  let failed = 0;
  // обгортка над console.assert: рахує перевірки, але повідомлення про збій виводить саме console.assert
  function check(condition, message) {
    total += 1;
    if (!condition) failed += 1;
    console.assert(condition, message);
  }

  // 1. validateInput(value, min, max) — валідація полів форми відгуку
  check(validateInput('Олена', 2, 40) === '', 'validateInput: коректне ім\'я має проходити');
  check(validateInput('', 2, 40) === 'Заповніть це поле.', 'validateInput: порожній рядок має відхилятися');
  check(validateInput('      ', 2, 40) === 'Заповніть це поле.', 'validateInput: рядок із пробілів має відхилятися');
  check(validateInput('  a  ', 2, 40) === 'Мінімум 2 символів.', 'validateInput: пробіли не рахуються в довжину');
  check(validateInput('x'.repeat(301), 10, 300) === 'Максимум 300 символів.', 'validateInput: понад 300 символів — помилка');
  check(validateInput('x'.repeat(300), 10, 300) === '', 'validateInput: рівно 300 символів — межа включно');
  check(validateInput(null) === 'Некоректний тип даних.', 'validateInput: null — некоректний тип');
  check(validateInput(42) === 'Некоректний тип даних.', 'validateInput: число — некоректний тип');

  // 2. isValidRoute / parseRoute — маршрутизація SPA
  check(isValidRoute('templates') === true, 'isValidRoute: існуючий маршрут');
  check(isValidRoute('admin') === false, 'isValidRoute: невідомий маршрут');
  check(isValidRoute('') === false, 'isValidRoute: порожній рядок');
  check(isValidRoute('toString') === false, 'isValidRoute: успадковані властивості об\'єкта не є маршрутами');
  check(isValidRoute(undefined) === false, 'isValidRoute: undefined');
  check(parseRoute('#pricing') === 'pricing', 'parseRoute: #pricing → pricing');
  check(parseRoute('#/reviews') === 'reviews', 'parseRoute: #/reviews → reviews');
  check(parseRoute('#<script>') === 'overview', 'parseRoute: невідомий хеш → overview');
  check(parseRoute('') === 'overview', 'parseRoute: порожній хеш → overview');

  // 3. isValidState — назви станів екрана
  check(['loading', 'content', 'empty', 'error'].every(isValidState), 'isValidState: усі 4 стани валідні');
  check(isValidState('LOADING') === false, 'isValidState: регістр має значення');
  check(isValidState(' error') === false, 'isValidState: зайві пробіли');
  check(isValidState(0) === false, 'isValidState: число не є станом');

  // 4. filterTemplates — фільтрація масиву (не змінює вхідний масив)
  const sample = [
    { title: 'Курсова робота', desc: 'етапи', tag: 'Навчання' },
    { title: 'Хакатон', desc: 'прототип за 48 годин', tag: 'Команда' },
  ];
  check(filterTemplates(sample, 'курсова').length === 1, 'filterTemplates: пошук без урахування регістру');
  check(filterTemplates(sample, '   ').length === 2, 'filterTemplates: запит із пробілів повертає все');
  check(filterTemplates(sample, 'команда')[0] === sample[1], 'filterTemplates: пошук за тегом');
  check(filterTemplates(sample, '<img src=x onerror=alert(1)>').length === 0, 'filterTemplates: HTML у запиті — просто текст');
  check(filterTemplates(sample, '') !== sample && sample.length === 2, 'filterTemplates: повертає новий масив, вхідний не змінено');

  // 5. formatDuration — таймер сесії
  check(formatDuration(0) === '00:00', 'formatDuration: 0 с');
  check(formatDuration(61) === '01:01', 'formatDuration: 61 с');
  check(formatDuration(-5) === '00:00', 'formatDuration: від\'ємне значення → 00:00');
  check(formatDuration('abc') === '00:00', 'formatDuration: некоректний тип → 00:00');

  // 6. DOM: вузол відгуку створюється через textContent (від'єднаний вузол, у сторінку не вставляється)
  const node = createReviewNode({ id: 0, name: '<b>Хакер</b>', text: '<img src=x onerror=alert(1)>' });
  check(node.querySelector('img, b') === null, 'createReviewNode: HTML-теги не створюються (захист від XSS)');
  check(node.querySelector('.review__text').textContent === '<img src=x onerror=alert(1)>', 'createReviewNode: текст збережено як є');

  const passed = total - failed;
  console.info(`runUnitTests: ${passed}/${total} перевірок пройдено${failed ? `, ${failed} з помилкою` : ''}.`);
  return { total, passed, failed };
}

runUnitTests();
