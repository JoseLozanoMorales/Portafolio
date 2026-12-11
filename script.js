const year = document.querySelector('#anio');
year.textContent = new Date().getFullYear();

const slides = [...document.querySelectorAll('.carousel__slide')];
const controls = document.querySelector('.carousel__controls');
const status = document.querySelector('.carousel__status');
let currentSlide = 0;

controls.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-step]');
  if (!button) return;

  slides[currentSlide].hidden = true;
  currentSlide = (currentSlide + Number(button.dataset.step) + slides.length) % slides.length;
  slides[currentSlide].hidden = false;
  status.textContent = `Imagen ${currentSlide + 1} de ${slides.length}`;
});
controls.hidden = false;

// Compartir la dirección pública sin el fragmento ni parámetros de navegación.
if (location.protocol === 'https:' || location.protocol === 'http:') {
  const page = encodeURIComponent(location.origin + location.pathname);
  document.querySelector('[data-share="facebook"]').href =
    `https://www.facebook.com/sharer/sharer.php?u=${page}`;
  document.querySelector('[data-share="linkedin"]').href =
    `https://www.linkedin.com/sharing/share-offsite/?url=${page}`;
  document.querySelector('.social').hidden = false;
}
