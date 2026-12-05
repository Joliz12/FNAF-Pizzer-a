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

  // ================= MODAL DE PEDIDOS Y TALLAS =================
  const modal = document.getElementById('modal-pedido');
  if (!modal) return;

  const btnCerrar = document.getElementById('cerrar-modal');
  const modalImg = document.getElementById('modal-img');
  const modalTitulo = document.getElementById('modal-titulo');
  const modalDesc = document.getElementById('modal-desc');
  const bloqueTallas = document.getElementById('bloque-tallas');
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

  const actualizarCalculos = () => {
    const precioUnitario = esPizza ? (precioBase * factorTalla) : precioBase;
    const total = precioUnitario * cantidad;

    modalPrecioTotal.textContent = formatearPesos(total);

    if (esPizza) {
      const valorPorPorcion = precioUnitario / porciones;
      numPorcionesSpan.textContent = porciones;
      modalPrecioPorcion.textContent = formatearPesos(valorPorPorcion);
    console.log("El total de la porsion es: ",valorPorPorcion);
    }


    console.log("El total es: ",total)
  };

  // Función reutilizable para llenar y abrir el modal desde cualquier tarjeta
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
    filaPorcion.style.display = esPizza ? 'flex' : 'none';

    cantidad = 1;
    factorTalla = 1;
    porciones = 4;
    modalCantidadSpan.textContent = cantidad;

    botonesTalla.forEach(b => b.classList.remove('active'));
    if (botonesTalla[0]) botonesTalla[0].classList.add('active');

    actualizarCalculos();
    modal.classList.add('abierto');
  };

  // 1. Abrir al tocar cualquier botón "Pedir" dentro de menu.html
  const botonesPedir = document.querySelectorAll('.btn-pedir');
  botonesPedir.forEach(boton => {
    if (boton.id === 'btn-confirmar-pedido') return;

    boton.addEventListener('click', (e) => {
      e.preventDefault();
      const tarjeta = boton.closest('.menu-item');
      abrirModalConTarjeta(tarjeta);
    });
  });

// 2. Abrir AUTOMÁTICAMENTE si el usuario viene desde index.html (?pizza=Nombre)
  const parametrosURL = new URLSearchParams(window.location.search);
  const pizzaSeleccionada = parametrosURL.get('pizza');

  if (pizzaSeleccionada) {
    platos.forEach(plato => {
      const tituloPlato = plato.querySelector('h3');
      if (tituloPlato && tituloPlato.textContent.trim().toLowerCase() === pizzaSeleccionada.trim().toLowerCase()) {
        abrirModalConTarjeta(plato);
        
        // Limpia la URL (quita ?pizza=...) sin recargar la página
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

  // Cerrar modal (si no le gustó, cierra y queda viendo todo el menú)
  btnCerrar.addEventListener('click', () => {
    modal.classList.remove('abierto');
  });

  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      modal.classList.remove('abierto');
    }
  });

  // Confirmar pedido
  btnConfirmar.addEventListener('click', () => {
    const tallaActiva = document.querySelector('.btn-talla.active strong');
    const tallaTexto = esPizza && tallaActiva ? ` (${tallaActiva.textContent})` : '';
    alert(`Agregaste: ${cantidad}x ${modalTitulo.textContent}${tallaTexto} - Total: ${modalPrecioTotal.textContent}`);
    modal.classList.remove('abierto');
  });
});