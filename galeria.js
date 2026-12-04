/* Visor de fotos de la galería (sin librerías).
   - Sin JavaScript, cada miniatura abre su foto grande (enlace normal).
   - Con JavaScript, la foto grande se abre en un diálogo modal accesible:
     el foco entra y no sale mientras está abierto, y vuelve a la miniatura al cerrar.
   - Teclado: Esc cierra, flechas izquierda/derecha cambian de foto.
   - Móvil: deslizar para cambiar de foto; tocar fuera de la foto cierra. */
(function () {
  'use strict';

  var enlaces = Array.prototype.slice.call(document.querySelectorAll('.galeria a'));
  if (!enlaces.length || typeof HTMLDialogElement !== 'function') return;

  // Textos en el idioma de la página (español o inglés).
  var ingles = (document.documentElement.lang || '').indexOf('en') === 0;
  var txt = ingles
    ? { titulo: 'Enlarged photo', cerrar: 'Close', anterior: 'Previous photo', siguiente: 'Next photo', foto: 'Photo', de: 'of' }
    : { titulo: 'Foto ampliada', cerrar: 'Cerrar', anterior: 'Foto anterior', siguiente: 'Foto siguiente', foto: 'Foto', de: 'de' };

  var total = enlaces.length;
  var actual = 0;

  var visor = document.createElement('dialog');
  visor.className = 'visor';
  visor.setAttribute('role', 'dialog');
  visor.setAttribute('aria-modal', 'true');
  visor.setAttribute('aria-labelledby', 'visor-titulo');
  visor.innerHTML =
    '<h2 id="visor-titulo" class="oculto">' + txt.titulo + '</h2>' +
    '<figure class="visor-figura">' +
      '<img class="visor-imagen" alt="">' +
      '<figcaption class="visor-contador"></figcaption>' +
    '</figure>' +
    '<p class="oculto visor-anuncio" aria-live="polite"></p>' +
    '<button type="button" class="visor-boton visor-cerrar" aria-label="' + txt.cerrar + '">' +
      '<span aria-hidden="true">×</span></button>' +
    '<button type="button" class="visor-boton visor-anterior" aria-label="' + txt.anterior + '">' +
      '<span aria-hidden="true">‹</span></button>' +
    '<button type="button" class="visor-boton visor-siguiente" aria-label="' + txt.siguiente + '">' +
      '<span aria-hidden="true">›</span></button>';
  document.body.appendChild(visor);

  var figura = visor.querySelector('.visor-figura');
  var imagen = visor.querySelector('.visor-imagen');
  var contador = visor.querySelector('.visor-contador');
  var anuncio = visor.querySelector('.visor-anuncio');
  var botonCerrar = visor.querySelector('.visor-cerrar');
  var botonAnterior = visor.querySelector('.visor-anterior');
  var botonSiguiente = visor.querySelector('.visor-siguiente');
  var botones = [botonCerrar, botonAnterior, botonSiguiente];

  function mostrar(indice) {
    actual = (indice + total) % total;
    var enlace = enlaces[actual];
    var miniatura = enlace.querySelector('img');
    imagen.src = enlace.getAttribute('href');
    imagen.alt = miniatura ? miniatura.alt : '';
    contador.textContent = txt.foto + ' ' + (actual + 1) + ' ' + txt.de + ' ' + total;
    anuncio.textContent = contador.textContent + '. ' + imagen.alt;
  }

  function abrir(indice) {
    mostrar(indice);
    // La miniatura queda como elemento de origen del diálogo.
    enlaces[indice].focus({ preventScroll: true });
    if (!visor.open) visor.showModal();
    document.documentElement.classList.add('visor-abierto');
    botonCerrar.focus();
  }

  // Devuelve el foco a la miniatura de la última foto vista (con desplazamiento
  // para que se vea en pantalla).
  function devolverFoco() {
    enlaces[actual].focus();
  }

  function cerrar() {
    if (!visor.open) return;
    visor.close();
    devolverFoco();
  }

  // Al cerrarse (por botón, Esc, toque fuera…), el foco vuelve a la miniatura.
  visor.addEventListener('close', function () {
    if (visor.open) return; // se volvió a abrir antes de que llegara este evento
    document.documentElement.classList.remove('visor-abierto');
    devolverFoco();
  });

  enlaces.forEach(function (enlace, indice) {
    enlace.addEventListener('click', function (evento) {
      // Ctrl/Cmd/Mayús + clic: abrir la foto en otra pestaña, como un enlace normal.
      if (evento.button !== 0 || evento.metaKey || evento.ctrlKey || evento.shiftKey || evento.altKey) return;
      evento.preventDefault();
      abrir(indice);
    });
  });

  botonCerrar.addEventListener('click', cerrar);
  botonAnterior.addEventListener('click', function () { mostrar(actual - 1); });
  botonSiguiente.addEventListener('click', function () { mostrar(actual + 1); });

  // Tocar o hacer clic fuera de la foto cierra el visor.
  visor.addEventListener('click', function (evento) {
    if (evento.target === visor || evento.target === figura) cerrar();
  });

  visor.addEventListener('keydown', function (evento) {
    if (evento.key === 'Escape') {
      evento.preventDefault();
      cerrar();
    } else if (evento.key === 'ArrowLeft') {
      evento.preventDefault();
      mostrar(actual - 1);
    } else if (evento.key === 'ArrowRight') {
      evento.preventDefault();
      mostrar(actual + 1);
    } else if (evento.key === 'Tab') {
      // El foco no sale del visor mientras está abierto.
      var posicion = botones.indexOf(document.activeElement);
      var siguiente = evento.shiftKey ? posicion - 1 : posicion + 1;
      if (posicion === -1) siguiente = evento.shiftKey ? botones.length - 1 : 0;
      evento.preventDefault();
      botones[(siguiente + botones.length) % botones.length].focus();
    }
  });

  // Deslizar en el móvil.
  var inicioX = null;
  var inicioY = null;
  visor.addEventListener('touchstart', function (evento) {
    if (evento.touches.length !== 1) { inicioX = null; return; }
    inicioX = evento.touches[0].clientX;
    inicioY = evento.touches[0].clientY;
  }, { passive: true });

  visor.addEventListener('touchend', function (evento) {
    if (inicioX === null) return;
    var dx = evento.changedTouches[0].clientX - inicioX;
    var dy = evento.changedTouches[0].clientY - inicioY;
    inicioX = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
      mostrar(dx < 0 ? actual + 1 : actual - 1);
    }
  }, { passive: true });
})();
