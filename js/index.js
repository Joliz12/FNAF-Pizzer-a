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

document.addEventListener('DOMContentLoaded', () => {
    const muro = document.getElementById('muro-polaroid');
    if (!muro) return;

    const modalResena = document.getElementById('modal-resena');
    const btnAbrir = document.getElementById('btn-abrir-resena');
    const btnCerrar = document.getElementById('btn-cerrar-resena');
    const formResena = document.getElementById('form-resena');
    const botonesEstrella = document.querySelectorAll('.estrella-btn');
    const toggleBox = document.getElementById('resenas-toggle-box');
    const btnToggleResenas = document.getElementById('btn-toggle-resenas');

    const LIMITE_VISIBLE = 4;
    let mostrarTodas = false;
    let calificacionActual = 5;

    const fotosPorPlato = {
        'Diavola Artesanal': 'https://res.cloudinary.com/d1yp5lbi/image/upload/v1796429463/photo-1628840042765-356cda07504e.avif',
        'Pizza Mitad y Mitad': 'https://res.cloudinary.com/d1yp5lbi/image/upload/v1796429575/photo-1593560708920-61dd98c46a4e.avif',
        'Prosciutto e Rucola': 'https://res.cloudinary.com/d1yp5lbi/image/upload/v1796314709/Pizza-Diavola.webp',
        'Funghi e Tartufo': 'https://res.cloudinary.com/d1yp5lbi/image/upload/v1796429481/photo-1571407970349-bc81e7e96d47.avif',
        'Capricciosa Tradicional': 'https://res.cloudinary.com/d1yp5lbi/image/upload/v1796429575/photo-1593560708920-61dd98c46a4e.avif',
        'Margherita Clásica': 'https://res.cloudinary.com/d1yp5lbi/image/upload/v1796429282/photo-1574071318508-1cdbab80d002.avif'
    };

    const resenasBase = [
        {
            nombre: 'Valentina Morales',
            plato: 'Diavola Artesanal',
            estrellas: 5,
            comentario: 'El contraste del salami picante con el toque de miel es una locura. La masa llega crocante incluso a domicilio.',
            fecha: 'Hace 2 días',
            propia: false
        },
        {
            nombre: 'Andrés Felipe R.',
            plato: 'Pizza Mitad y Mitad',
            estrellas: 5,
            comentario: 'Pedimos mitad Funghi e Tartufo y mitad Prosciutto. Brutal que dejen combinar sabores sin perder calidad.',
            fecha: 'Hace 5 días',
            propia: false
        },
        {
            nombre: 'Sofía Castro',
            plato: 'Margherita Clásica',
            estrellas: 5,
            comentario: 'Se nota la fermentación de la masa, cero pesada y el queso fior di latte fresco de verdad. Volveremos.',
            fecha: 'Hace 1 semana',
            propia: false
        },
        {
            nombre: 'Mateo Navarro',
            plato: 'Capricciosa Tradicional',
            estrellas: 4,
            comentario: 'Excelente atención en el local y porciones bien resueltas. Muy recomendada la limonada para acompañar.',
            fecha: 'Hace 2 semanas',
            propia: false
        }
    ];

    const escaparHTML = (str) =>
        str.replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));

    const obtenerResenasGuardadas = () => {
        try {
            const data = JSON.parse(localStorage.getItem('fnaf_resenas_clientes'));
            return Array.isArray(data) ? data : [];
        } catch {
            return [];
        }
    };

    const renderizarMuro = () => {
        const guardadas = obtenerResenasGuardadas();
        const todas = [...guardadas, ...resenasBase];

        // Control del botón Ver más / Minimizar
        if (toggleBox && btnToggleResenas) {
            if (todas.length > LIMITE_VISIBLE) {
                toggleBox.style.display = 'block';
                const ocultas = todas.length - LIMITE_VISIBLE;
                btnToggleResenas.innerHTML = mostrarTodas
                    ? '<i class="fa-solid fa-chevron-up"></i> Minimizar reseñas'
                    : `<i class="fa-solid fa-chevron-down"></i> Ver todas las reseñas (+${ocultas})`;
            } else {
                toggleBox.style.display = 'none';
            }
        }

        const visibles = mostrarTodas ? todas : todas.slice(0, LIMITE_VISIBLE);

        muro.innerHTML = visibles.map(item => {
            const foto = fotosPorPlato[item.plato] || fotosPorPlato['Margherita Clásica'];
            const estrellasHTML = '★'.repeat(item.estrellas) + '☆'.repeat(5 - item.estrellas);

            return `
                <article class="polaroid-card">
                    <div class="polaroid-foto-box">
                        <img src="${foto}" alt="${escaparHTML(item.plato)}" loading="lazy">
                        <span class="polaroid-plato-tag">${escaparHTML(item.plato)}</span>
                        ${item.propia ? '<span class="polaroid-propia-tag">Tu reseña</span>' : ''}
                    </div>
                    <div class="polaroid-estrellas" aria-label="${item.estrellas} de 5 estrellas">${estrellasHTML}</div>
                    <p class="polaroid-comentario">"${escaparHTML(item.comentario)}"</p>
                    <div class="polaroid-autor">
                        <strong>${escaparHTML(item.nombre)}</strong>
                        <span>${escaparHTML(item.fecha)}</span>
                    </div>
                </article>
            `;
        }).join('');
    };

    btnToggleResenas?.addEventListener('click', () => {
        mostrarTodas = !mostrarTodas;
        renderizarMuro();

        // Si se minimiza, vuelve suavemente al inicio de la sección
        if (!mostrarTodas) {
            document.getElementById('resenas')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });

    // Selector de estrellas interactivo
    botonesEstrella.forEach(btn => {
        btn.addEventListener('click', () => {
            calificacionActual = parseInt(btn.dataset.valor, 10) || 5;
            botonesEstrella.forEach(b => {
                const val = parseInt(b.dataset.valor, 10);
                b.classList.toggle('active', val <= calificacionActual);
            });
        });
    });

    btnAbrir?.addEventListener('click', () => modalResena.classList.add('activo'));
    btnCerrar?.addEventListener('click', () => modalResena.classList.remove('activo'));
    modalResena?.addEventListener('click', (e) => {
        if (e.target === modalResena) modalResena.classList.remove('activo');
    });

    formResena?.addEventListener('submit', (e) => {
        e.preventDefault();

        const nombre = document.getElementById('resena-nombre').value.trim();
        const plato = document.getElementById('resena-plato').value;
        const comentario = document.getElementById('resena-comentario').value.trim();

        if (!nombre || !comentario) return;

        const nuevaResena = {
            nombre,
            plato,
            estrellas: calificacionActual,
            comentario,
            fecha: 'Recién publicada',
            propia: true
        };

        const actuales = obtenerResenasGuardadas();
        actuales.unshift(nuevaResena);
        localStorage.setItem('fnaf_resenas_clientes', JSON.stringify(actuales));

        formResena.reset();
        calificacionActual = 5;
        botonesEstrella.forEach(b => b.classList.add('active'));

        renderizarMuro();
        modalResena.classList.remove('activo');
    });

    renderizarMuro();
});