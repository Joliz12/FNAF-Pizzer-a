const slides = document.querySelectorAll('.slide');
const next = document.getElementById('next');
const prev = document.getElementById('prev');
const sliderContainer = document.querySelector('.slider'); 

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

function pausarAutoPlay() {
    clearInterval(autoPlay);
}

sliderContainer.addEventListener('touchstart', pausarAutoPlay, { passive: true });
sliderContainer.addEventListener('touchend', iniciarAutoPlay);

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