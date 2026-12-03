// ============================================
// 1. FILTROS DE PRODUCTOS
// ============================================
const botonesFiltro = document.querySelectorAll('.filtro');
const productos = document.querySelectorAll('.producto');
const sinProductos = document.getElementById('sinProductos');

if (botonesFiltro.length > 0) {
  botonesFiltro.forEach(boton => {
    boton.addEventListener('click', () => {
      botonesFiltro.forEach(b => b.classList.remove('activo'));
      boton.classList.add('activo');
      const categoria = boton.dataset.categoria;
      let visibles = 0;
      productos.forEach(producto => {
        if (categoria === 'todos' || producto.dataset.categoria === categoria) {
          producto.classList.remove('oculto');
          visibles++;
        } else {
          producto.classList.add('oculto');
        }
      });
      if (sinProductos) {
        sinProductos.style.display = visibles === 0 ? 'block' : 'none';
      }
    });
  });
}

// ============================================
// 2. ASISTENTE VIRTUAL (BOTONES EN HTML)
// ============================================
const btnAsistente = document.getElementById("btnAsistente");
const ventanaAsistente = document.getElementById("ventanaAsistente");
const cerrarAsistente = document.getElementById("cerrarAsistente");
const chatCuerpo = document.getElementById("chatCuerpo");
const chatFooter = document.getElementById("chatOpciones");

// Abrir y cerrar ventana
if (btnAsistente) {
  btnAsistente.addEventListener("click", () => {
    ventanaAsistente.classList.toggle("mostrar-chat");
  });
  
  cerrarAsistente.addEventListener("click", () => {
    ventanaAsistente.classList.remove("mostrar-chat");
  });
}

// Funciones visuales
function agregarMensajeBot(texto) {
  const div = document.createElement("div");
  div.classList.add("mensaje-bot");
  div.innerHTML = texto;
  chatCuerpo.appendChild(div);
  chatCuerpo.scrollTop = chatCuerpo.scrollHeight;
}

function agregarMensajeUsuario(texto) {
  const div = document.createElement("div");
  div.classList.add("mensaje-usuario");
  div.innerText = texto;
  chatCuerpo.appendChild(div);
  chatCuerpo.scrollTop = chatCuerpo.scrollHeight;
}

// Esta función se llama desde el HTML (onclick="elegirOpcion('...')")
window.elegirOpcion = function(tipo) {
  if (tipo === 'dolores') {
    agregarMensajeUsuario("Quiero un producto para dolores");
    agregarMensajeBot("Entiendo. Te recomiendo nuestras pomadas o aceites. ¿Qué tipo de dolor tienes?");
    chatFooter.innerHTML = `
      <button class="btn-opcion" onclick="finalizarChat('Pomada de romero', 'Dolor muscular')">Dolor muscular</button>
      <button class="btn-opcion" onclick="finalizarChat('Pomada de vaporub', 'Golpes')">Golpes o inflamación</button>
      <button class="btn-opcion" onclick="finalizarChat('Pomada de albahaca', 'Dolor de cabeza')">Dolor de cabeza</button>
      <button class="btn-opcion" onclick="volverInicio()">⬅️ Volver al inicio</button>
    `;
  } 
  else if (tipo === 'relajacion') {
    agregarMensajeUsuario("Quiero un producto para relajarme");
    agregarMensajeBot("¡Excelente! ¿Qué buscas exactamente?");
    chatFooter.innerHTML = `
      <button class="btn-opcion" onclick="finalizarChat('Compuesto de manzanilla', 'Dormir mejor')">Para dormir mejor</button>
      <button class="btn-opcion" onclick="finalizarChat('Sales relajantes de sandía', 'Baño relajante')">Para un baño relajante</button>
      <button class="btn-opcion" onclick="finalizarChat('Aceite de lavanda', 'Aromaterapia')">Para aromaterapia</button>
      <button class="btn-opcion" onclick="volverInicio()">⬅️ Volver al inicio</button>
    `;
  } 
  else if (tipo === 'piel') {
    agregarMensajeUsuario("Quiero un producto para la piel");
    agregarMensajeBot("Para el cuidado de la piel tenemos jabones artesanales. ¿Qué tipo de piel tienes?");
    chatFooter.innerHTML = `
      <button class="btn-opcion" onclick="finalizarChat('Jabón de avena', 'Piel sensible')">Piel sensible</button>
      <button class="btn-opcion" onclick="finalizarChat('Jabón de rosas', 'Piel reseca')">Piel reseca</button>
      <button class="btn-opcion" onclick="volverInicio()">⬅️ Volver al inicio</button>
    `;
  } 
  else if (tipo === 'duda') {
    agregarMensajeUsuario("Tengo otra duda");
    agregarMensajeBot("¡Claro! Puedes preguntarnos directo por WhatsApp.");
    chatFooter.innerHTML = `
      <button class="btn-opcion" onclick="window.open('https://wa.me/529511819874?text=Hola,%20tengo%20una%20duda', '_blank')">Preguntar por WhatsApp</button>
      <button class="btn-opcion" onclick="volverInicio()">⬅️ Volver al inicio</button>
    `;
  }
}

window.finalizarChat = function(producto, motivo) {
  agregarMensajeBot(`¡Perfecto! Te recomiendo: <strong>${producto}</strong>`);
  chatFooter.innerHTML = `
    <button class="btn-opcion" style="background-color: var(--verde-natural) !important; color: white !important;" onclick="window.open('https://wa.me/529511819874?text=Hola,%20quiero%20el%20producto%20${producto}', '_blank')">✅ Sí, pedir por WhatsApp</button>
    <button class="btn-opcion" onclick="volverInicio()">🔍 Buscar otra cosa</button>
  `;
}

window.volverInicio = function() {
  chatCuerpo.innerHTML = '<div class="mensaje-bot">¿En qué más te puedo ayudar?</div>';
  chatFooter.innerHTML = `
    <button class="btn-opcion" onclick="elegirOpcion('dolores')">🧴 Quiero un producto para dolores</button>
    <button class="btn-opcion" onclick="elegirOpcion('relajacion')">🌙 Quiero un producto para relajarme</button>
    <button class="btn-opcion" onclick="elegirOpcion('piel')">🧼 Quiero un producto para la piel</button>
    <button class="btn-opcion" onclick="elegirOpcion('duda')">💬 Tengo otra duda</button>
  `;
}
