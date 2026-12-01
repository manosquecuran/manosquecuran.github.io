// ============================================
// FILTROS DE PRODUCTOS POR CATEGORÍA
// ============================================
const botonesFiltro = document.querySelectorAll('.filtro');
const productos = document.querySelectorAll('.producto');
const sinProductos = document.getElementById('sinProductos');

botonesFiltro.forEach(boton => {
  boton.addEventListener('click', () => {

    // 1. Quitar "activo" de todos los botones
    botonesFiltro.forEach(b => b.classList.remove('activo'));
    boton.classList.add('activo');

    // 2. Obtener la categoría seleccionada
    const categoria = boton.dataset.categoria;
    let visibles = 0;

    // 3. Mostrar/ocultar productos
    productos.forEach(producto => {
      if (categoria === 'todos' || producto.dataset.categoria === categoria) {
        producto.classList.remove('oculto');
        visibles++;
      } else {
        producto.classList.add('oculto');
      }
    });

    // 4. Mostrar mensaje si no hay productos
    sinProductos.style.display = visibles === 0 ? 'block' : 'none';
  });
});