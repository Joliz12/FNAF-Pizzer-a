document.addEventListener('DOMContentLoaded', () => {
  // ================= 1. MENÚ HAMBURGUESA MÓVIL =================
  const btnHamburguesa = document.getElementById('btn-hamburguesa');
  const navMenu = document.getElementById('nav-menu');

  if (btnHamburguesa && navMenu) {
    btnHamburguesa.addEventListener('click', () => {
      navMenu.classList.toggle('abierto');
      btnHamburguesa.textContent = navMenu.classList.contains('abierto') ? '✕' : '☰';
    });

    navMenu.querySelectorAll('a').forEach(enlace => {
      enlace.addEventListener('click', () => {
        navMenu.classList.remove('abierto');
        btnHamburguesa.textContent = '☰';
      });
    });
  }

  // ================= 2. NOTIFICACIONES FLOTANTES (TOAST) =================
  window.mostrarToast = (titulo, mensaje, tipo = 'exito') => {
    const contenedor = document.getElementById('toast-container');
    if (!contenedor) return;

    const toast = document.createElement('div');
    toast.className = `toast-msg ${tipo === 'error' ? 'error' : ''}`;
    toast.innerHTML = `<strong>${titulo}</strong><span>${mensaje}</span>`;
    contenedor.appendChild(toast);

    setTimeout(() => {
      toast.remove();
    }, 3500);
  };

  // ================= 3. REFERENCIAS DEL CARRITO E HISTORIAL =================
  const btnAbrir = document.getElementById('btn-abrir-carrito');
  const btnCerrar = document.getElementById('btn-cerrar-carrito');
  const overlay = document.getElementById('carrito-overlay');
  const listaContenedor = document.getElementById('carrito-lista');
  const footerCarrito = document.getElementById('carrito-footer');
  const contadorBadge = document.getElementById('carrito-contador');
  const subtotalSpan = document.getElementById('carrito-subtotal');
  const domicilioSpan = document.getElementById('carrito-domicilio');
  const totalSpan = document.getElementById('carrito-total');
  const btnFinalizar = document.getElementById('btn-finalizar-compra');

  // Referencias de pestañas y pedidos recientes
  const tabs = document.querySelectorAll('.carrito-tab');
  const vistaActual = document.getElementById('vista-carrito-actual');
  const vistaRecientes = document.getElementById('vista-carrito-recientes');
  const historialLista = document.getElementById('historial-lista');
  const historialContador = document.getElementById('historial-contador');

  if (!overlay) return;

  let carrito = JSON.parse(localStorage.getItem('fnaf_carrito')) || [];
  let historialPedidos = JSON.parse(localStorage.getItem('fnaf_historial_pedidos')) || [];

  const COSTO_DOMICILIO = 5000;
  const MINIMO_ENVIO_GRATIS = 60000;

  const formatearPesos = (valor) => '$' + Math.round(valor).toLocaleString('es-CO');

  const guardarCarrito = () => {
    localStorage.setItem('fnaf_carrito', JSON.stringify(carrito));
  };

  const guardarHistorial = () => {
    localStorage.setItem('fnaf_historial_pedidos', JSON.stringify(historialPedidos));
  };

  // Cambiar entre pestaña "Tu Pedido" y "Recientes"
  const cambiarVista = (vista) => {
    tabs.forEach(t => t.classList.toggle('active', t.dataset.vista === vista));
    if (vistaActual && vistaRecientes) {
      vistaActual.style.display = vista === 'actual' ? 'flex' : 'none';
      vistaRecientes.style.display = vista === 'recientes' ? 'flex' : 'none';
    }
    if (vista === 'recientes') {
      renderizarHistorial();
    }
  };

  tabs.forEach(tab => {
    tab.addEventListener('click', () => cambiarVista(tab.dataset.vista));
  });

  // Renderizar apartado de Pedidos Recientes
  const renderizarHistorial = () => {
    if (historialContador) historialContador.textContent = historialPedidos.length;
    if (!historialLista) return;

    if (historialPedidos.length === 0) {
      historialLista.innerHTML = '<p class="carrito-vacio">Todavía no tienes pedidos recientes.</p>';
      return;
    }

    historialLista.innerHTML = historialPedidos.map((pedido, idx) => {
      const resumenItems = pedido.items
        .map(item => `<div>• ${item.cantidad}x ${item.nombre}${item.talla ? ` (${item.talla})` : ''}</div>`)
        .join('');

      return `
        <div class="historial-card">
          <div class="historial-card-top">
            <span class="historial-orden">Orden #${pedido.numeroOrden}</span>
            <span class="historial-fecha">${pedido.fecha}</span>
          </div>
          <div class="historial-items">${resumenItems}</div>
          <div class="historial-card-bottom">
            <span class="historial-total">${pedido.total}</span>
            <button type="button" class="btn-reordenar" data-historial-index="${idx}">
              ↻ Volver a pedir
            </button>
          </div>
        </div>
      `;
    }).join('');
  };

  // Volver a cargar un pedido reciente al carrito
  if (historialLista) {
    historialLista.addEventListener('click', (e) => {
      const btn = e.target.closest('.btn-reordenar');
      if (!btn) return;

      const idx = parseInt(btn.dataset.historialIndex, 10);
      const pedidoSeleccionado = historialPedidos[idx];
      if (!pedidoSeleccionado) return;

      pedidoSeleccionado.items.forEach(item => {
        const existente = carrito.find(c => c.id === item.id);
        if (existente) {
          existente.cantidad += item.cantidad;
        } else {
          carrito.push({ ...item });
        }
      });

      guardarCarrito();
      renderizarCarrito();
      cambiarVista('actual');
      window.mostrarToast('¡Pedido cargado!', `Se agregaron los productos de la Orden #${pedidoSeleccionado.numeroOrden}.`);
    });
  }

  // Renderizar carrito actual
  const renderizarCarrito = () => {
    const totalUnidades = carrito.reduce((acc, item) => acc + item.cantidad, 0);
    if (contadorBadge) contadorBadge.textContent = totalUnidades;
    if (historialContador) historialContador.textContent = historialPedidos.length;

    if (carrito.length === 0) {
      listaContenedor.innerHTML = `
        <div class="carrito-vacio-box">
          <p class="carrito-vacio">Aún no has agregado productos a tu pedido.</p>
          <a href="menu.html" class="btn-pedir btn-pide-ahora-vacio"
             onclick="if(window.location.pathname.includes('menu.html')){ document.getElementById('carrito-overlay').classList.remove('abierto'); return false; }">
            ¡Pide ahora!
          </a>
        </div>
      `;
      footerCarrito.style.display = 'none';
      return;
    }

    footerCarrito.style.display = 'flex';
    listaContenedor.innerHTML = '';
    let subtotal = 0;

    carrito.forEach((item, index) => {
      const itemTotal = item.precio * item.cantidad;
      subtotal += itemTotal;

      const div = document.createElement('div');
      div.className = 'carrito-item';
      div.innerHTML = `
        <img src="${item.imagen}" alt="${item.nombre}">
        <div class="carrito-item-info">
          <h4>${item.nombre}</h4>
          ${item.talla ? `<span class="carrito-item-detalle">${item.talla}</span>` : ''}
          <span class="carrito-item-precio">${formatearPesos(itemTotal)}</span>
        </div>
        <div class="carrito-item-controles">
          <button type="button" data-accion="sumar" data-index="${index}">+</button>
          <span>${item.cantidad}</span>
          <button type="button" data-accion="restar" data-index="${index}">−</button>
        </div>
      `;
      listaContenedor.appendChild(div);
    });

    const domicilio = subtotal >= MINIMO_ENVIO_GRATIS ? 0 : COSTO_DOMICILIO;
    const totalFinal = subtotal + domicilio;

    if (subtotalSpan) subtotalSpan.textContent = formatearPesos(subtotal);

    if (domicilioSpan) {
      if (domicilio === 0) {
        domicilioSpan.textContent = '¡GRATIS!';
        domicilioSpan.classList.add('domicilio-gratis');
      } else {
        domicilioSpan.textContent = formatearPesos(domicilio);
        domicilioSpan.classList.remove('domicilio-gratis');
      }
    }

    if (totalSpan) totalSpan.textContent = formatearPesos(totalFinal);
  };

  window.agregarAlCarrito = (nuevoProducto) => {
    const existente = carrito.find(item => item.id === nuevoProducto.id);

    if (existente) {
      existente.cantidad += nuevoProducto.cantidad;
    } else {
      carrito.push(nuevoProducto);
    }

    guardarCarrito();
    renderizarCarrito();
    window.mostrarToast('¡Agregado al pedido!', `${nuevoProducto.cantidad}x ${nuevoProducto.nombre}`);

    if (btnAbrir) {
      btnAbrir.classList.remove('animar-rebote');
      void btnAbrir.offsetWidth;
      btnAbrir.classList.add('animar-rebote');
    }
  };

  listaContenedor.addEventListener('click', (e) => {
    const boton = e.target.closest('button');
    if (!boton) return;

    const index = parseInt(boton.getAttribute('data-index'), 10);
    const accion = boton.getAttribute('data-accion');

    if (accion === 'sumar') {
      carrito[index].cantidad++;
    } else if (accion === 'restar') {
      carrito[index].cantidad--;
      if (carrito[index].cantidad <= 0) {
        carrito.splice(index, 1);
      }
    }

    guardarCarrito();
    renderizarCarrito();
  });

  if (btnAbrir) {
    btnAbrir.addEventListener('click', () => {
      renderizarCarrito();
      renderizarHistorial();
      cambiarVista('actual');
      overlay.classList.add('abierto');
    });
  }
  if (btnCerrar) {
    btnCerrar.addEventListener('click', () => overlay.classList.remove('abierto'));
  }
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) overlay.classList.remove('abierto');
  });

  // Finalizar pedido, guardar en historial y abrir WhatsApp
  if (btnFinalizar) {
    btnFinalizar.addEventListener('click', () => {
      const inputNombre = document.getElementById('cliente-nombre');
      const inputDireccion = document.getElementById('cliente-direccion');
      const selectPago = document.getElementById('cliente-pago');

      const nombre = inputNombre ? inputNombre.value.trim() : '';
      const direccion = inputDireccion ? inputDireccion.value.trim() : '';
      const pago = selectPago ? selectPago.value : 'Efectivo';

      if (!nombre || !direccion) {
        window.mostrarToast('Faltan datos', 'Ingresa tu nombre y dirección de entrega.', 'error');
        return;
      }

      const numeroOrden = Math.floor(1000 + Math.random() * 9000);
      const totalPagado = totalSpan ? totalSpan.textContent : '$0';
      const domicilioTexto = domicilioSpan ? domicilioSpan.textContent : '$5.000';

      const detalleProductos = carrito.map(item => {
        const tallaInfo = item.talla ? ` (${item.talla})` : '';
        return `• ${item.cantidad}x ${item.nombre}${tallaInfo} - ${formatearPesos(item.precio * item.cantidad)}`;
      }).join('\n');

      // Guardar copia del pedido en Pedidos Recientes (máximo 10)
      const fechaHoy = new Date().toLocaleDateString('es-CO', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit'
      });

      historialPedidos.unshift({
        numeroOrden,
        fecha: fechaHoy,
        total: totalPagado,
        items: carrito.map(item => ({ ...item }))
      });
      if (historialPedidos.length > 10) historialPedidos.pop();
      guardarHistorial();
      renderizarHistorial();

      const telefonoPizzeria = '573043221861';
      const mensajeWhatsApp =
        `🍕 *NUEVO PEDIDO - FNAF PIZZERÍA* 🍕\n` +
        `*Orden:* #${numeroOrden}\n` +
        `*Cliente:* ${nombre}\n` +
        `*Dirección:* ${direccion}\n` +
        `*Pago:* ${pago}\n\n` +
        `*Detalle del pedido:*\n${detalleProductos}\n\n` +
        `*Domicilio:* ${domicilioTexto}\n` +
        `*TOTAL A PAGAR:* ${totalPagado}`;

      const urlWhatsApp = `https://wa.me/${telefonoPizzeria}?text=${encodeURIComponent(mensajeWhatsApp)}`;

      carrito = [];
      guardarCarrito();
      if (contadorBadge) contadorBadge.textContent = '0';
      footerCarrito.style.display = 'none';
      if (inputNombre) inputNombre.value = '';
      if (inputDireccion) inputDireccion.value = '';

      listaContenedor.innerHTML = `
        <div class="orden-confirmada-card">
          <div class="orden-check">✓</div>
          <h4>¡Pedido Listo!</h4>
          <span class="orden-numero">Orden #${numeroOrden}</span>
          <div class="orden-resumen-datos">
            <p><strong>Cliente:</strong> ${nombre}</p>
            <p><strong>Entrega en:</strong> ${direccion}</p>
            <p><strong>Método de pago:</strong> ${pago}</p>
            <p><strong>Total:</strong> ${totalPagado}</p>
          </div>
          <button type="button" id="btn-enviar-whatsapp" class="btn-whatsapp-orden">
            <i class="fa-brands fa-whatsapp" style="font-size: 1.25rem; margin-right: 6px; vertical-align: middle;"></i> Pedir por WhatsApp
          </button>
          <button type="button" id="btn-nuevo-pedido" class="btn-pedir" style="width:100%; border:none; cursor:pointer;">
            Hacer otro pedido
          </button>
        </div>
      `;

      document.getElementById('btn-enviar-whatsapp').addEventListener('click', () => {
        window.open(urlWhatsApp, '_blank');
      });

      document.getElementById('btn-nuevo-pedido').addEventListener('click', () => {
        renderizarCarrito();
        overlay.classList.remove('abierto');
      });

      window.mostrarToast(`¡Orden #${numeroOrden} generada!`, 'Guardada en tus pedidos recientes.');
    });
  }

  renderizarCarrito();
  renderizarHistorial();
});