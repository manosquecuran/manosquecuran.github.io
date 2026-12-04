 // ============================================
// 1. MENÚ RESPONSIVO
// ============================================
const menuBtn = document.getElementById('menuBtn');
const menu = document.getElementById('menu');
if (menuBtn && menu) {
  menuBtn.addEventListener('click', () => { menu.classList.toggle('abierto'); });
}

// ============================================
// 2. FORMULARIO DE CONTACTO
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

document.querySelectorAll('.menu a').forEach(enlace => {
  enlace.addEventListener('click', () => { if (menu) menu.classList.remove('abierto'); });
});

// ============================================
// 4. SISTEMA DE RESERVAS (Solo si existe el modal)
// ============================================
const modalReserva = document.getElementById("modalReserva");
if (modalReserva) {
  const cerrarModal = document.getElementById("cerrarModal");
  const servicioSeleccionadoTexto = document.getElementById("servicioSeleccionado");
  const gridHorarios = document.getElementById("horarios");
  const inputDia = document.getElementById("diaReserva");
  const mensajeError = document.getElementById("mensajeError");
  const btnPagar = document.getElementById("btnPagar");
  const URL_BASE_DATOS = "https://api.sheetbest.com/sheets/34209157-3bf5-4e05-a321-b7709d73974c"; 
  const LINK_PAGO = "https://mpago.la/254TvM4";

  let horaElegida = null;
  let servicioElegido = "";

  const hoy = new Date();
  const maxFecha = new Date();
  maxFecha.setMonth(hoy.getMonth() + 6); 
  inputDia.min = hoy.toISOString().split("T")[0];
  inputDia.max = maxFecha.toISOString().split("T")[0];
  inputDia.value = hoy.toISOString().split("T")[0];

  document.querySelectorAll('.btn-servicio').forEach(boton => {
    boton.addEventListener('click', (e) => {
      e.preventDefault(); 
      const tarjeta = boton.closest('.servicio-contenido');
      servicioElegido = tarjeta.querySelector('h2').innerText;
      servicioSeleccionadoTexto.innerText = "Servicio: " + servicioElegido;
      modalReserva.classList.add("mostrar");
      mensajeError.style.display = "none";
      horaElegida = null;
      generarHorarios();
    });
  });

  function generarHorarios() {
    gridHorarios.innerHTML = "<p style='font-size:0.9rem; width:100%; text-align:center;'>Buscando disponibilidad...</p>"; 
    const diaSeleccionado = inputDia.value;
    if (!diaSeleccionado) return;

    fetch(URL_BASE_DATOS)
      .then(res => res.json())
      .then(reservas => {
        gridHorarios.innerHTML = ""; 
        const horasOcupadas = reservas.filter(r => r.Dia === diaSeleccionado).map(r => r.Hora);
        const horasPosibles = ["09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00", "20:00", "21:00"];
        
        horasPosibles.forEach(hora => {
          const btn = document.createElement("button");
          btn.classList.add("hora-btn");
          btn.innerText = hora;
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

  inputDia.addEventListener('change', generarHorarios);
  cerrarModal.addEventListener("click", () => modalReserva.classList.remove("mostrar"));
  window.addEventListener("click", (e) => { if (e.target === modalReserva) modalReserva.classList.remove("mostrar"); });

  btnPagar.addEventListener("click", () => {
    const nombre = document.getElementById("nombreReserva").value.trim().replace(/\s+/g, ' ');
    const telefono = document.getElementById("telefonoReserva").value.trim().replace(/\s/g, ''); 
    const dia = inputDia.value;

    if (nombre === "" || nombre.split(" ").length < 2) {
      mensajeError.style.display = "block"; mensajeError.innerText = "Ingresa tu nombre completo."; mensajeError.style.color = "red"; return; 
    }
    if (!/^[0-9]{10}$/.test(telefono)) {
      mensajeError.style.display = "block"; mensajeError.innerText = "El teléfono debe tener 10 números."; mensajeError.style.color = "red"; return; 
    }
    if (!horaElegida) {
      mensajeError.style.display = "block"; mensajeError.innerText = "Selecciona un horario."; mensajeError.style.color = "red"; return; 
    }

    mensajeError.style.display = "none";
    btnPagar.innerText = "Guardando..."; btnPagar.disabled = true;

    fetch(URL_BASE_DATOS, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ Nombre: nombre, Telefono: telefono, Servicio: servicioElegido, Dia: dia, Hora: horaElegida })
    })
    .then(res => {
      if (res.ok) {
        document.getElementById("nombreReserva").value = "";
        document.getElementById("telefonoReserva").value = "";
        inputDia.value = hoy.toISOString().split("T")[0]; 
        horaElegida = null; 
        window.location.href = LINK_PAGO;
      } else { throw new Error("Error"); }
    })
    .catch(err => {
      mensajeError.style.display = "block"; mensajeError.style.color = "red";
      mensajeError.innerText = "Hubo un error. Intenta de nuevo.";
      btnPagar.innerText = "Pagar Anticipo (10%) y Reservar"; btnPagar.disabled = false;
    });
  });
}

// ============================================
// 9. AVISO DE COOKIES
// ============================================
document.addEventListener("DOMContentLoaded", () => {
  const avisoCookies = document.getElementById("avisoCookies");
  const btnAceptarCookies = document.getElementById("btnAceptarCookies");
  const abrirTerminos = document.getElementById("abrirTerminos");
  const modalTerminos = document.getElementById("modalTerminos");
  const cerrarTerminos = document.getElementById("cerrarTerminos");

  if (avisoCookies && btnAceptarCookies) {
    const cookiesAceptadas = localStorage.getItem("cookiesAceptadasMQC");
    if (!cookiesAceptadas) {
      setTimeout(() => { avisoCookies.classList.add("mostrar-cookies"); }, 1500);
    }
    btnAceptarCookies.addEventListener("click", () => {
      localStorage.setItem("cookiesAceptadasMQC", "true");
      avisoCookies.classList.remove("mostrar-cookies");
    });
    if (abrirTerminos) {
      abrirTerminos.addEventListener("click", (e) => {
        e.preventDefault();
        modalTerminos.classList.add("mostrar");
      });
    }
    if (cerrarTerminos) {
      cerrarTerminos.addEventListener("click", () => {
        modalTerminos.classList.remove("mostrar");
      });
    }
    window.addEventListener("click", (e) => {
      if (e.target === modalTerminos) modalTerminos.classList.remove("mostrar");
    });
  }
});
