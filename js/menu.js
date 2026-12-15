document.addEventListener('DOMContentLoaded', () => {
  // ================= FILTROS DEL MENÚ =================
  const botonesFiltro = document.querySelectorAll('.btn-filtro');
  const platos = document.querySelectorAll('.menu-item');

  botonesFiltro.forEach(boton => {
    boton.addEventListener('click', () => {
      botonesFiltro.forEach(b => b.classList.remove('active'));
      boton.classList.add('active');

      const categoria = boton.getAttribute('data-categoria');

      platos.forEach(plato => {
        if (categoria === 'todas' || plato.getAttribute('data-categoria') === categoria) {
          plato.style.display = 'flex';
        } else {
          plato.style.display = 'none';
        }
      });
    });
  });

  // ================= MODAL DE PEDIDOS, TALLAS Y EXTRAS =================
  const modal = document.getElementById('modal-pedido');
  if (!modal) return;

  const btnCerrar = document.getElementById('cerrar-modal');
  const modalImg = document.getElementById('modal-img');
  const modalTitulo = document.getElementById('modal-titulo');
  const modalDesc = document.getElementById('modal-desc');
  const bloqueTallas = document.getElementById('bloque-tallas');
  const bloqueExtras = document.getElementById('bloque-extras');
  const checksExtras = document.querySelectorAll('.check-extra');
  const filaPorcion = document.getElementById('fila-porcion');
  const botonesTalla = document.querySelectorAll('.btn-talla');
  const modalPrecioTotal = document.getElementById('modal-precio-total');
  const modalPrecioPorcion = document.getElementById('modal-precio-porcion');
  const numPorcionesSpan = document.getElementById('num-porciones');
  const btnRestar = document.getElementById('btn-restar');
  const btnSumar = document.getElementById('btn-sumar');
  const modalCantidadSpan = document.getElementById('modal-cantidad');
  const btnConfirmar = document.getElementById('btn-confirmar-pedido');

  let precioBase = 0;
  let factorTalla = 1;
  let porciones = 4;
  let cantidad = 1;
  let esPizza = true;

  const formatearPesos = (valor) => {
    return '$' + Math.round(valor).toLocaleString('es-CO');
  };

  const obtenerExtrasSeleccionados = () => {
    let sumaExtras = 0;
    let nombresExtras = [];

    checksExtras.forEach(chk => {
      if (chk.checked) {
        sumaExtras += parseInt(chk.getAttribute('data-precio'), 10) || 0;
        nombresExtras.push(chk.value);
      }
    });

    return { sumaExtras, nombresExtras };
  };

  const actualizarCalculos = () => {
    const { sumaExtras } = obtenerExtrasSeleccionados();
    const precioUnitario = esPizza ? ((precioBase * factorTalla) + sumaExtras) : precioBase;
    const total = precioUnitario * cantidad;

    modalPrecioTotal.textContent = formatearPesos(total);

    if (esPizza) {
      const valorPorPorcion = precioUnitario / porciones;
      numPorcionesSpan.textContent = porciones;
      modalPrecioPorcion.textContent = formatearPesos(valorPorPorcion);
    }
  };

  const abrirModalConTarjeta = (tarjeta) => {
    if (!tarjeta) return;

    const imgEl = tarjeta.querySelector('img');
    const tituloEl = tarjeta.querySelector('h3, h2');
    const descEl = tarjeta.querySelector('p');
    const precioEl = tarjeta.querySelector('.precio-badge');

    modalImg.src = imgEl ? imgEl.src : '';
    modalTitulo.textContent = tituloEl ? tituloEl.textContent : 'Pizza Artesanal';
    modalDesc.textContent = descEl ? descEl.textContent : '';

    if (precioEl) {
      precioBase = parseInt(precioEl.textContent.replace(/\D/g, ''), 10) || 28000;
    } else {
      precioBase = 32000;
    }

    const categoria = tarjeta.getAttribute('data-categoria');
    esPizza = (!categoria || categoria === 'pizzas');

    bloqueTallas.style.display = esPizza ? 'block' : 'none';
    if (bloqueExtras) bloqueExtras.style.display = esPizza ? 'block' : 'none';
    filaPorcion.style.display = esPizza ? 'flex' : 'none';

    // Reiniciar estado
    cantidad = 1;
    factorTalla = 1;
    porciones = 4;
    modalCantidadSpan.textContent = cantidad;

    botonesTalla.forEach(b => b.classList.remove('active'));
    if (botonesTalla[0]) botonesTalla[0].classList.add('active');
    checksExtras.forEach(chk => chk.checked = false);

    actualizarCalculos();
    modal.classList.add('abierto');
  };

  // Abrir al tocar "Pedir"
  const botonesPedir = document.querySelectorAll('.btn-pedir');
  botonesPedir.forEach(boton => {
    if (boton.id === 'btn-confirmar-pedido') return;

    boton.addEventListener('click', (e) => {
      e.preventDefault();
      const tarjeta = boton.closest('.menu-item');
      abrirModalConTarjeta(tarjeta);
    });
  });

  // Abrir automáticamente si viene desde index.html (?pizza=Nombre)
  const parametrosURL = new URLSearchParams(window.location.search);
  const pizzaSeleccionada = parametrosURL.get('pizza');

  if (pizzaSeleccionada) {
    platos.forEach(plato => {
      const tituloPlato = plato.querySelector('h3');
      if (tituloPlato && tituloPlato.textContent.trim().toLowerCase() === pizzaSeleccionada.trim().toLowerCase()) {
        abrirModalConTarjeta(plato);
        window.history.replaceState({}, document.title, window.location.pathname);
      }
    });
  }

  // Cambio de talla
  botonesTalla.forEach(botonTalla => {
    botonTalla.addEventListener('click', () => {
      botonesTalla.forEach(b => b.classList.remove('active'));
      botonTalla.classList.add('active');

      factorTalla = parseFloat(botonTalla.getAttribute('data-factor'));
      porciones = parseInt(botonTalla.getAttribute('data-porciones'), 10);
      actualizarCalculos();
    });
  });

  // Cambio en checkboxes de extras
  checksExtras.forEach(chk => {
    chk.addEventListener('change', actualizarCalculos);
  });

  // Botones + y -
  btnSumar.addEventListener('click', () => {
    cantidad++;
    modalCantidadSpan.textContent = cantidad;
    actualizarCalculos();
  });

  btnRestar.addEventListener('click', () => {
    if (cantidad > 1) {
      cantidad--;
      modalCantidadSpan.textContent = cantidad;
      actualizarCalculos();
    }
  });

  // Cerrar modal
  btnCerrar.addEventListener('click', () => {
    modal.classList.remove('abierto');
  });

  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      modal.classList.remove('abierto');
    }
  });

  // Confirmar y enviar al carrito
  btnConfirmar.addEventListener('click', () => {
    const tallaActiva = document.querySelector('.btn-talla.active strong');
    const tallaNombre = esPizza && tallaActiva ? tallaActiva.textContent : '';
    const { sumaExtras, nombresExtras } = obtenerExtrasSeleccionados();
    const precioUnitario = esPizza ? Math.round((precioBase * factorTalla) + sumaExtras) : precioBase;
    const extrasTexto = nombresExtras.length > 0 ? ` + ${nombresExtras.join(', ')}` : '';

    if (typeof window.agregarAlCarrito === 'function') {
      window.agregarAlCarrito({
        id: `${modalTitulo.textContent}-${tallaNombre}-${nombresExtras.join('-')}`,
        nombre: modalTitulo.textContent,
        talla: esPizza ? `${tallaNombre}${extrasTexto}` : '',
        precio: precioUnitario,
        cantidad: cantidad,
        imagen: modalImg.src
      });
    }

    modal.classList.remove('abierto');
  });
});


// ================= BUSCADOR EN TIEMPO REAL DEL MENÚ =================
const inputBuscador = document.getElementById('input-buscador-menu');
const btnLimpiarBusqueda = document.getElementById('btn-limpiar-busqueda');
const contadorResultados = document.getElementById('contador-resultados-menu');
const mensajeSinResultados = document.getElementById('mensaje-sin-resultados');

if (inputBuscador) {
  const normalizarTexto = (txt) =>
    txt.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  const filtrarMenuPorTexto = () => {
    const termino = normalizarTexto(inputBuscador.value.trim());
    const tarjetas = document.querySelectorAll('.menu-item');
    let visibles = 0;

    if (btnLimpiarBusqueda) {
      btnLimpiarBusqueda.style.display = termino.length > 0 ? 'flex' : 'none';
    }

    tarjetas.forEach(tarjeta => {
      const contenido = normalizarTexto(tarjeta.textContent);
      const coincide = contenido.includes(termino);
      tarjeta.style.display = coincide ? '' : 'none';
      if (coincide) visibles++;
    });

    if (contadorResultados) {
      contadorResultados.textContent =
        termino.length > 0 ? `Mostrando ${visibles} plato(s) para "${inputBuscador.value.trim()}"` : '';
    }

    if (mensajeSinResultados) {
      mensajeSinResultados.style.display = visibles === 0 ? 'block' : 'none';
    }
  };

  inputBuscador.addEventListener('input', filtrarMenuPorTexto);

  if (btnLimpiarBusqueda) {
    btnLimpiarBusqueda.addEventListener('click', () => {
      inputBuscador.value = '';
      filtrarMenuPorTexto();
      inputBuscador.focus();
    });
  }
}