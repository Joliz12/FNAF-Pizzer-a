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

if (sliderContainer) {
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
}

// ================= BOTONES DE COMBOS AL CARRITO =================
document.querySelectorAll('.btn-agregar-combo').forEach(boton => {
    boton.addEventListener('click', () => {
        if (typeof window.agregarAlCarrito !== 'function') return;

        window.agregarAlCarrito({
            id: boton.dataset.id,
            nombre: boton.dataset.nombre,
            talla: boton.dataset.detalle,
            precio: parseInt(boton.dataset.precio, 10),
            cantidad: 1,
            imagen: boton.dataset.img
        });
    });
});