document.addEventListener('DOMContentLoaded', () => {
  // ================= 1. MENÚ HAMBURGUESA MÓVIL =================
  const btnHamburguesa = document.getElementById('btn-hamburguesa');
  const navMenu = document.getElementById('nav-menu');

  if (btnHamburguesa && navMenu) {
    btnHamburguesa.addEventListener('click', () => {
      navMenu.classList.toggle('abierto');
      btnHamburguesa.textContent = navMenu.classList.contains('abierto') ? '✕' : '☰';
    });

    // Cerrar menú automáticamente al hacer clic en cualquier enlace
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

    // Se elimina del DOM después de terminar la animación (3.5 segundos)
    setTimeout(() => {
      toast.remove();
    }, 3500);
  };

  // ================= 3. CARRITO DE COMPRAS Y DOMICILIO =================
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

  if (!overlay) return;

  // Cargar pedido guardado en el navegador
  let carrito = JSON.parse(localStorage.getItem('fnaf_carrito')) || [];

  // Configuración de tarifas en pesos colombianos
  const COSTO_DOMICILIO = 5000;
  const MINIMO_ENVIO_GRATIS = 60000;

  const formatearPesos = (valor) => '$' + Math.round(valor).toLocaleString('es-CO');

  const guardarCarrito = () => {
    localStorage.setItem('fnaf_carrito', JSON.stringify(carrito));
  };

  // Renderizar productos y calcular subtotal, domicilio y total
  const renderizarCarrito = () => {
    const totalUnidades = carrito.reduce((acc, item) => acc + item.cantidad, 0);
    if (contadorBadge) contadorBadge.textContent = totalUnidades;

    if (carrito.length === 0) {
      listaContenedor.innerHTML = '<p class="carrito-vacio">Aún no has agregado productos a tu pedido.</p>';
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

    // Cálculo automático de envío gratis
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

  // Función global llamada desde menu.js e index.js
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

    // Dispara la animación de rebote en el botón flotante
    if (btnAbrir) {
      btnAbrir.classList.remove('animar-rebote');
      void btnAbrir.offsetWidth; // Reinicia la animación si agregan rápido
      btnAbrir.classList.add('animar-rebote');
    }
  };

  // Sumar o restar unidades dentro del carrito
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

  // Abrir y cerrar panel lateral
  if (btnAbrir) {
    btnAbrir.addEventListener('click', () => {
      renderizarCarrito();
      overlay.classList.add('abierto');
    });
  }
  if (btnCerrar) {
    btnCerrar.addEventListener('click', () => overlay.classList.remove('abierto'));
  }
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) overlay.classList.remove('abierto');
  });

  // Finalizar pedido con comprobante visual y número de orden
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

      // 1. Armar el detalle de los productos antes de vaciar el carrito
      const detalleProductos = carrito.map(item => {
        const tallaInfo = item.talla ? ` (${item.talla})` : '';
        return `• ${item.cantidad}x ${item.nombre}${tallaInfo} - ${formatearPesos(item.precio * item.cantidad)}`;
      }).join('\n');

      // 2. Construir el mensaje y enlace oficial de WhatsApp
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

      // 3. Vaciar carrito y limpiar campos
      carrito = [];
      guardarCarrito();
      if (contadorBadge) contadorBadge.textContent = '0';
      footerCarrito.style.display = 'none';
      if (inputNombre) inputNombre.value = '';
      if (inputDireccion) inputDireccion.value = '';

      // 4. Mostrar comprobante visual con el botón de WhatsApp abajo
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
            📲 Pedir por WhatsApp
          </button>
          <button type="button" id="btn-nuevo-pedido" class="btn-pedir" style="width:100%; border:none; cursor:pointer;">
            Hacer otro pedido
          </button>
        </div>
      `;

      // Abrir WhatsApp en pestaña nueva con el pedido ya escrito
      document.getElementById('btn-enviar-whatsapp').addEventListener('click', () => {
        window.open(urlWhatsApp, '_blank');
      });

      document.getElementById('btn-nuevo-pedido').addEventListener('click', () => {
        renderizarCarrito();
        overlay.classList.remove('abierto');
      });

      window.mostrarToast(`¡Orden #${numeroOrden} generada!`, 'Toca "Pedir por WhatsApp" para enviarla.');
    });
  }

  // Inicializar vista al cargar
  renderizarCarrito();
});