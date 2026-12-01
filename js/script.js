const menuBtn = document.getElementById('menuBtn');
const menu = document.getElementById('menu');

if (menuBtn && menu) {
  menuBtn.addEventListener('click', () => {
    menu.classList.toggle('abierto');
  });
}


const formulario = document.getElementById('formulario');
const respuesta = document.getElementById('respuesta');

if (formulario) {
  formulario.addEventListener('submit', (e) => {
    e.preventDefault(); 

    const nombre = formulario.nombre.value.trim();
    const mensaje = formulario.mensaje.value.trim();


    if (nombre === '' || mensaje === '') {
      respuesta.style.color = 'red';
      respuesta.textContent = 'Por favor completa todos los campos.';
      return;
    }

    const texto = `Hola, soy ${nombre}. Mensaje: ${mensaje}`;
    
    window.open(`https://wa.me/529511819874?text=${encodeURIComponent(texto)}`, '_blank');


    respuesta.style.color = '#4a7c59';
    respuesta.textContent = `¡Gracias, ${nombre}! Te estamos redirigiendo a WhatsApp.`;
    

    formulario.reset();
  });
}

document.querySelectorAll('.menu a').forEach(enlace => {
  enlace.addEventListener('click', () => {
    if (menu) menu.classList.remove('abierto');
  });
});