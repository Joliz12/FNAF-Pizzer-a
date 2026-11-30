const slides = document.querySelectorAll('.slide');
const next = document.getElementById('next');
const prev = document.getElementById('prev');

let indice = 0;

function mostrarSlide(index) {
    indice = ((index % slides.length) + slides.length) % slides.length;
    console.log('Mostrando slide:', indice); // Mira esto en la consola (F12)

    slides.forEach((slide, i) => {
        slide.style.display = i === indice ? 'flex' : 'none';
    });
}

next.addEventListener('click', () => {
    console.log('Clic en siguiente');
    mostrarSlide(indice + 1);
});

prev.addEventListener('click', () => {
    console.log('Clic en anterior');
    mostrarSlide(indice - 1);
});

mostrarSlide(0);