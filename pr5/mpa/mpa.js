// MPA-версія для порівняння: такий самий таймер, але після кожного переходу
// завантажується новий документ, і змінна start створюється заново — відлік скидається.
const start = Date.now();
const out = document.querySelector('#session-time');
function tick() {
  const s = Math.floor((Date.now() - start) / 1000);
  out.textContent = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}
tick();
window.setInterval(tick, 1000);
