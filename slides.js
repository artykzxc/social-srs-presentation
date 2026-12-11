const stage = document.querySelector('#stage');
const deck = document.querySelector('#deck');
const slides = Array.from(deck.querySelectorAll('.slide'));
const previous = document.querySelector('#prev');
const next = document.querySelector('#next');
const full = document.querySelector('#full');
let index = 0;

function fit() {
  const scale = Math.min(stage.clientWidth / 1280, stage.clientHeight / 720);
  deck.style.setProperty('--scale', scale);
}

function show(number) {
  index = Math.max(0, Math.min(slides.length - 1, number));
  slides.forEach((slide, i) => slide.classList.toggle('active', i === index));
  document.querySelector('#count').textContent = (index + 1) + ' / ' + slides.length;
  previous.disabled = index === 0;
  next.disabled = index === slides.length - 1;
}

slides.forEach((slide, i) => {
  const header = slide.querySelector('header');
  if (header) header.dataset.page = String(i + 1).padStart(2, '0') + ' / ' + String(slides.length).padStart(2, '0');
});
previous.addEventListener('click', () => show(index - 1));
next.addEventListener('click', () => show(index + 1));
full.hidden = !document.fullscreenEnabled;
full.addEventListener('click', async () => {
  if (document.fullscreenElement) await document.exitFullscreen();
  else await document.documentElement.requestFullscreen();
});
document.addEventListener('fullscreenchange', () => {
  full.textContent = document.fullscreenElement ? 'Выйти из полного экрана' : 'На весь экран';
});
document.addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key === ' ' && event.target.closest('button, a')) return;
  switch (event.key) {
    case 'ArrowRight': case 'PageDown': case ' ': show(index + 1); break;
    case 'ArrowLeft': case 'PageUp': show(index - 1); break;
    case 'Home': show(0); break;
    case 'End': show(slides.length - 1); break;
    default: return;
  }
  event.preventDefault();
});
new ResizeObserver(fit).observe(stage);
fit();
show(0);
