const year = document.querySelector('#anio');
year.textContent = new Date().getFullYear();

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const rotationDelay = 10_000;

for (const carousel of document.querySelectorAll('.carousel')) {
  const trigger = carousel.querySelector('.carousel__trigger');
  const slides = [...trigger.querySelectorAll('.carousel__slide')];
  if (slides.length < 2) continue;

  const action = trigger.getAttribute('aria-label');
  let current = 0;
  let timer;

  function describeSlide() {
    const description = slides[current].querySelector('img').alt;
    trigger.setAttribute('aria-label', `${action}. ${description}`);
  }

  async function advance() {
    const outgoing = slides[current];

    const next = (current + 1) % slides.length;
    const incoming = slides[next];
    const alreadySliding = slides.some(slide => slide.classList.contains('carousel__slide--leaving'));
    if (alreadySliding) return;

    current = next;
    incoming.hidden = false;
    describeSlide();

    if (reducedMotion.matches || !incoming.animate) {
      outgoing.hidden = true;
      return;
    }

    outgoing.classList.add('carousel__slide--leaving');
    outgoing.setAttribute('aria-hidden', 'true');
    const options = { duration: 320, easing: 'cubic-bezier(0.25, 0.7, 0.3, 1)' };
    const exit = outgoing.animate([
      { transform: 'translateX(0)' },
      { transform: 'translateX(-100%)' },
    ], { ...options, fill: 'forwards' });
    const enter = incoming.animate([
      { transform: 'translateX(100%)' },
      { transform: 'translateX(0)' },
    ], options);

    try {
      await Promise.all([exit.finished, enter.finished]);
    } finally {
      outgoing.hidden = true;
      outgoing.classList.remove('carousel__slide--leaving');
      outgoing.removeAttribute('aria-hidden');
      exit.cancel();
    }
  }

  function scheduleRotation() {
    clearTimeout(timer);
    if (reducedMotion.matches || document.hidden ||
        trigger.matches(':focus-visible') || trigger.matches(':hover')) return;

    timer = setTimeout(() => {
      advance();
      scheduleRotation();
    }, rotationDelay);
  }

  trigger.addEventListener('click', () => {
    advance();
    scheduleRotation();
  });
  for (const event of ['pointerenter', 'pointerleave', 'focus', 'blur']) {
    trigger.addEventListener(event, scheduleRotation);
  }
  document.addEventListener('visibilitychange', scheduleRotation);
  reducedMotion.addEventListener('change', scheduleRotation);

  describeSlide();
  trigger.disabled = false;
  scheduleRotation();
}

// Compartir la dirección pública sin el fragmento ni parámetros de navegación.
if (location.protocol === 'https:' || location.protocol === 'http:') {
  const page = encodeURIComponent(location.origin + location.pathname);
  document.querySelector('[data-share="facebook"]').href =
    `https://www.facebook.com/sharer/sharer.php?u=${page}`;
  document.querySelector('[data-share="linkedin"]').href =
    `https://www.linkedin.com/sharing/share-offsite/?url=${page}`;
  document.querySelector('.social').hidden = false;
}
