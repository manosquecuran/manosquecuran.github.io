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

  if (btnUsuario) {
    btnUsuario.addEventListener("click", (e) => {
      e.preventDefault();
      if(mensajeCuenta) { mensajeCuenta.style.display = "none"; mensajeCuenta.innerText = ""; }
      modalCuenta.classList.add("mostrar");
    });

    if (cerrarCuenta) {
      cerrarCuenta.addEventListener("click", () => {
        if(mensajeCuenta) { mensajeCuenta.style.display = "none"; mensajeCuenta.innerText = ""; }
        modalCuenta.classList.remove("mostrar");
      });
    }

    document.getElementById("irARegistro").addEventListener("click", () => {
      if(mensajeCuenta) { mensajeCuenta.style.display = "none"; mensajeCuenta.innerText = ""; }
      vistaLogin.style.display = "none";
      vistaRegistro.style.display = "block";
    });

    document.getElementById("irALogin").addEventListener("click", () => {
      if(mensajeCuenta) { mensajeCuenta.style.display = "none"; mensajeCuenta.innerText = ""; }
      vistaRegistro.style.display = "none";
      vistaLogin.style.display = "block";
    });

    document.getElementById("formRegistro").addEventListener("submit", (e) => {
      e.preventDefault();
      const nombre = document.getElementById("regNombre").value.trim().replace(/\s+/g, ' ');
      const email = document.getElementById("regEmail").value.trim();
      const password = document.getElementById("regPassword").value;
      const botonRegistro = e.target.querySelector("button");

      if (nombre === "" || nombre.split(" ").length < 2) {
        mensajeCuenta.style.display = "block"; mensajeCuenta.style.color = "red";
        mensajeCuenta.innerText = "Por favor ingresa tu nombre y apellido completos.";
        return;
      }

      botonRegistro.innerText = "Registrando...";
      botonRegistro.disabled = true;

      createUserWithEmailAndPassword(auth, email, password)
        .then(() => {
          localStorage.setItem("nombreMQC", nombre);
          mensajeCuenta.style.display = "block"; mensajeCuenta.style.color = "green";
          mensajeCuenta.innerText = "¡Registro exitoso!";
          setTimeout(() => {
            modalCuenta.classList.remove("mostrar");
            botonRegistro.innerText = "Registrarme"; botonRegistro.disabled = false;
            mensajeCuenta.style.display = "none";
          }, 1500);
        })
        .catch((error) => {
          mensajeCuenta.style.display = "block"; mensajeCuenta.style.color = "red";
          mensajeCuenta.innerText = "Error: " + traducirError(error.code);
          botonRegistro.innerText = "Registrarme"; botonRegistro.disabled = false;
        });
    });

    document.getElementById("formLogin").addEventListener("submit", (e) => {
      e.preventDefault();
      const email = document.getElementById("loginEmail").value.trim();
      const password = document.getElementById("loginPassword").value;
      const botonLogin = e.target.querySelector("button");

      botonLogin.innerText = "Entrando..."; botonLogin.disabled = true;

      signInWithEmailAndPassword(auth, email, password)
        .then(() => {
          mensajeCuenta.style.display = "block"; mensajeCuenta.style.color = "green";
          mensajeCuenta.innerText = "¡Bienvenido!";
          setTimeout(() => {
            modalCuenta.classList.remove("mostrar");
            botonLogin.innerText = "Entrar"; botonLogin.disabled = false;
            mensajeCuenta.style.display = "none";
          }, 1000);
        })
        .catch((error) => {
          mensajeCuenta.style.display = "block"; mensajeCuenta.style.color = "red";
          mensajeCuenta.innerText = "Error: " + traducirError(error.code);
          botonLogin.innerText = "Entrar"; botonLogin.disabled = false;
        });
    });

    document.getElementById("btnCerrarSesion").addEventListener("click", () => {
      signOut(auth).then(() => {
        localStorage.removeItem("nombreMQC");
        modalCuenta.classList.remove("mostrar");
      });
    });

    onAuthStateChanged(auth, (user) => {
      if (user) {
        const nombreGuardado = localStorage.getItem("nombreMQC") || user.email.split('@')[0];
        vistaLogin.style.display = "none"; vistaRegistro.style.display = "none"; vistaPerfil.style.display = "block";
        document.getElementById("nombrePerfil").innerText = nombreGuardado;
        document.getElementById("emailPerfil").innerText = user.email;
        btnUsuario.innerHTML = `👤 ${nombreGuardado.split(' ')[0]}`;
        btnUsuario.classList.add("sesion-iniciada");
      } else {
        vistaLogin.style.display = "block"; vistaRegistro.style.display = "none"; vistaPerfil.style.display = "none";
        btnUsuario.innerHTML = "👤 Mi Cuenta"; btnUsuario.classList.remove("sesion-iniciada");
      }
    });
  }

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