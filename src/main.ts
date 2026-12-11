import Reveal from 'reveal.js';
import 'reveal.js/reveal.css';
import { gsap } from 'gsap';
import { Howl } from 'howler';
import cue from '../assets/transition.wav';
import '../slides.css';
import { drawAgents } from './network';

const stage = document.querySelector<HTMLElement>('#stage')!;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const portrait = matchMedia('(max-width: 640px) and (orientation: portrait)');
function dimensions() {
  return portrait.matches ? { width: 560, height: 920 } : { width: 1280, height: 720 };
}
const deck = new Reveal(stage, {
  ...dimensions(), margin: 0, minScale: 0.1, maxScale: 3,
  embedded: true, center: false, hash: true, history: true, controls: false, progress: false,
  scrollActivationWidth: 0, transition: 'none', backgroundTransition: 'none',
  keyboardCondition: (event: KeyboardEvent) => {
    const target = event.target;
    if (!(target instanceof Element)) return true;
    return !target.closest('input, textarea, select') &&
      !(target.closest('button, a') && [' ', 'Enter'].includes(event.key));
  },
});
const slides = Array.from(stage.querySelectorAll<HTMLElement>('section'));
const previous = document.querySelector<HTMLButtonElement>('#prev')!;
const next = document.querySelector<HTMLButtonElement>('#next')!;
const count = document.querySelector<HTMLOutputElement>('#count')!;
const sound = document.querySelector<HTMLButtonElement>('#sound')!;
const full = document.querySelector<HTMLButtonElement>('#full')!;

let chime: Howl | undefined;
let soundOn = false;
sound.addEventListener('click', () => {
  soundOn = !soundOn;
  sound.setAttribute('aria-pressed', String(soundOn));
  sound.textContent = soundOn ? 'Звук вкл.' : 'Звук выкл.';
  if (soundOn) {
    chime ??= new Howl({ src: [cue], volume: 0.45 });
    chime.play();
  } else chime?.stop();
});

previous.addEventListener('click', () => deck.prev());
next.addEventListener('click', () => deck.next());
full.hidden = !document.fullscreenEnabled;
full.addEventListener('click', () => {
  const change = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
  void change.catch(() => deck.layout());
});
document.addEventListener('fullscreenchange', () => {
  full.textContent = document.fullscreenElement ? 'Свернуть' : 'На весь экран';
  deck.layout();
});

drawAgents();
slides.forEach((slide, index) => {
  const header = slide.querySelector('header');
  if (header) header.dataset.page = String(index + 1).padStart(2, '0') + ' / ' + slides.length;
});
let sculpture: Promise<((visible: boolean) => void) | undefined> | undefined;
let chart: Promise<void> | undefined;

function updateSlide() {
  const index = deck.getIndices().h;
  const slide = slides[index];
  count.value = (index + 1) + ' / ' + slides.length;
  previous.disabled = index === 0;
  next.disabled = index === slides.length - 1;
  const host = slide.querySelector<HTMLElement>('.sculpture');
  if (host) sculpture ??= import('./sculpture').then(module => module.createSculpture(host));
  void sculpture?.then(setVisible => setVisible?.(deck.getCurrentSlide().classList.contains('ink')));
  if (slide.classList.contains('observation')) {
    chart ??= import('./chart').then(module => module.setupObservation());
  }
  if (!reducedMotion.matches) {
    gsap.fromTo(slide.querySelectorAll('h1, h2, article, .story'), { y: 12 }, {
      y: 0, duration: 0.38, stagger: 0.045, ease: 'power2.out', clearProps: 'transform', overwrite: true,
    });
  }
}

async function start() {
  await deck.initialize();
  portrait.addEventListener('change', () => deck.configure(dimensions()));
  updateSlide();
  deck.on('slidechanged', () => {
    updateSlide();
    if (soundOn) chime?.play();
  });
}
void start();
