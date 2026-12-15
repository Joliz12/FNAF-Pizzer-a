document.addEventListener('DOMContentLoaded', () => {
  // ================= LIMPIEZA AUTOMÁTICA DE ÍTEMS CORRUPTOS EN STORAGE =================
  try {
    Object.keys(localStorage).forEach(clave => {
      const valor = localStorage.getItem(clave);
      if (valor && valor.startsWith('[')) {
        const lista = JSON.parse(valor);
        if (Array.isArray(lista)) {
          const listaLimpia = lista.filter(
            item => item && item.nombre && !isNaN(Number(item.precio)) && Number(item.cantidad) > 0
          );
          if (listaLimpia.length !== lista.length) {
            localStorage.setItem(clave, JSON.stringify(listaLimpia));
          }
        }
      }
    });
  } catch (e) {
    // Ignora claves de localStorage que no sean JSON
  }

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

  // ================= FUNCIÓN DE VUELO AL CARRITO =================
  function animarVueloAlCarrito(elementoOrigen) {
    const destinoCarrito = document.querySelector('.btn-carrito-flotante, #btn-carrito, .carrito-flotante');
    if (!elementoOrigen || !destinoCarrito) return;

    const rectOrigen = elementoOrigen.getBoundingClientRect();
    const rectDestino = destinoCarrito.getBoundingClientRect();

    const clon = document.createElement('img');
    clon.src = elementoOrigen.src || 'https://res.cloudinary.com/d1yp5lbi/image/upload/v1796429463/photo-1628840042765-356cda07504e.avif';
    clon.className = 'plato-volador';
    clon.style.left = `${rectOrigen.left + rectOrigen.width / 2 - 36}px`;
    clon.style.top = `${rectOrigen.top + rectOrigen.height / 2 - 36}px`;

    document.body.appendChild(clon);
    clon.getBoundingClientRect();

    const deltaX = (rectDestino.left + rectDestino.width / 2) - (rectOrigen.left + rectOrigen.width / 2);
    const deltaY = (rectDestino.top + rectDestino.height / 2) - (rectOrigen.top + rectOrigen.height / 2);

    clon.style.transform = `translate(${deltaX}px, ${deltaY}px) scale(0.25) rotate(180deg)`;
    clon.style.opacity = '0.2';

    setTimeout(() => {
      clon.remove();
      destinoCarrito.classList.remove('carrito-pulso');
      void destinoCarrito.offsetWidth;
      destinoCarrito.classList.add('carrito-pulso');
    }, 780);
  }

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

  // Abrir modal normal al tocar "Pedir" (ignorando los botones del constructor Mitad y Mitad)
  const botonesPedir = document.querySelectorAll('.menu-item .btn-pedir');
  botonesPedir.forEach(boton => {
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

  // Confirmar, animar vuelo y enviar al carrito
  btnConfirmar.addEventListener('click', () => {
    const tallaActiva = document.querySelector('.btn-talla.active strong');
    const tallaNombre = esPizza && tallaActiva ? tallaActiva.textContent : '';
    const { sumaExtras, nombresExtras } = obtenerExtrasSeleccionados();
    const precioUnitario = esPizza ? Math.round((precioBase * factorTalla) + sumaExtras) : precioBase;
    const extrasTexto = nombresExtras.length > 0 ? ` + ${nombresExtras.join(', ')}` : '';

    animarVueloAlCarrito(modalImg);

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

// ================= CONSTRUCTOR MITAD Y MITAD =================
// Genera una imagen circular partida en diagonal combinando ambas mitades
  function generarImagenMitadYMitad(imgElement1, imgElement2) {
    return new Promise((resolve) => {
      const size = 240;
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');

      const cargarImg = (src) => new Promise((res) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => res(img);
        img.onerror = () => res(null);
        img.src = src;
      });

      Promise.all([cargarImg(imgElement1.src), cargarImg(imgElement2.src)]).then(([im1, im2]) => {
        if (!im1 || !im2) {
          resolve(imgElement1.src); // Fallback si alguna falla
          return;
        }

        // Recorte circular general
        ctx.save();
        ctx.beginPath();
        ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
        ctx.clip();

        // Mitad superior izquierda (diagonal)
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(size, 0);
        ctx.lineTo(0, size);
        ctx.closePath();
        ctx.clip();
        ctx.drawImage(im1, 0, 0, size, size);
        ctx.restore();

        // Mitad inferior derecha (diagonal)
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(size, 0);
        ctx.lineTo(size, size);
        ctx.lineTo(0, size);
        ctx.closePath();
        ctx.clip();
        ctx.drawImage(im2, 0, 0, size, size);
        ctx.restore();

        // Línea divisoria diagonal dorada
        ctx.beginPath();
        ctx.moveTo(0, size);
        ctx.lineTo(size, 0);
        ctx.lineWidth = 6;
        ctx.strokeStyle = '#f2b705'; // --amarillo-mostaza
        ctx.stroke();

        ctx.restore();

        try {
          resolve(canvas.toDataURL('image/webp', 0.85));
        } catch (e) {
          resolve(imgElement1.src);
        }
      });
    });
  }
  const modalMitad = document.getElementById('modal-mitad');
  const btnAbrir = document.getElementById('btn-abrir-mitad');
  const btnCerrarMitad = document.getElementById('btn-cerrar-mitad');
  const select1 = document.getElementById('select-mitad-1');
  const select2 = document.getElementById('select-mitad-2');
  const imgIzq = document.getElementById('img-mitad-izq');
  const imgDer = document.getElementById('img-mitad-der');
  const precioTotalEl = document.getElementById('precio-mitad-total');
  const detallePorcionEl = document.getElementById('detalle-porcion-mitad');
  const botonesTallaMitad = document.querySelectorAll('.btn-talla-mitad');
  const checksExtrasMitad = document.querySelectorAll('.check-extra-mitad');
  const btnRestarMitad = document.getElementById('btn-restar-mitad');
  const btnSumarMitad = document.getElementById('btn-sumar-mitad');
  const cantidadMitadSpan = document.getElementById('cantidad-mitad-span');
  const btnAgregarMitad = document.getElementById('btn-agregar-mitad');

  if (modalMitad) {
    let factorTallaMitad = 1;
    let porcionesMitad = 4;
    let tallaNombreMitad = 'Personal';
    let cantidadMitad = 1;

    // 1. Poblar automáticamente los <select> leyendo las pizzas reales de tu menú
    const tarjetasPizzas = document.querySelectorAll('.menu-item[data-categoria="pizzas"]');
    if (tarjetasPizzas.length > 0 && select1 && select2) {
      select1.innerHTML = '';
      select2.innerHTML = '';

      tarjetasPizzas.forEach((tarjeta, index) => {
        const nombre = tarjeta.querySelector('h3')?.textContent.trim() || `Pizza ${index + 1}`;
        const precioTxt = tarjeta.querySelector('.precio-badge')?.textContent || '30000';
        const precioNum = parseInt(precioTxt.replace(/\D/g, ''), 10) || 30000;
        const imgSrc = tarjeta.querySelector('img')?.src || '';

        const textoOpcion = `${nombre} (${formatearPesos(precioNum)})`;

        const optA = new Option(textoOpcion, nombre);
        optA.dataset.precio = precioNum;
        optA.dataset.img = imgSrc;

        const optB = new Option(textoOpcion, nombre);
        optB.dataset.precio = precioNum;
        optB.dataset.img = imgSrc;

        select1.add(optA);
        select2.add(optB);
      });

      if (select2.options.length > 1) {
        select2.selectedIndex = 1;
      }
    }

    // 2. Recalcular imagen, talla, extras, porciones y total
    function actualizarVistaMitades() {
      const opt1 = select1.options[select1.selectedIndex];
      const opt2 = select2.options[select2.selectedIndex];

      imgIzq.src = opt1.dataset.img;
      imgDer.src = opt2.dataset.img;

      const p1 = Number(opt1.dataset.precio) || 0;
      const p2 = Number(opt2.dataset.precio) || 0;
      const precioBaseMayor = Math.max(p1, p2);

      let sumaExtras = 0;
      let nombresExtras = [];
      checksExtrasMitad.forEach(chk => {
        if (chk.checked) {
          sumaExtras += parseInt(chk.dataset.precio, 10) || 0;
          nombresExtras.push(chk.value);
        }
      });

      const precioUnitario = Math.round((precioBaseMayor * factorTallaMitad) + sumaExtras);
      const totalFinal = precioUnitario * cantidadMitad;
      const valorPorPorcion = precioUnitario / porcionesMitad;

      precioTotalEl.textContent = formatearPesos(totalFinal);
      if (detallePorcionEl) {
        detallePorcionEl.textContent = `${porcionesMitad} porciones • ${formatearPesos(valorPorPorcion)} c/u`;
      }

      return {
        sabor1: opt1.value,
        sabor2: opt2.value,
        talla: tallaNombreMitad,
        extras: nombresExtras,
        precioUnitario: precioUnitario,
        cantidad: cantidadMitad,
        imagen: opt1.dataset.img
      };
    }

    // Cambio de talla
    botonesTallaMitad.forEach(btn => {
      btn.addEventListener('click', () => {
        botonesTallaMitad.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        factorTallaMitad = parseFloat(btn.dataset.factor) || 1;
        porcionesMitad = parseInt(btn.dataset.porciones, 10) || 4;
        tallaNombreMitad = btn.querySelector('strong')?.textContent.trim() || 'Personal';
        actualizarVistaMitades();
      });
    });

    // Cambio de extras
    checksExtrasMitad.forEach(chk => chk.addEventListener('change', actualizarVistaMitades));

    // Cantidad + y -
    btnSumarMitad?.addEventListener('click', () => {
      cantidadMitad++;
      cantidadMitadSpan.textContent = cantidadMitad;
      actualizarVistaMitades();
    });

    btnRestarMitad?.addEventListener('click', () => {
      if (cantidadMitad > 1) {
        cantidadMitad--;
        cantidadMitadSpan.textContent = cantidadMitad;
        actualizarVistaMitades();
      }
    });

    // Abrir y reiniciar estado
    btnAbrir?.addEventListener('click', () => {
      cantidadMitad = 1;
      cantidadMitadSpan.textContent = '1';
      factorTallaMitad = 1;
      porcionesMitad = 4;
      tallaNombreMitad = botonesTallaMitad[0]?.querySelector('strong')?.textContent.trim() || 'Personal';

      botonesTallaMitad.forEach(b => b.classList.remove('active'));
      if (botonesTallaMitad[0]) botonesTallaMitad[0].classList.add('active');
      checksExtrasMitad.forEach(chk => chk.checked = false);

      actualizarVistaMitades();
      modalMitad.classList.add('activo');
    });

    btnCerrarMitad?.addEventListener('click', () => modalMitad.classList.remove('activo'));
    modalMitad.addEventListener('click', (e) => {
      if (e.target === modalMitad) modalMitad.classList.remove('activo');
    });

    select1?.addEventListener('change', actualizarVistaMitades);
    select2?.addEventListener('change', actualizarVistaMitades);

// Enviar al carrito con la imagen combinada real en diagonal
    btnAgregarMitad?.addEventListener('click', async () => {
      const pizza = actualizarVistaMitades();
      const extrasTexto = pizza.extras.length > 0 ? ` + ${pizza.extras.join(', ')}` : '';
      const imagenCombinada = await generarImagenMitadYMitad(imgIzq, imgDer);

      // Vuela la imagen ya partida en diagonal hacia el carrito
      const imgVuelo = new Image();
      imgVuelo.src = imagenCombinada;
      const rectPreview = document.getElementById('preview-pizza-doble')?.getBoundingClientRect();
      if (rectPreview) {
        animarVueloAlCarrito({
          src: imagenCombinada,
          getBoundingClientRect: () => rectPreview
        });
      }

      if (typeof window.agregarAlCarrito === 'function') {
        window.agregarAlCarrito({
          id: `Mitad-${pizza.sabor1}-${pizza.sabor2}-${pizza.talla}-${pizza.extras.join('-')}`,
          nombre: `Pizza Mitad y Mitad (${pizza.talla})`,
          talla: `${pizza.sabor1} / ${pizza.sabor2}${extrasTexto}`,
          precio: pizza.precioUnitario,
          cantidad: pizza.cantidad,
          imagen: imagenCombinada
        });
      }

      setTimeout(() => {
        modalMitad.classList.remove('activo');
      }, 250);
    });
  }
});