// Panel de Organizadores - Gestión de Eventos con Parse

if (typeof Parse !== 'undefined' && !Parse.applicationId) {
  Parse.initialize('02EWmwMuCCDiQCTIcngPXfBp67ZPltH6Jf0JvrJI','jYuArBV5Czd98ekDoqB9PMoDsyNJdjw1Jyka2Fvz');
  Parse.serverURL='https://parseapi.back4app.com';
}

let eventos = [];
let eventoEditando = null;

// Elementos del DOM
const eventsList = document.getElementById("eventsList");
const eventModal = document.getElementById("eventModal");
const eventForm = document.getElementById("eventForm");
const createEventBtn = document.getElementById("createEventBtn");
const cancelBtn = document.getElementById("cancelBtn");
const logoutBtn = document.getElementById("logoutBtn");
const modalTitle = document.getElementById("modalTitle");
const modalDescription = document.getElementById("modalDescription");
const submitBtn = document.getElementById("submitBtn");

// Campos del formulario
const categoriaInput = document.getElementById("categoria");
const nombreInput = document.getElementById("nombre");
const descripcionInput = document.getElementById("descripcion");
const horarioInput = document.getElementById("horario");
const horarioFinInput = document.getElementById("horarioFin");
const precioInput = document.getElementById("precio");
const direccionInput = document.getElementById("direccion");

function formatearFechaHora(fecha) {
  if (!fecha) return "";
  const d = new Date(fecha);
  return d.toLocaleString("es-AR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

function actualizarEstadisticas() {
  document.getElementById("totalEventos").textContent = eventos.length;
  document.getElementById("eventosActivos").textContent = eventos.length;
  const categorias = new Set(eventos.map((e) => e.categoria));
  document.getElementById("totalCategorias").textContent = categorias.size;
}

function renderizarEventos() {
  if (!eventsList) return;
  if (eventos.length === 0) {
    eventsList.innerHTML = `
      <div class="empty-state">
        <svg class="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
          <line x1="16" y1="2" x2="16" y2="6"></line>
          <line x1="8" y1="2" x2="8" y2="6"></line>
          <line x1="3" y1="10" x2="21" y2="10"></line>
        </svg>
        <p style="color: var(--sf-text-secondary)">No tenés eventos creados aún</p>
        <p style="font-size: 0.875rem; color: var(--sf-text-muted)">Creá tu primer evento para comenzar</p>
      </div>
    `;
    return;
  }

  eventsList.innerHTML = eventos
    .map((evento) => {
      const ahora = new Date();
      const inicio = evento.horario ? new Date(evento.horario) : null;
      const fin = evento.horarioFin ? new Date(evento.horarioFin) : null;
      const esAhora = inicio && fin && ahora >= inicio && ahora <= fin;
      return `
        <div class="event-card">
          <div class="event-content">
            <div class="event-info">
              <div class="event-meta">
                <span class="event-badge">${evento.categoria || ''}</span>
                <span class="event-price">${evento.precio || ''}</span>
                ${esAhora ? '<span class="event-now-badge">AHORA</span>' : ''}
              </div>
              <h3 class="event-title">${evento.nombre || ''}</h3>
              <p class="event-description">${evento.descripcion || ''}</p>
              <div class="event-details">
                <span class="event-detail">
                  <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                    <line x1="16" y1="2" x2="16" y2="6"></line>
                    <line x1="8" y1="2" x2="8" y2="6"></line>
                    <line x1="3" y1="10" x2="21" y2="10"></line>
                  </svg>
                  ${formatearFechaHora(evento.horario)}${evento.horarioFin ? ' - ' + formatearFechaHora(evento.horarioFin) : ''}
                </span>
                ${evento.direccion ? `<span class="event-detail">📍 ${evento.direccion}</span>` : ''}
              </div>
            </div>
            <div class="event-actions">
              <button class="btn btn-outline" onclick="editarEvento('${evento.id}')">
                <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                </svg>
              </button>
              <button class="btn btn-outline btn-delete" onclick="eliminarEvento('${evento.id}')">
                <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="3 6 5 6 21 6"></polyline>
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                </svg>
              </button>
            </div>
          </div>
        </div>
      `;
    })
    .join("");
}

function abrirModal(evento = null) {
  if (!eventModal) return;
  eventoEditando = evento;

  if (evento) {
    modalTitle.textContent = "Editar Evento";
    modalDescription.textContent = "Modifica los detalles del evento";
    submitBtn.textContent = "Actualizar Evento";

    categoriaInput.value = evento.categoria || "";
    nombreInput.value = evento.nombre || "";
    descripcionInput.value = evento.descripcion || "";
    precioInput.value = evento.precio || "";
    direccionInput.value = evento.direccion || "";
    if (evento.horario) {
      const d = new Date(evento.horario);
      horarioInput.value = d.toISOString().slice(0, 16);
    } else {
      horarioInput.value = "";
    }
    if (evento.horarioFin) {
      const d2 = new Date(evento.horarioFin);
      horarioFinInput.value = d2.toISOString().slice(0, 16);
    } else {
      horarioFinInput.value = "";
    }
  } else {
    modalTitle.textContent = "Crear Nuevo Evento";
    modalDescription.textContent = "Completa la información del nuevo evento";
    submitBtn.textContent = "Crear Evento";
    eventForm.reset();
  }

  eventModal.classList.add("active");
}

function cerrarModal() {
  if (!eventModal) return;
  eventModal.classList.remove("active");
  if (eventForm) eventForm.reset();
  eventoEditando = null;
}

async function cargarEventos() {
  try {
    const currentUser = Parse.User.current();
    if (!currentUser) return;
    const Evento = Parse.Object.extend("Evento");
    const query = new Parse.Query(Evento);
    query.equalTo("organizador", currentUser);
    query.descending("createdAt");
    const results = await query.find();
    eventos = results.map((e) => ({
      id: e.id,
      nombre: e.get("nombre"),
      categoria: e.get("categoria"),
      precio: e.get("precio"),
      horario: e.get("horario"),
      horarioFin: e.get("horarioFin"),
      descripcion: e.get("descripcion"),
      direccion: e.get("direccion"),
    }));
    renderizarEventos();
    actualizarEstadisticas();
  } catch (error) {
    console.error("Error cargando eventos", error);
    alert(error.message || "Error cargando eventos");
  }
}

async function guardarEvento(e) {
  e.preventDefault();

  const categoria = categoriaInput.value.trim();
  const nombre = nombreInput.value.trim();
  const descripcion = descripcionInput.value.trim();
  const direccion = direccionInput.value.trim();
  const horarioStr = horarioInput.value;
  const horarioFinStr = horarioFinInput.value;
  let precio = precioInput.value.trim();

  if (!categoria || !nombre || !horarioStr || !horarioFinStr || !precio || !direccion) {
    alert("Por favor completá todos los campos obligatorios");
    return;
  }

  const inicio = new Date(horarioStr);
  const fin = new Date(horarioFinStr);
  if (fin <= inicio) {
    alert("La fecha/hora de fin debe ser posterior a la de inicio");
    return;
  }

  if (!precio.startsWith("$")) {
    precio = "$" + precio.replace(/\$/g, "");
  }

  const currentUser = Parse.User.current();
  if (!currentUser) {
    alert("Tu sesión expiró, volvé a iniciar sesión.");
    window.location.href = "index.html";
    return;
  }

  try {
    const Evento = Parse.Object.extend("Evento");
    let eventoObj;

    if (eventoEditando && eventoEditando.id) {
      const query = new Parse.Query(Evento);
      eventoObj = await query.get(eventoEditando.id);
    } else {
      eventoObj = new Evento();
      eventoObj.set("organizador", currentUser);
    }

    eventoObj.set("nombre", nombre);
    eventoObj.set("categoria", categoria);
    eventoObj.set("precio", precio);
    eventoObj.set("descripcion", descripcion);
    eventoObj.set("direccion", direccion);
    eventoObj.set("horario", inicio);
    eventoObj.set("horarioFin", fin);

    await eventoObj.save();

    await cargarEventos();
    cerrarModal();
  } catch (error) {
    console.error("Error guardando evento", error);
    alert(error.message || "Error al guardar el evento");
  }
}

async function eliminarEvento(id) {
  if (!confirm("¿Estás seguro de que querés eliminar este evento?")) return;
  try {
    const Evento = Parse.Object.extend("Evento");
    const query = new Parse.Query(Evento);
    const obj = await query.get(id);
    await obj.destroy();
    await cargarEventos();
  } catch (error) {
    console.error("Error eliminando evento", error);
    alert(error.message || "Error al eliminar el evento");
  }
}

// Exponer funciones de edición/eliminación al scope global para los onclick
window.editarEvento = (id) => {
  const evento = eventos.find((e) => e.id === id);
  if (evento) abrirModal(evento);
};
window.eliminarEvento = eliminarEvento;

function inicializarPanel() {
  if (createEventBtn) createEventBtn.addEventListener("click", () => abrirModal());
  if (cancelBtn) cancelBtn.addEventListener("click", cerrarModal);
  if (eventForm) eventForm.addEventListener("submit", guardarEvento);
  if (logoutBtn) {
    logoutBtn.addEventListener("click", async () => {
      try {
        await Parse.User.logOut();
      } catch (e) {
        console.error('Error al cerrar sesión', e);
      }
      window.location.href = "index.html";
    });
  }
  const overlay = document.querySelector(".modal-overlay");
  if (overlay) overlay.addEventListener("click", cerrarModal);
  cargarEventos();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", inicializarPanel);
} else {
  inicializarPanel();
}
