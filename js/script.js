// ============================================
// 1. MENÚ RESPONSIVO (hamburguesa)
// ============================================
const menuBtn = document.getElementById('menuBtn');
const menu = document.getElementById('menu');

if (menuBtn && menu) {
  menuBtn.addEventListener('click', () => {
    menu.classList.toggle('abierto');
  });
}

// ============================================
// 2. FORMULARIO DE CONTACTO (Envía a WhatsApp)
// ============================================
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

    const texto = `Hola, soy ${nombre}. ${mensaje}`;
    
    window.open(`https://wa.me/529511819874?text=${encodeURIComponent(texto)}`, '_blank');

    respuesta.style.color = '#4a7c59';
    respuesta.textContent = `¡Gracias, ${nombre}! Te estamos redirigiendo a WhatsApp.`;
    
    formulario.reset();
  });
}

// ============================================
// 3. CERRAR MENÚ AL HACER CLIC EN UN ENLACE (móvil)
// ============================================
document.querySelectorAll('.menu a').forEach(enlace => {
  enlace.addEventListener('click', () => {
    if (menu) menu.classList.remove('abierto');
  });
});

// ============================================
// 4. SISTEMA DE RESERVAS CON BLOQUEO Y PAGO
// ============================================
const modal = document.getElementById("modalReserva");
const cerrarModal = document.getElementById("cerrarModal");
const servicioSeleccionadoTexto = document.getElementById("servicioSeleccionado");
const gridHorarios = document.getElementById("horarios");
const inputDia = document.getElementById("diaReserva");
const mensajeError = document.getElementById("mensajeError");
const btnPagar = document.getElementById("btnPagar");

// ¡AQUÍ PONES TU URL DE SHEET.BEST!
const URL_BASE_DATOS = "https://api.sheetbest.com/sheets/34209157-3bf5-4e05-a321-b7709d73974c"; 

// ¡AQUÍ PONES TU LINK DE PAGO DE MERCADO PAGO!
const LINK_PAGO = "https://mpago.la/254TvM4";

let horaElegida = null;
let servicioElegido = "";

// 1. Configurar el calendario (Desde hoy hasta 6 meses)
const hoy = new Date();
const maxFecha = new Date();
maxFecha.setMonth(hoy.getMonth() + 6); 
inputDia.min = hoy.toISOString().split("T")[0];
inputDia.max = maxFecha.toISOString().split("T")[0];
inputDia.value = hoy.toISOString().split("T")[0];

// 2. Abrir Modal
document.querySelectorAll('.btn-servicio').forEach(boton => {
  boton.addEventListener('click', (e) => {
    e.preventDefault(); 
    const tarjeta = boton.closest('.servicio-contenido');
    servicioElegido = tarjeta.querySelector('h2').innerText;
    
    servicioSeleccionadoTexto.innerText = "Servicio: " + servicioElegido;
    modal.classList.add("mostrar");
    mensajeError.style.display = "none";
    horaElegida = null;
    generarHorarios();
  });
});

// 3. Generar Horarios consultando la Base de Datos
function generarHorarios() {
  gridHorarios.innerHTML = "<p style='font-size:0.9rem; width:100%; text-align:center;'>Buscando disponibilidad...</p>"; 
  
  const diaSeleccionado = inputDia.value;
  if (!diaSeleccionado) return;

  // Consultamos las reservas existentes en Sheet.best
  fetch(URL_BASE_DATOS)
    .then(res => res.json())
    .then(reservas => {
      gridHorarios.innerHTML = ""; 
      
      // Filtrar las horas ocupadas para ESE día
      const horasOcupadas = reservas
        .filter(r => r.Dia === diaSeleccionado)
        .map(r => r.Hora);

      // Horarios de 9:00 a 21:00
      const horasPosibles = [
        "09:00", "10:00", "11:00", "12:00", "13:00", 
        "14:00", "15:00", "16:00", "17:00", "18:00", 
        "19:00", "20:00", "21:00"
      ];
      
      horasPosibles.forEach(hora => {
        const btn = document.createElement("button");
        btn.classList.add("hora-btn");
        btn.innerText = hora;
        
        // Si la hora ya está en la base de datos, se bloquea
        if (horasOcupadas.includes(hora)) {
          btn.classList.add("ocupado");
          btn.disabled = true;
          btn.title = "Horario no disponible";
        } else {
          btn.addEventListener("click", () => {
            document.querySelectorAll(".hora-btn").forEach(b => b.classList.remove("seleccionado"));
            btn.classList.add("seleccionado");
            horaElegida = hora;
          });
        }
        gridHorarios.appendChild(btn);
      });
    })
    .catch(err => {
      gridHorarios.innerHTML = "<p style='color:red; text-align:center;'>Error al cargar horarios.</p>";
    });
}

// Escuchar cuando cambia el día para recargar horarios
inputDia.addEventListener('change', generarHorarios);

// 4. Cerrar Modal
cerrarModal.addEventListener("click", () => modal.classList.remove("mostrar"));
window.addEventListener("click", (e) => { if (e.target === modal) modal.classList.remove("mostrar"); });

// 5. Botón de Pago y Guardado
btnPagar.addEventListener("click", () => {
  const nombre = document.getElementById("nombreReserva").value.trim();
  const telefono = document.getElementById("telefonoReserva").value.trim();
  const dia = inputDia.value;

  if (nombre === "" || telefono === "" || !horaElegida) {
    mensajeError.style.display = "block";
    mensajeError.innerText = "Por favor llena tu nombre, teléfono y elige una hora.";
    return;
  }

  const datosReserva = {
    Nombre: nombre,
    Telefono: telefono,
    Servicio: servicioElegido,
    Dia: dia,
    Hora: horaElegida
  };

  btnPagar.innerText = "Guardando reserva...";
  btnPagar.disabled = true;

  // Guardamos en Google Sheets
  fetch(URL_BASE_DATOS, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(datosReserva)
  })
  .then(res => {
    if (res.ok) {
      // Redirigir a Mercado Pago
      window.location.href = LINK_PAGO;
    } else {
      throw new Error("Error");
    }
  })
  .catch(err => {
    mensajeError.style.display = "block";
    mensajeError.innerText = "Hubo un error. Por favor intenta de nuevo.";
    btnPagar.innerText = "Pagar Anticipo (10%) y Reservar";
    btnPagar.disabled = false;
  });
});

// 5. Botón de Pago y Guardado (CON VALIDACIONES Y LIMPIEZA)
btnPagar.addEventListener("click", () => {
  const nombre = document.getElementById("nombreReserva").value.trim();
  const telefono = document.getElementById("telefonoReserva").value.trim();
  const dia = inputDia.value;

  // --- 1. VALIDACIÓN DEL NOMBRE ---
  // Verifica que tenga al menos 2 palabras (ej. "Ana López")
  const palabrasNombre = nombre.split(" ");
  if (nombre === "" || palabrasNombre.length < 2) {
    mensajeError.style.display = "block";
    mensajeError.innerText = "Por favor ingresa tu nombre y apellido completos.";
    return;
  }

  // --- 2. VALIDACIÓN DEL TELÉFONO ---
  // Verifica que sean exactamente 10 dígitos numéricos (ej. 9511234567)
  const soloNumeros = /^[0-9]{10}$/;
  if (!soloNumeros.test(telefono)) {
    mensajeError.style.display = "block";
    mensajeError.innerText = "El teléfono debe tener exactamente 10 números (sin espacios ni guiones).";
    return;
  }

  // --- 3. VALIDACIÓN DE LA HORA ---
  if (!horaElegida) {
    mensajeError.style.display = "block";
    mensajeError.innerText = "Por favor selecciona un horario disponible.";
    return;
  }

  // Si pasa todas las validaciones, ocultamos el mensaje de error
  mensajeError.style.display = "none";

  const datosReserva = {
    Nombre: nombre,
    Telefono: telefono,
    Servicio: servicioElegido,
    Dia: dia,
    Hora: horaElegida
  };

  btnPagar.innerText = "Guardando reserva...";
  btnPagar.disabled = true;

  // Guardamos en Google Sheets
  fetch(URL_BASE_DATOS, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(datosReserva)
  })
  .then(res => {
    if (res.ok) {
      // --- 4. LIMPIAR EL FORMULARIO ANTES DE IR A PAGAR ---
      document.getElementById("nombreReserva").value = "";
      document.getElementById("telefonoReserva").value = "";
      // Volvemos a poner la fecha de hoy
      inputDia.value = hoy.toISOString().split("T")[0]; 
      horaElegida = null; // Reiniciamos la hora elegida
      
      // Redirigir a Mercado Pago
      window.location.href = LINK_PAGO;
    } else {
      throw new Error("Error");
    }
  })
  .catch(err => {
    mensajeError.style.display = "block";
    mensajeError.innerText = "Hubo un error. Por favor intenta de nuevo.";
    btnPagar.innerText = "Pagar Anticipo (10%) y Reservar";
    btnPagar.disabled = false;
  });
});
