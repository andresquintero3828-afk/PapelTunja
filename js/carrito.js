// HU-01 y HU-02: carrito temporal durante la sesión de navegación.
const claveCarrito = 'papeltunja-carrito';
function leerCarrito() {
  try { const datos = JSON.parse(sessionStorage.getItem(claveCarrito) || '[]'); return Array.isArray(datos) ? datos.filter(x => productos.some(p => p.id === x.id && p.disponible) && Number.isInteger(x.cantidad) && x.cantidad >= 1 && x.cantidad <= 99) : []; } catch { return []; }
}
function guardarCarrito(lista) { sessionStorage.setItem(claveCarrito, JSON.stringify(lista)); }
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
function mostrarCarrito() {
  const cont = document.getElementById('listaCarrito'); if (!cont) return;
  const lista = leerCarrito();
  if (!lista.length) { cont.innerHTML = '<p>Tu carrito está vacío.</p>'; return; }
  cont.innerHTML = '<table class="table align-middle"><thead><tr><th>Producto</th><th>Precio unitario</th><th>Cantidad</th><th>Acción</th></tr></thead><tbody>' + lista.map(x => { const p = productos.find(p => p.id === x.id); return `<tr><td>${p.nombre}</td><td>${dinero(p.precio)}</td><td><input class="form-control" style="width:90px" type="number" min="1" max="99" value="${x.cantidad}" aria-label="Cantidad de ${p.nombre}" onchange="cambiarCantidad(${p.id},Number(this.value))"></td><td><button class="btn btn-outline-danger" onclick="eliminarProducto(${p.id})">Eliminar</button></td></tr>`; }).join('') + '</tbody></table>';
}
mostrarCarrito();
