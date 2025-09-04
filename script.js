
let paginaActual = 1;
const registrosPorPagina = 20; 

// Guardar / crear / actualizar
document.getElementById("estudianteForm").addEventListener("submit", guardarEstudiante);

function guardarEstudiante(e) {
  e.preventDefault();
  let estudiantes = JSON.parse(localStorage.getItem("estudiantes")) || [];

  const id = document.getElementById("estudianteId").value;
  const estudiante = {
    id: id ? Number(id) : Date.now(),
    nombre: document.getElementById("nombre").value,
    edad: document.getElementById("edad").value,
    matricula: document.getElementById("matricula").value,
    padre: document.getElementById("padre").value,
    telefonoPadre: document.getElementById("telefonoPadre").value,
    madre: document.getElementById("madre").value,
    telefonoMadre: document.getElementById("telefonoMadre").value,
    domicilio: document.getElementById("domicilio").value,
    curso: document.getElementById("curso").value,
    necesidades: document.getElementById("necesidades").value,
    intervenciones: document.getElementById("intervenciones").value,
    resultados: document.getElementById("resultados").value,
  };

  if (id) {
    estudiantes = estudiantes.map((est) => est.id === Number(id) ? estudiante : est);
  } else {
    estudiantes.push(estudiante);
  }

  localStorage.setItem("estudiantes", JSON.stringify(estudiantes));
  document.getElementById("estudianteForm").reset();
  document.getElementById("estudianteId").value = "";
  ajustarPaginaSiHaceFalta();
  mostrarEstudiantes();
}

// Helpers de datos
function getEstudiantes() {
  return JSON.parse(localStorage.getItem("estudiantes")) || [];
}

function getEstudiantesFiltrados() {
  const nombreFiltro = document.getElementById("buscador").value.toLowerCase();
  const edadFiltro = document.getElementById("filtroEdad").value;
  const cursoFiltro = document.getElementById("filtroCurso").value.toLowerCase();

  return getEstudiantes().filter((est) => {
    return (
      (!nombreFiltro || (est.nombre || "").toLowerCase().includes(nombreFiltro)) &&
      (!edadFiltro || String(est.edad) === String(edadFiltro)) &&
      (!cursoFiltro || (est.curso || "").toLowerCase().includes(cursoFiltro))
    );
  });
}

// Mostrar con paginación
function mostrarEstudiantes() {
  const tbody = document.getElementById("tablaEstudiantes");
  tbody.innerHTML = "";

  const lista = getEstudiantesFiltrados();
  const total = lista.length;
  const totalPaginas = Math.max(1, Math.ceil(total / registrosPorPagina));

  // Asegura que paginaActual esté en rango
  if (paginaActual > totalPaginas) paginaActual = totalPaginas;

  const inicio = (paginaActual - 1) * registrosPorPagina;
  const fin = inicio + registrosPorPagina;
  const pagina = lista.slice(inicio, fin);

  pagina.forEach((est) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${est.nombre || "-"}</td>
      <td>${est.edad || "-"}</td>
      <td>${est.matricula || "-"}</td>
      <td>${est.curso || "-"}</td>
      <td>
        <button class="btn btn-info btn-sm me-1" title="Ver" onclick="verEstudiante(${est.id})">
          <i class="bi bi-eye-fill"></i>
        </button>
        <button class="btn btn-success btn-sm me-1" title="Editar" onclick="editarEstudiante(${est.id})">
          <i class="bi bi-pencil-fill"></i>
        </button>
        <button class="btn btn-danger btn-sm me-1" title="Eliminar" onclick="eliminarEstudiante(${est.id})">
          <i class="bi bi-trash-fill"></i>
        </button>
        <button class="btn btn-primary btn-sm" title="Exportar PDF" onclick="exportarPDF(${est.id})">
          <i class="bi bi-file-earmark-pdf-fill"></i>
        </button>
      </td>
    `;
    tbody.appendChild(tr);
  });

  renderPaginacion(total, totalPaginas);
}

function renderPaginacion(total, totalPaginas) {
  const ul = document.getElementById("paginacion");
  ul.innerHTML = "";

  // Anterior
  ul.insertAdjacentHTML(
    "beforeend",
    `<li class="page-item ${paginaActual === 1 ? "disabled" : ""}">
       <button class="page-link" onclick="cambiarPagina(${paginaActual - 1})" tabindex="-1">
         <span aria-hidden="true">&laquo;</span>
       </button>
     </li>`
  );

  for (let i = 1; i <= totalPaginas; i++) {
    ul.insertAdjacentHTML(
      "beforeend",
      `<li class="page-item ${i === paginaActual ? "active" : ""}">
         <button class="page-link" onclick="cambiarPagina(${i})">${i}</button>
       </li>`
    );
  }

  // Siguiente
  ul.insertAdjacentHTML(
    "beforeend",
    `<li class="page-item ${paginaActual === totalPaginas ? "disabled" : ""}">
       <button class="page-link" onclick="cambiarPagina(${paginaActual + 1})">
         <span aria-hidden="true">&raquo;</span>
       </button>
     </li>`
  );
}

function cambiarPagina(nueva) {
  const total = getEstudiantesFiltrados().length;
  const totalPaginas = Math.max(1, Math.ceil(total / registrosPorPagina));
  if (nueva < 1 || nueva > totalPaginas) return;
  paginaActual = nueva;
  mostrarEstudiantes();
}

function ajustarPaginaSiHaceFalta() {
  const total = getEstudiantesFiltrados().length;
  const totalPaginas = Math.max(1, Math.ceil(total / registrosPorPagina));
  if (paginaActual > totalPaginas) paginaActual = totalPaginas;
}

// Ver (modal)
function verEstudiante(id) {
  const estudiantes = getEstudiantes();
  const est = estudiantes.find((e) => e.id === id);
  if (!est) return;

  const html = `
    <div class="row g-2">
      <div class="col-md-6"><strong>Nombre:</strong> ${est.nombre || "-"}</div>
      <div class="col-md-3"><strong>Edad:</strong> ${est.edad || "-"}</div>
      <div class="col-md-3"><strong>Matrícula:</strong> ${est.matricula || "-"}</div>
      <div class="col-md-6"><strong>Curso:</strong> ${est.curso || "-"}</div>
      <div class="col-md-6"><strong>Domicilio:</strong> ${est.domicilio || "-"}</div>
      <div class="col-md-6"><strong>Padre:</strong> ${est.padre || "-"} <small class="text-muted">(${est.telefonoPadre || "-"})</small></div>
      <div class="col-md-6"><strong>Madre:</strong> ${est.madre || "-"} <small class="text-muted">(${est.telefonoMadre || "-"})</small></div>
      <div class="col-12"><strong>Necesidades:</strong><br>${est.necesidades || "-"}</div>
      <div class="col-12"><strong>Intervenciones:</strong><br>${est.intervenciones || "-"}</div>
      <div class="col-12"><strong>Resultados:</strong><br>${est.resultados || "-"}</div>
    </div>
  `;
  document.getElementById("modalVerBody").innerHTML = html;
  new bootstrap.Modal(document.getElementById("modalVer")).show();
}

// Editar (carga en el formulario)
function editarEstudiante(id) {
  const estudiantes = getEstudiantes();
  const est = estudiantes.find((e) => e.id === id);
  if (!est) return;

  document.getElementById("estudianteId").value = est.id;
  document.getElementById("nombre").value = est.nombre || "";
  document.getElementById("edad").value = est.edad || "";
  document.getElementById("matricula").value = est.matricula || "";
  document.getElementById("padre").value = est.padre || "";
  document.getElementById("telefonoPadre").value = est.telefonoPadre || "";
  document.getElementById("madre").value = est.madre || "";
  document.getElementById("telefonoMadre").value = est.telefonoMadre || "";
  document.getElementById("domicilio").value = est.domicilio || "";
  document.getElementById("curso").value = est.curso || "";
  document.getElementById("necesidades").value = est.necesidades || "";
  document.getElementById("intervenciones").value = est.intervenciones || "";
  document.getElementById("resultados").value = est.resultados || "";
}

// Eliminar
function eliminarEstudiante(id) {
  if (!confirm("¿Seguro que deseas eliminar este estudiante?")) return;
  let estudiantes = getEstudiantes();
  estudiantes = estudiantes.filter((e) => e.id !== id);
  localStorage.setItem("estudiantes", JSON.stringify(estudiantes));
  ajustarPaginaSiHaceFalta();
  mostrarEstudiantes();
}

// Filtros
function aplicarFiltros() {
  paginaActual = 1;
  mostrarEstudiantes();
}

function limpiarFiltros() {
  document.getElementById("buscador").value = "";
  document.getElementById("filtroEdad").value = "";
  document.getElementById("filtroCurso").value = "";
  paginaActual = 1;
  mostrarEstudiantes();
}

// Exportar PDF
async function exportarPDF(id) {
  const estudiantes = getEstudiantes();
  const est = estudiantes.find((e) => e.id === id);
  if (!est) return;

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  doc.setFontSize(16);
  doc.text("Ficha del Estudiante", 10, 10);

  doc.setFontSize(12);
  doc.text(`Nombre: ${est.nombre || "-"}`, 10, 20);
  doc.text(`Edad: ${est.edad || "-"}`, 10, 30);
  doc.text(`Matrícula: ${est.matricula || "-"}`, 10, 40);
  doc.text(`Curso: ${est.curso || "-"}`, 10, 50);
  doc.text(`Padre: ${est.padre || "-"} - Tel: ${est.telefonoPadre || "-"}`, 10, 60);
  doc.text(`Madre: ${est.madre || "-"} - Tel: ${est.telefonoMadre || "-"}`, 10, 70);
  doc.text(`Domicilio: ${est.domicilio || "-"}`, 10, 80);

  let y = 95;
  doc.text("Necesidades:", 10, y);
  doc.text(doc.splitTextToSize(est.necesidades || "-", 180), 10, y + 10);

  y += 30;
  doc.text("Intervenciones:", 10, y);
  doc.text(doc.splitTextToSize(est.intervenciones || "-", 180), 10, y + 10);

  y += 30;
  doc.text("Resultados:", 10, y);
  doc.text(doc.splitTextToSize(est.resultados || "-", 180), 10, y + 10);

  doc.save(`${(est.nombre || "Estudiante")}.pdf`);
}


mostrarEstudiantes();


