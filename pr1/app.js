// ПР 1. Логіка картки товару: лічильник кількості та видалення з підтвердженням.
const MIN_QTY = 1;
const MAX_QTY = 10;
const money = new Intl.NumberFormat('uk-UA');
const cartList = document.querySelector('.cart__list');
const cartTotal = document.querySelector('#cart-total');
const cartStatus = document.querySelector('.cart__status');

const format = (value) => `${money.format(value)} ₴`;

function updateTotals() {
  let sum = 0;
  cartList.querySelectorAll('.cart-item').forEach((item) => {
    const qty = Number(item.querySelector('.qty-value').value);
    const itemSum = qty * Number(item.dataset.price);
    item.querySelector('.item-total').value = format(itemSum);
    item.querySelector('[data-action="dec"]').setAttribute('aria-disabled', String(qty <= MIN_QTY));
    item.querySelector('[data-action="inc"]').setAttribute('aria-disabled', String(qty >= MAX_QTY));
    sum += itemSum;
  });
  cartTotal.value = format(sum);
}

function setConfirm(item, open) {
  item.classList.toggle('is-confirm', open);
  item.querySelector('.cart-item__confirm').hidden = !open;
  const target = open ? '[data-action="cancel"]' : '[data-action="remove"]';
  item.querySelector(target).focus();
}

// Делегування: один обробник на весь список
cartList.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button || button.getAttribute('aria-disabled') === 'true') return;
  const item = button.closest('.cart-item');
  const qty = item.querySelector('.qty-value');
  const title = item.querySelector('.cart-item__title').textContent;

  switch (button.dataset.action) {
    case 'dec':
      qty.value = Math.max(MIN_QTY, Number(qty.value) - 1);
      break;
    case 'inc':
      qty.value = Math.min(MAX_QTY, Number(qty.value) + 1);
      break;
    case 'remove':
      setConfirm(item, true);
      return;
    case 'cancel':
      setConfirm(item, false);
      return;
    case 'confirm':
      item.closest('li').remove();
      cartStatus.textContent = `Товар «${title}» видалено з кошика.`;
      cartStatus.focus();
      break;
    default:
      return;
  }
  updateTotals();
});

// Escape закриває запит на підтвердження
cartList.addEventListener('keydown', (event) => {
  const item = event.target.closest('.cart-item.is-confirm');
  if (event.key === 'Escape' && item) setConfirm(item, false);
});

updateTotals();
