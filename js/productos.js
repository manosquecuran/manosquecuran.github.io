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

// ============================================
// 1. FILTROS DE PRODUCTOS POR CATEGORÍA
// ============================================
const botonesFiltro = document.querySelectorAll('.filtro');
const productos = document.querySelectorAll('.producto');
const sinProductos = document.getElementById('sinProductos');

if (botonesFiltro.length > 0) {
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
      if (sinProductos) {
        sinProductos.style.display = visibles === 0 ? 'block' : 'none';
      }
    });
  });
}

// ============================================
// 2. ASISTENTE VIRTUAL PARA PRODUCTOS (CHATBOT)
// ============================================
const btnAsistente = document.getElementById("btnAsistente");
const ventanaAsistente = document.getElementById("ventanaAsistente");
const cerrarAsistente = document.getElementById("cerrarAsistente");
const chatCuerpo = document.getElementById("chatCuerpo");
const chatOpciones = document.getElementById("chatOpciones");

if (btnAsistente) {
  // Abrir/Cerrar chat
  btnAsistente.addEventListener("click", () => {
    ventanaAsistente.classList.toggle("mostrar-chat");
    if(ventanaAsistente.classList.contains("mostrar-chat") && chatOpciones.innerHTML === "") {
      iniciarChat();
    }
  });

  cerrarAsistente.addEventListener("click", () => {
    ventanaAsistente.classList.remove("mostrar-chat");
  });

  function iniciarChat() {
    mostrarOpcionesIniciales();
  }

  // Función para imprimir mensaje del bot
  function botDecir(texto) {
    const div = document.createElement("div");
    div.classList.add("mensaje-bot");
    div.innerText = texto;
    chatCuerpo.appendChild(div);
    chatCuerpo.scrollTop = chatCuerpo.scrollHeight; // Auto-scroll
  }

  // Función para imprimir mensaje del usuario
  function usuarioDice(texto) {
    const div = document.createElement("div");
    div.classList.add("mensaje-usuario");
    div.innerText = texto;
    chatCuerpo.appendChild(div);
    chatCuerpo.scrollTop = chatCuerpo.scrollHeight;
  }

  // Limpiar botones y poner nuevos
  function crearBotonOpcion(texto, accion) {
    const btn = document.createElement("button");
    btn.classList.add("btn-opcion");
    btn.innerText = texto;
    btn.addEventListener("click", accion);
    chatOpciones.appendChild(btn);
  }

  function limpiarOpciones() {
    chatOpciones.innerHTML = "";
  }

  // --- LÓGICA DEL ÁRBOL DE DECISIONES ---
  
  function mostrarOpcionesIniciales() {
    limpiarOpciones();
    crearBotonOpcion("🧴 Quiero un producto para dolores", () => flujoDolores());
    crearBotonOpcion("🌙 Quiero un producto para relajarme", () => flujoRelajacion());
    crearBotonOpcion("🧼 Quiero un producto para la piel", () => flujoPiel());
    crearBotonOpcion("💬 Tengo otra duda", () => flujoOtraDuda());
  }

  function flujoDolores() {
    usuarioDice("Quiero un producto para dolores");
    botDecir("Entiendo. Para aliviar dolores musculares o golpes, te recomiendo nuestras pomadas o aceites. ¿Qué tipo de dolor tienes?");
    limpiarOpciones();
    crearBotonOpcion("Dolor muscular o de espalda", () => finalizarFlujo("Aceite de ruda o Pomada de árnica", "Dolor muscular"));
    crearBotonOpcion("Golpes o inflamación", () => finalizarFlujo("Pomada de árnica", "Golpes"));
    crearBotonOpcion("Dolor de cabeza", () => finalizarFlujo("Pomada de hierbabuena", "Dolor de cabeza"));
    crearBotonOpcion("⬅️ Volver al inicio", () => { chatCuerpo.innerHTML = '<div class="mensaje-bot">¿En qué más te puedo ayudar?</div>'; mostrarOpcionesIniciales(); });
  }

  function flujoRelajacion() {
    usuarioDice("Quiero un producto para relajarme");
    botDecir("¡Excelente! Para relajar el cuerpo y la mente tenemos opciones maravillosas. ¿Qué buscas exactamente?");
    limpiarOpciones();
    crearBotonOpcion("Para dormir mejor", () => finalizarFlujo("Té de manzanilla o Tintura de valeriana", "Relajación / Dormir"));
    crearBotonOpcion("Para un baño relajante", () => finalizarFlujo("Sales relajantes de sandía", "Baño relajante"));
    crearBotonOpcion("Para masaje o aromaterapia", () => finalizarFlujo("Aceite de lavanda", "Aromaterapia"));
    crearBotonOpcion("⬅️ Volver al inicio", () => { chatCuerpo.innerHTML = '<div class="mensaje-bot">¿En qué más te puedo ayudar?</div>'; mostrarOpcionesIniciales(); });
  }

  function flujoPiel() {
    usuarioDice("Quiero un producto para la piel");
    botDecir("Para el cuidado de la piel tenemos jabones artesanales hechos con ingredientes naturales. ¿Qué tipo de piel tienes?");
    limpiarOpciones();
    crearBotonOpcion("Piel sensible", () => finalizarFlujo("Jabón de avena", "Piel sensible"));
    crearBotonOpcion("Piel reseca", () => finalizarFlujo("Jabón de rosas", "Piel reseca"));
    crearBotonOpcion("⬅️ Volver al inicio", () => { chatCuerpo.innerHTML = '<div class="mensaje-bot">¿En qué más te puedo ayudar?</div>'; mostrarOpcionesIniciales(); });
  }

  function flujoOtraDuda() {
    usuarioDice("Tengo otra duda");
    botDecir("¡Claro! Cuéntame, ¿qué producto estabas buscando o qué necesitas?");
    limpiarOpciones();
    crearBotonOpcion("Preguntar directo por WhatsApp", () => {
      window.open(`https://wa.me/529511819874?text=Hola,%20tengo%20una%20duda%20sobre%20los%20productos`, '_blank');
    });
    crearBotonOpcion("⬅️ Volver al inicio", () => { chatCuerpo.innerHTML = '<div class="mensaje-bot">¿En qué más te puedo ayudar?</div>'; mostrarOpcionesIniciales(); });
  }

  // --- FINAL DEL FLUJO (Genera el mensaje de WhatsApp) ---
  function finalizarFlujo(recomendacion, motivo) {
    botDecir(`¡Perfecto! Basado en lo que me dices, te recomiendo: *${recomendacion}*`);
    
    limpiarOpciones();
    
    // Botón para enviar a WhatsApp
    crearBotonOpcion("✅ Sí, quiero pedir por WhatsApp", () => {
      const mensaje = `Hola, el asistente virtual me recomendó el producto *${recomendacion}* porque tengo un problema de: *${motivo}*. ¿Me podrían dar más información y precio?`;
      window.open(`https://wa.me/529511819874?text=${encodeURIComponent(mensaje)}`, '_blank');
    });
    
    // Botón para buscar más
    crearBotonOpcion("🔍 Buscar otra cosa", () => {
      chatCuerpo.innerHTML = '<div class="mensaje-bot">¡Claro! Empecemos de nuevo.</div>';
      mostrarOpcionesIniciales();
    });
  }
}
