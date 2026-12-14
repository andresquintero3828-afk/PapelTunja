// HU-03 y HU-04: subtotales, total y persistencia local.
const claveCarrito = 'papeltunja-carrito';
// Migrar el carrito de la versión anterior si todavía existe en esta sesión.
try {
  if (localStorage.getItem(claveCarrito) === null && sessionStorage.getItem(claveCarrito) !== null) {
    localStorage.setItem(claveCarrito, sessionStorage.getItem(claveCarrito));
  }
  sessionStorage.removeItem(claveCarrito);
} catch (e) { console.warn('No fue posible migrar el carrito.', e); }
function leerCarrito() {
  try { const datos = JSON.parse(localStorage.getItem(claveCarrito) || '[]'); return Array.isArray(datos) ? datos.filter(x => productos.some(p => p.id === x.id && p.disponible) && Number.isInteger(x.cantidad) && x.cantidad >= 1 && x.cantidad <= 99) : []; } catch { return []; }
}
function guardarCarrito(lista) { localStorage.setItem(claveCarrito, JSON.stringify(lista)); }
function agregarCarrito(id, cantidad) {
  const p = productos.find(p => p.id === id && p.disponible);
  if (!p || !Number.isInteger(cantidad) || cantidad < 1 || cantidad > 99) return;
  const lista = leerCarrito(); const item = lista.find(x => x.id === id);
  if (item && item.cantidad + cantidad > 99) { alert('Máximo 99 unidades por producto.'); return; }
  if (item) item.cantidad += cantidad; else lista.push({id, cantidad});
  guardarCarrito(lista); alert(p.nombre + ' agregado al carrito.');
}
function cambiarCantidad(id, cantidad) {
  const lista = leerCarrito(); const item = lista.find(x => x.id === id);
  if (!item || !Number.isInteger(cantidad) || cantidad < 1 || cantidad > 99) { alert('Ingresa una cantidad entre 1 y 99.'); mostrarCarrito(); return; }
  item.cantidad = cantidad; guardarCarrito(lista); mostrarCarrito();
}
function eliminarProducto(id) { guardarCarrito(leerCarrito().filter(x => x.id !== id)); mostrarCarrito(); }
function vaciarCarrito() { if (confirm("¿Deseas vaciar el carrito?")) { guardarCarrito([]); mostrarCarrito(); } }
function mostrarCarrito() {
  const cont = document.getElementById('listaCarrito'); if (!cont) return;
  const lista = leerCarrito();
  if (!lista.length) { cont.innerHTML = '<p>Tu carrito está vacío.</p>'; return; }
  cont.innerHTML = '<table class="table align-middle"><thead><tr><th>Producto</th><th>Precio unitario</th><th>Cantidad</th><th>Subtotal</th><th>Acción</th></tr></thead><tbody>' + lista.map(x => { const p = productos.find(p => p.id === x.id); return `<tr><td>${p.nombre}</td><td>${dinero(p.precio)}</td><td><input class="form-control" style="width:90px" type="number" min="1" max="99" value="${x.cantidad}" aria-label="Cantidad de ${p.nombre}" onchange="cambiarCantidad(${p.id},Number(this.value))"></td><td>${dinero(p.precio*x.cantidad)}</td><td><button class="btn btn-outline-danger" onclick="eliminarProducto(${p.id})">Eliminar</button></td></tr>`; }).join('') + '</tbody></table>';
  const total = lista.reduce((sum, x) => sum + productos.find(p => p.id === x.id).precio * x.cantidad, 0);
  cont.innerHTML += `<div class="d-flex flex-wrap justify-content-between align-items-center gap-3"><button class="btn btn-outline-danger" onclick="vaciarCarrito()">Vaciar carrito</button><h2>Total estimado: ${dinero(total)}</h2><button class="btn btn-primary" onclick="generarCotizacion()">Generar cotización</button></div><div id="vistaCotizacion" class="mt-3"></div>`;
}
mostrarCarrito();

function generarCotizacion() {
  const lista = leerCarrito(); if (!lista.length) return;
  let total = 0;
  const lineas = lista.map(x => { const p = productos.find(p => p.id === x.id); const subtotal = p.precio*x.cantidad; total += subtotal; return `${p.nombre} x ${x.cantidad} | Unitario: ${dinero(p.precio)} | Subtotal: ${dinero(subtotal)}`; });
  const mensaje = ['Hola PapelTunja, solicito una cotización:', ...lineas, `Total estimado: ${dinero(total)}`].join('\n');
  const vista = document.getElementById('vistaCotizacion');
  vista.innerHTML = '<h3>Vista previa de la cotización</h3><textarea id="mensajeCotizacion" class="form-control mb-2" rows="7" readonly aria-label="Mensaje de cotización"></textarea><a id="compartirCotizacion" class="btn btn-success" target="_blank" rel="noopener noreferrer">Compartir por WhatsApp</a><p class="small mt-2">Demostración académica: selecciona el destinatario. No se envía automáticamente.</p>';
  document.getElementById('mensajeCotizacion').value = mensaje;
  document.getElementById('compartirCotizacion').href = 'https://wa.me/?text=' + encodeURIComponent(mensaje);
}
