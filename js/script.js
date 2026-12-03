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


// 5. Botón de Pago y Guardado (OPTIMIZADO PARA CELULARES)
btnPagar.addEventListener("click", () => {
  
  // TRUCO PARA CELULARES: .replace(/\s/g, '') quita todos los espacios en blanco
  const nombre = document.getElementById("nombreReserva").value.trim().replace(/\s+/g, ' ');
  const telefono = document.getElementById("telefonoReserva").value.trim().replace(/\s/g, ''); 
  const dia = inputDia.value;

  // --- 1. VALIDACIÓN DEL NOMBRE ---
  const palabrasNombre = nombre.split(" ");
  if (nombre === "" || palabrasNombre.length < 2) {
    mensajeError.style.display = "block";
    mensajeError.innerText = "Por favor ingresa tu nombre completo (Nombre y Apellido).";
    mensajeError.style.color = "red";
    return; 
  }

  // --- 2. VALIDACIÓN DEL TELÉFONO ---
  const soloNumeros = /^[0-9]{10}$/;
  if (!soloNumeros.test(telefono)) {
    mensajeError.style.display = "block";
    mensajeError.innerText = "El teléfono debe tener exactamente 10 números (sin espacios ni guiones).";
    mensajeError.style.color = "red";
    return; 
  }

  // --- 3. VALIDACIÓN DE LA HORA ---
  if (!horaElegida) {
    mensajeError.style.display = "block";
    mensajeError.innerText = "Por favor selecciona un horario disponible.";
    mensajeError.style.color = "red";
    return; 
  }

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
      document.getElementById("nombreReserva").value = "";
      document.getElementById("telefonoReserva").value = "";
      inputDia.value = hoy.toISOString().split("T")[0]; 
      horaElegida = null; 
      
      window.location.href = LINK_PAGO;
    } else {
      throw new Error("Error");
    }
  })
  .catch(err => {
    mensajeError.style.display = "block";
    mensajeError.style.color = "red";
    mensajeError.innerText = "Hubo un error. Por favor intenta de nuevo.";
    btnPagar.innerText = "Pagar Anticipo (10%) y Reservar";
    btnPagar.disabled = false;
  });
});

// ============================================
// 8. SISTEMA DE USUARIOS CON FIREBASE (VALIDADO)
// ============================================
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyC3uVr6WWGkg-CM1hb790L4ussDdbs44aw",
  authDomain: "manos-que-curan.firebaseapp.com",
  projectId: "manos-que-curan",
  storageBucket: "manos-que-curan.firebasestorage.app",
  messagingSenderId: "197864708507",
  appId: "1:197864708507:web:5dc44fa9b38707d17f693e",
  measurementId: "G-ME6X50Y1JV"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

document.addEventListener("DOMContentLoaded", () => {
  const btnUsuario = document.getElementById("btnUsuario");
  const modalCuenta = document.getElementById("modalCuenta");
  const cerrarCuenta = document.getElementById("cerrarCuenta");
  const vistaLogin = document.getElementById("vistaLogin");
  const vistaRegistro = document.getElementById("vistaRegistro");
  const vistaPerfil = document.getElementById("vistaPerfil");
  const mensajeCuenta = document.getElementById("mensajeCuenta");

  // Función para mostrar errores de forma elegante
  function mostrarError(texto) {
    mensajeCuenta.style.display = "block";
    mensajeCuenta.style.color = "red";
    mensajeCuenta.innerText = texto;
  }

  // Función para limpiar errores
  function limpiarError() {
    mensajeCuenta.style.display = "none";
    mensajeCuenta.innerText = "";
  }

  if (btnUsuario) {
    // Abrir modal
    btnUsuario.addEventListener("click", (e) => {
      e.preventDefault();
      limpiarError();
      modalCuenta.classList.add("mostrar");
    });

    // Cerrar modal
    cerrarCuenta.addEventListener("click", () => {
      limpiarError();
      modalCuenta.classList.remove("mostrar");
    });

    // Cambiar vistas
    document.getElementById("irARegistro").addEventListener("click", () => {
      limpiarError();
      vistaLogin.style.display = "none";
      vistaRegistro.style.display = "block";
    });

    document.getElementById("irALogin").addEventListener("click", () => {
      limpiarError();
      vistaRegistro.style.display = "none";
      vistaLogin.style.display = "block";
    });

    // REGISTRO
    document.getElementById("formRegistro").addEventListener("submit", (e) => {
      e.preventDefault();
      limpiarError();

      const nombre = document.getElementById("regNombre").value.trim().replace(/\s+/g, ' ');
      const email = document.getElementById("regEmail").value.trim();
      const password = document.getElementById("regPassword").value;
      const botonRegistro = e.target.querySelector("button");

      // Validación 1: Nombre y Apellido
      const palabrasNombre = nombre.split(" ");
      if (nombre === "" || palabrasNombre.length < 2) {
        mostrarError("Por favor ingresa tu nombre y apellido completos.");
        return; // Detiene la ejecución
      }

      // Validación 2: Contraseña
      if (password.length < 6) {
        mostrarError("La contraseña debe tener al menos 6 caracteres.");
        return; // Detiene la ejecución
      }

      // Bloqueamos el botón para que no le den doble clic
      botonRegistro.innerText = "Registrando...";
      botonRegistro.disabled = true;

      createUserWithEmailAndPassword(auth, email, password)
        .then((userCredential) => {
          localStorage.setItem("nombreMQC", nombre);
          limpiarError();
          mensajeCuenta.style.display = "block";
          mensajeCuenta.style.color = "green";
          mensajeCuenta.innerText = "¡Registro exitoso! Bienvenido.";
          
          setTimeout(() => {
            modalCuenta.classList.remove("mostrar");
            botonRegistro.innerText = "Registrarme";
            botonRegistro.disabled = false;
            limpiarError();
          }, 1500);
        })
        .catch((error) => {
          mostrarError("Error: " + traducirError(error.code));
          botonRegistro.innerText = "Registrarme";
          botonRegistro.disabled = false;
        });
    });

    // LOGIN
    document.getElementById("formLogin").addEventListener("submit", (e) => {
      e.preventDefault();
      limpiarError();

      const email = document.getElementById("loginEmail").value.trim();
      const password = document.getElementById("loginPassword").value;
      const botonLogin = e.target.querySelector("button");

      // Validación: Contraseña mínima
      if (password.length < 6) {
        mostrarError("La contraseña debe tener al menos 6 caracteres.");
        return;
      }

      botonLogin.innerText = "Entrando...";
      botonLogin.disabled = true;

      signInWithEmailAndPassword(auth, email, password)
        .then((userCredential) => {
          limpiarError();
          mensajeCuenta.style.display = "block";
          mensajeCuenta.style.color = "green";
          mensajeCuenta.innerText = "¡Bienvenido de nuevo!";
          
          setTimeout(() => {
            modalCuenta.classList.remove("mostrar");
            botonLogin.innerText = "Entrar";
            botonLogin.disabled = false;
            limpiarError();
          }, 1000);
        })
        .catch((error) => {
          mostrarError("Error: " + traducirError(error.code));
          botonLogin.innerText = "Entrar";
          botonLogin.disabled = false;
        });
    });

    // CERRAR SESIÓN
    document.getElementById("btnCerrarSesion").addEventListener("click", () => {
      signOut(auth).then(() => {
        localStorage.removeItem("nombreMQC");
        modalCuenta.classList.remove("mostrar");
      });
    });

    // OBSERVADOR DE SESIÓN
    onAuthStateChanged(auth, (user) => {
      if (user) {
        const nombreGuardado = localStorage.getItem("nombreMQC") || user.email.split('@')[0];
        
        vistaLogin.style.display = "none";
        vistaRegistro.style.display = "none";
        vistaPerfil.style.display = "block";
        
        document.getElementById("nombrePerfil").innerText = nombreGuardado;
        document.getElementById("emailPerfil").innerText = user.email;
        
        btnUsuario.innerHTML = `👤 ${nombreGuardado.split(' ')[0]}`;
        btnUsuario.classList.add("sesion-iniciada");
      } else {
        vistaLogin.style.display = "block";
        vistaRegistro.style.display = "none";
        vistaPerfil.style.display = "none";
        btnUsuario.innerHTML = "👤 Mi Cuenta";
        btnUsuario.classList.remove("sesion-iniciada");
      }
    });
  }

  // Traducir errores de Firebase
  function traducirError(codigo) {
    switch(codigo) {
      case 'auth/email-already-in-use': return 'Este correo ya está registrado.';
      case 'auth/invalid-email': return 'El correo no es válido.';
      case 'auth/weak-password': return 'La contraseña es muy débil (mínimo 6 caracteres).';
      case 'auth/user-not-found': return 'No existe una cuenta con este correo.';
      case 'auth/wrong-password': return 'Contraseña incorrecta.';
      case 'auth/invalid-credential': return 'Correo o contraseña incorrectos.';
      default: return 'Ocurrió un error. Intenta de nuevo.';
    }
  }
});

// ============================================
// 8. SISTEMA DE USUARIOS CON FIREBASE (VALIDADO)
// ============================================
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyC3uVr6WWGkg-CM1hb790L4ussDdbs44aw",
  authDomain: "manos-que-curan.firebaseapp.com",
  projectId: "manos-que-curan",
  storageBucket: "manos-que-curan.firebasestorage.app",
  messagingSenderId: "197864708507",
  appId: "1:197864708507:web:5dc44fa9b38707d17f693e",
  measurementId: "G-ME6X50Y1JV"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

document.addEventListener("DOMContentLoaded", () => {
  const btnUsuario = document.getElementById("btnUsuario");
  const modalCuenta = document.getElementById("modalCuenta");
  const cerrarCuenta = document.getElementById("cerrarCuenta");
  const vistaLogin = document.getElementById("vistaLogin");
  const vistaRegistro = document.getElementById("vistaRegistro");
  const vistaPerfil = document.getElementById("vistaPerfil");
  const mensajeCuenta = document.getElementById("mensajeCuenta");

  // Función para mostrar errores de forma elegante
  function mostrarError(texto) {
    mensajeCuenta.style.display = "block";
    mensajeCuenta.style.color = "red";
    mensajeCuenta.innerText = texto;
  }

  // Función para limpiar errores
  function limpiarError() {
    mensajeCuenta.style.display = "none";
    mensajeCuenta.innerText = "";
  }

  if (btnUsuario) {
    // Abrir modal
    btnUsuario.addEventListener("click", (e) => {
      e.preventDefault();
      limpiarError();
      modalCuenta.classList.add("mostrar");
    });

    // Cerrar modal
    cerrarCuenta.addEventListener("click", () => {
      limpiarError();
      modalCuenta.classList.remove("mostrar");
    });

    // Cambiar vistas
    document.getElementById("irARegistro").addEventListener("click", () => {
      limpiarError();
      vistaLogin.style.display = "none";
      vistaRegistro.style.display = "block";
    });

    document.getElementById("irALogin").addEventListener("click", () => {
      limpiarError();
      vistaRegistro.style.display = "none";
      vistaLogin.style.display = "block";
    });

    // REGISTRO
    document.getElementById("formRegistro").addEventListener("submit", (e) => {
      e.preventDefault();
      limpiarError();

      const nombre = document.getElementById("regNombre").value.trim().replace(/\s+/g, ' ');
      const email = document.getElementById("regEmail").value.trim();
      const password = document.getElementById("regPassword").value;
      const botonRegistro = e.target.querySelector("button");

      // Validación 1: Nombre y Apellido
      const palabrasNombre = nombre.split(" ");
      if (nombre === "" || palabrasNombre.length < 2) {
        mostrarError("Por favor ingresa tu nombre y apellido completos.");
        return; // Detiene la ejecución
      }

      // Validación 2: Contraseña
      if (password.length < 6) {
        mostrarError("La contraseña debe tener al menos 6 caracteres.");
        return; // Detiene la ejecución
      }

      // Bloqueamos el botón para que no le den doble clic
      botonRegistro.innerText = "Registrando...";
      botonRegistro.disabled = true;

      createUserWithEmailAndPassword(auth, email, password)
        .then((userCredential) => {
          localStorage.setItem("nombreMQC", nombre);
          limpiarError();
          mensajeCuenta.style.display = "block";
          mensajeCuenta.style.color = "green";
          mensajeCuenta.innerText = "¡Registro exitoso! Bienvenido.";
          
          setTimeout(() => {
            modalCuenta.classList.remove("mostrar");
            botonRegistro.innerText = "Registrarme";
            botonRegistro.disabled = false;
            limpiarError();
          }, 1500);
        })
        .catch((error) => {
          mostrarError("Error: " + traducirError(error.code));
          botonRegistro.innerText = "Registrarme";
          botonRegistro.disabled = false;
        });
    });

    // LOGIN
    document.getElementById("formLogin").addEventListener("submit", (e) => {
      e.preventDefault();
      limpiarError();

      const email = document.getElementById("loginEmail").value.trim();
      const password = document.getElementById("loginPassword").value;
      const botonLogin = e.target.querySelector("button");

      // Validación: Contraseña mínima
      if (password.length < 6) {
        mostrarError("La contraseña debe tener al menos 6 caracteres.");
        return;
      }

      botonLogin.innerText = "Entrando...";
      botonLogin.disabled = true;

      signInWithEmailAndPassword(auth, email, password)
        .then((userCredential) => {
          limpiarError();
          mensajeCuenta.style.display = "block";
          mensajeCuenta.style.color = "green";
          mensajeCuenta.innerText = "¡Bienvenido de nuevo!";
          
          setTimeout(() => {
            modalCuenta.classList.remove("mostrar");
            botonLogin.innerText = "Entrar";
            botonLogin.disabled = false;
            limpiarError();
          }, 1000);
        })
        .catch((error) => {
          mostrarError("Error: " + traducirError(error.code));
          botonLogin.innerText = "Entrar";
          botonLogin.disabled = false;
        });
    });

    // CERRAR SESIÓN
    document.getElementById("btnCerrarSesion").addEventListener("click", () => {
      signOut(auth).then(() => {
        localStorage.removeItem("nombreMQC");
        modalCuenta.classList.remove("mostrar");
      });
    });

    // OBSERVADOR DE SESIÓN
    onAuthStateChanged(auth, (user) => {
      if (user) {
        const nombreGuardado = localStorage.getItem("nombreMQC") || user.email.split('@')[0];
        
        vistaLogin.style.display = "none";
        vistaRegistro.style.display = "none";
        vistaPerfil.style.display = "block";
        
        document.getElementById("nombrePerfil").innerText = nombreGuardado;
        document.getElementById("emailPerfil").innerText = user.email;
        
        btnUsuario.innerHTML = `👤 ${nombreGuardado.split(' ')[0]}`;
        btnUsuario.classList.add("sesion-iniciada");
      } else {
        vistaLogin.style.display = "block";
        vistaRegistro.style.display = "none";
        vistaPerfil.style.display = "none";
        btnUsuario.innerHTML = "👤 Mi Cuenta";
        btnUsuario.classList.remove("sesion-iniciada");
      }
    });
  }

  // Traducir errores de Firebase
  function traducirError(codigo) {
    switch(codigo) {
      case 'auth/email-already-in-use': return 'Este correo ya está registrado.';
      case 'auth/invalid-email': return 'El correo no es válido.';
      case 'auth/weak-password': return 'La contraseña es muy débil (mínimo 6 caracteres).';
      case 'auth/user-not-found': return 'No existe una cuenta con este correo.';
      case 'auth/wrong-password': return 'Contraseña incorrecta.';
      case 'auth/invalid-credential': return 'Correo o contraseña incorrectos.';
      default: return 'Ocurrió un error. Intenta de nuevo.';
    }
  }
});

// ============================================
// 9. AVISO DE COOKIES Y TÉRMINOS
// ============================================
document.addEventListener("DOMContentLoaded", () => {
  const avisoCookies = document.getElementById("avisoCookies");
  const btnAceptarCookies = document.getElementById("btnAceptarCookies");
  const abrirTerminos = document.getElementById("abrirTerminos");
  const modalTerminos = document.getElementById("modalTerminos");
  const cerrarTerminos = document.getElementById("cerrarTerminos");

  if (avisoCookies && btnAceptarCookies) {
    // 1. Verificamos si el usuario ya aceptó las cookies antes
    const cookiesAceptadas = localStorage.getItem("cookiesAceptadasMQC");

    if (!cookiesAceptadas) {
      // Si no ha aceptado, mostramos el banner después de 1.5 segundos
      setTimeout(() => {
        avisoCookies.classList.add("mostrar-cookies");
      }, 1500);
    }

    // 2. Cuando da clic en "Aceptar"
    btnAceptarCookies.addEventListener("click", () => {
      localStorage.setItem("cookiesAceptadasMQC", "true");
      avisoCookies.classList.remove("mostrar-cookies");
    });

    // 3. Abrir los términos y condiciones
    if (abrirTerminos) {
      abrirTerminos.addEventListener("click", (e) => {
        e.preventDefault();
        modalTerminos.classList.add("mostrar");
      });
    }

    // 4. Cerrar los términos
    if (cerrarTerminos) {
      cerrarTerminos.addEventListener("click", () => {
        modalTerminos.classList.remove("mostrar");
      });
    }

    // Cerrar si hacen clic fuera del recuadro
    window.addEventListener("click", (e) => {
      if (e.target === modalTerminos) {
        modalTerminos.classList.remove("mostrar");
      }
    });
  }
});

