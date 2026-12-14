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

  function advance() {
    slides[current].hidden = true;
    current = (current + 1) % slides.length;
    slides[current].hidden = false;
    describeSlide();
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
