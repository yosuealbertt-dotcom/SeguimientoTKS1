// ===== REFERENCIAS =====
const formulario = document.getElementById("formulario");
const numero = document.getElementById("numero");
const codigo = document.getElementById("codigo");
const usuario = document.getElementById("usuario");
const descripcion = document.getElementById("descripcion");
const telefono = document.getElementById("telefono");

const listaTickets = document.getElementById("listaTickets");
const ticketsRevisar = document.getElementById("ticketsRevisar");

const buscarCodigo = document.getElementById("buscarCodigo");
const buscarEstado = document.getElementById("buscarEstado");
const buscarUsuario = document.getElementById("buscarUsuario");
const fechaInicio = document.getElementById("fechaInicio");
const fechaFin = document.getElementById("fechaFin");

const cPendiente = document.getElementById("cPendiente");
const cObservado = document.getElementById("cObservado");
const cResuelto = document.getElementById("cResuelto");

const rol = document.getElementById("rol");

// ===== DATOS =====
let tickets = JSON.parse(localStorage.getItem("tickets")) || [];
let tabActual = "todos";

// ===== FUNCIONES =====
function mostrarFormulario() { formulario.style.display = "block"; }

function crearTicket() {
    if (!numero.value || !codigo.value || !usuario.value || !descripcion.value || !telefono.value) {
        alert("Completa todos los campos");
        return;
    }

    tickets.push({
        id: Date.now(),
        numero: numero.value,
        codigo: codigo.value,
        usuario: usuario.value,
        descripcion: descripcion.value,
        telefono: telefono.value,
        fecha: new Date().toISOString(),
        estado: "Pendiente"
    });

    guardar();

    tabActual = "todos";
    buscarCodigo.value = "";
    buscarEstado.value = "";
    buscarUsuario.value = "";
    fechaInicio.value = "";
    fechaFin.value = "";

    formulario.style.display = "none";
    numero.value = "";
    codigo.value = "";
    usuario.value = "";
    descripcion.value = "";
    telefono.value = "";

    renderTickets();
}

function guardar() { localStorage.setItem("tickets", JSON.stringify(tickets)); }

function cambiarEstado(id, estado) {
    tickets = tickets.map(t => t.id === id ? { ...t, estado } : t);
    guardar();
    renderTickets();
}

function eliminarTicket(id) {
    if (confirm("¿Eliminar ticket?")) {
        tickets = tickets.filter(t => t.id !== id);
        guardar();
        renderTickets();
    }
}

function horasPasadas(fecha) { return (new Date() - new Date(fecha)) / (1000 * 60 * 60); }

function actualizarContadores() {
    cPendiente.textContent = "Pendientes: " + tickets.filter(t => t.estado === "Pendiente").length;
    cObservado.textContent = "Observados: " + tickets.filter(t => t.estado === "Observado").length;
    cResuelto.textContent = "Resueltos: " + tickets.filter(t => t.estado === "Resuelto").length;
}

function verTab(tab) { tabActual = tab; renderTickets(); }

function limpiarFiltros() {
    buscarCodigo.value = "";
    buscarEstado.value = "";
    buscarUsuario.value = "";
    fechaInicio.value = "";
    fechaFin.value = "";
    renderTickets();
}

function renderTickets() {
    listaTickets.innerHTML = "";
    ticketsRevisar.innerHTML = "";

    actualizarContadores();

    const codigoFiltro = buscarCodigo.value.toLowerCase();
    const estadoFiltro = buscarEstado.value;
    const usuarioFiltro = buscarUsuario.value;
    const fechaInicioVal = fechaInicio.value;
    const fechaFinVal = fechaFin.value;
    const esAdmin = rol.value === "admin";

    let lista = [...tickets].sort((a, b) => new Date(b.fecha) - new Date(a.fecha));

    lista
        .filter(t => {
            const okCodigo = t.codigo.toLowerCase().includes(codigoFiltro);
            const okEstado = estadoFiltro === "" || t.estado === estadoFiltro;
            const okUsuario = !usuarioFiltro || t.usuario === usuarioFiltro;
            const okTab = tabActual === "todos" || t.estado === tabActual;

            const fechaTicket = new Date(t.fecha);
            const okInicio = !fechaInicioVal || fechaTicket >= new Date(fechaInicioVal);
            const okFin = !fechaFinVal || fechaTicket <= new Date(fechaFinVal + "T23:59");

            return okCodigo && okEstado && okUsuario && okTab && okInicio && okFin;
        })
        .slice(0, 5) // últimos 5 tickets
        .forEach(t => {
            const horas = horasPasadas(t.fecha);
            const revisar = horas >= 3 && t.estado !== "Resuelto";

            const card = `
            <div class="ticket ${t.estado} ${revisar ? "revisar alerta" : ""}">
                <p><b>Ticket:</b> ${t.numero}</p>
                <p><b>Código:</b> ${t.codigo}</p>
                <p><b>Usuario:</b> ${t.usuario}</p>
                <p>${t.descripcion}</p>
                <p><b>Tel:</b> ${t.telefono}</p>
                <p class="hora">${new Date(t.fecha).toLocaleString()} | ${Math.floor(horas)} h</p>
                <p><b>Estado:</b> ${t.estado}</p>

                ${esAdmin ? `
                    <button onclick="cambiarEstado(${t.id}, 'Pendiente')">Pendiente</button>
                    <button onclick="cambiarEstado(${t.id}, 'Observado')">Observado</button>
                    <button onclick="cambiarEstado(${t.id}, 'Resuelto')">Resuelto</button>
                    <button onclick="eliminarTicket(${t.id})">Eliminar</button>
                ` : ""}
            </div>
            `;

            if (revisar) ticketsRevisar.innerHTML += card;
            else listaTickets.innerHTML += card;
        });
}

// Actualiza automáticamente cada minuto
setInterval(renderTickets, 60000);
renderTickets();
