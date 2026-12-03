const slides = document.querySelectorAll('.slide');
const next = document.getElementById('next');
const prev = document.getElementById('prev');
const sliderContainer = document.querySelector('.slider'); // 👈 Cambia '.slider' por el selector de tu contenedor

let indice = 0;
let autoPlay;

function mostrarSlide(index) {
    indice = ((index % slides.length) + slides.length) % slides.length;

    slides.forEach((slide, i) => {
        slide.style.display = i === indice ? 'flex' : 'none';
    });
}

function iniciarAutoPlay() {
    clearInterval(autoPlay);
    autoPlay = setInterval(() => {
        mostrarSlide(indice + 1);
    }, 2000);
}

// Nueva función para detener el intervalo
function pausarAutoPlay() {
    clearInterval(autoPlay);
}

// Eventos táctiles (móviles/tablets)
sliderContainer.addEventListener('touchstart', pausarAutoPlay, { passive: true });
sliderContainer.addEventListener('touchend', iniciarAutoPlay);

// Opcional: Eventos de mouse (computadoras)
sliderContainer.addEventListener('mouseenter', pausarAutoPlay);
sliderContainer.addEventListener('mouseleave', iniciarAutoPlay);

next.addEventListener('click', () => {
    mostrarSlide(indice + 1);
    iniciarAutoPlay();
});

prev.addEventListener('click', () => {
    mostrarSlide(indice - 1);
    iniciarAutoPlay();
});

mostrarSlide(0);
iniciarAutoPlay();