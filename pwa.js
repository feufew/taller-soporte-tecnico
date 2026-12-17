/* Instalar el taller como aplicación (PC y celular) */
(function () {
  'use strict';
  if (!/^https?:$/.test(location.protocol)) return;   // en un archivo abierto con doble clic no aplica

  if ('serviceWorker' in navigator) {
    addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }

  let pedido = null;
  const esApp = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const esIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (esApp) document.documentElement.classList.add('pwa-app');

  addEventListener('beforeinstallprompt', e => { e.preventDefault(); pedido = e; });
  addEventListener('appinstalled', () => {
    pedido = null;
    aviso('✅ <b>¡Listo!</b> El taller quedó instalado. Búscalo con su ícono en el escritorio, en el menú Inicio o en la pantalla de inicio del celular.');
  });

  document.addEventListener('click', async e => {
    const b = e.target.closest('.pwa-inst');
    if (!b) return;
    e.preventDefault();
    if (esApp) { aviso('Ya estás usando el taller como aplicación. 👍'); return; }
    if (pedido) { pedido.prompt(); try { await pedido.userChoice; } catch (_) {} pedido = null; return; }
    if (esIOS) {
      aviso('<b>En iPhone o iPad:</b><br>1. Abre esta página en <b>Safari</b>.<br>2. Toca el botón <b>Compartir</b> (el cuadrado con la flecha ↑).<br>3. Elige <b>«Agregar a inicio»</b> y luego <b>Agregar</b>.');
    } else {
      aviso('<b>Para instalarlo:</b><br>• <b>En la PC</b> (Chrome o Edge): toca el ícono de instalar <b>⊕</b> a la derecha de la barra de direcciones, o el menú <b>⋮</b> → <b>«Instalar Taller Soporte»</b>.<br>• <b>En Android</b> (Chrome): menú <b>⋮</b> → <b>«Instalar aplicación»</b> o <b>«Agregar a la pantalla principal»</b>.<br><br>Si ya lo instalaste, búscalo con su ícono.');
    }
  });

  function aviso(html) {
    let d = document.getElementById('pwa-aviso');
    if (!d) { d = document.createElement('div'); d.id = 'pwa-aviso'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); document.body.appendChild(d); }
    d.innerHTML = '<div class="pwa-card"><img src="logo.svg" alt="" width="64" height="64"><p>' + html + '</p><button type="button">Entendido</button></div>';
    d.hidden = false;
    const cerrar = () => { d.hidden = true; };
    d.querySelector('button').onclick = cerrar;
    d.onclick = ev => { if (ev.target === d) cerrar(); };
    d.querySelector('button').focus();
  }

  const s = document.createElement('style');
  s.textContent =
    '#pwa-aviso{position:fixed;inset:0;z-index:9999;display:grid;place-items:center;padding:1em;background:rgba(5,8,15,.75);font:16px/1.55 system-ui,-apple-system,"Segoe UI",sans-serif}' +
    '#pwa-aviso[hidden]{display:none}' +
    '#pwa-aviso .pwa-card{max-width:27em;background:#111A2C;border:1px solid #22304D;border-radius:16px;padding:1.4em 1.5em;color:#E8EDF6;text-align:left;box-shadow:0 24px 60px rgba(0,0,0,.5)}' +
    '#pwa-aviso img{display:block;margin:0 auto .6em}' +
    '#pwa-aviso b{color:#FFD36E}' +
    '#pwa-aviso button{display:block;margin:1.1em auto 0;padding:.6em 1.6em;border:0;border-radius:10px;background:linear-gradient(180deg,#FFE3A3,#F2A93B);color:#1A1205;font-weight:700;font-size:1em;cursor:pointer}' +
    '#pwa-aviso button:focus-visible{outline:3px solid #4CC9F0;outline-offset:3px}' +
    '.pwa-app .pwa-inst{display:none!important}';
  document.head.appendChild(s);
})();
