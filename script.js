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
  mostrarEstudiantes();
}

function mostrarEstudiantes(filtrados = null) {
  let estudiantes = filtrados || JSON.parse(localStorage.getItem("estudiantes")) || [];
  const tabla = document.getElementById("tablaEstudiantes");
  tabla.innerHTML = "";

  estudiantes.forEach((est) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${est.nombre}</td>
      <td>${est.edad}</td>
      <td>${est.matricula}</td>
      <td>${est.curso}</td>
      <td>
        <button class="btn btn-info btn-sm me-1" onclick="verEstudiante(${est.id})">
          <i class="bi bi-eye-fill"></i>
        </button>
        <button class="btn btn-success btn-sm me-1" onclick="editarEstudiante(${est.id})">
          <i class="bi bi-pencil-fill"></i>
        </button>
        <button class="btn btn-danger btn-sm me-1" onclick="eliminarEstudiante(${est.id})">
          <i class="bi bi-trash-fill"></i>
        </button>
        <button class="btn btn-primary btn-sm" onclick="exportarPDF(${est.id})">
          <i class="bi bi-file-earmark-pdf-fill"></i>
        </button>
      </td>
    `;
    tabla.appendChild(row);
  });
}

function verEstudiante(id) {
  let estudiantes = JSON.parse(localStorage.getItem("estudiantes")) || [];
  const est = estudiantes.find((e) => e.id === id);
  if (!est) return;

  const contenido = `
    <p><strong>Nombre:</strong> ${est.nombre}</p>
    <p><strong>Edad:</strong> ${est.edad}</p>
    <p><strong>Matrícula:</strong> ${est.matricula}</p>
    <p><strong>Curso:</strong> ${est.curso}</p>
    <p><strong>Padre:</strong> ${est.padre} - <strong>Tel:</strong> ${est.telefonoPadre}</p>
    <p><strong>Madre:</strong> ${est.madre} - <strong>Tel:</strong> ${est.telefonoMadre}</p>
    <p><strong>Domicilio:</strong> ${est.domicilio}</p>
    <p><strong>Necesidades:</strong> ${est.necesidades || "-"}</p>
    <p><strong>Intervenciones:</strong> ${est.intervenciones || "-"}</p>
    <p><strong>Resultados:</strong> ${est.resultados || "-"}</p>
  `;

  document.getElementById("modalVerBody").innerHTML = contenido;
  const modal = new bootstrap.Modal(document.getElementById("modalVer"));
  modal.show();
}

function editarEstudiante(id) {
  let estudiantes = JSON.parse(localStorage.getItem("estudiantes")) || [];
  const estudiante = estudiantes.find((est) => est.id === id);

  if (estudiante) {
    document.getElementById("estudianteId").value = estudiante.id;
    document.getElementById("nombre").value = estudiante.nombre;
    document.getElementById("edad").value = estudiante.edad;
    document.getElementById("matricula").value = estudiante.matricula;
    document.getElementById("padre").value = estudiante.padre;
    document.getElementById("telefonoPadre").value = estudiante.telefonoPadre;
    document.getElementById("madre").value = estudiante.madre;
    document.getElementById("telefonoMadre").value = estudiante.telefonoMadre;
    document.getElementById("domicilio").value = estudiante.domicilio;
    document.getElementById("curso").value = estudiante.curso;
    document.getElementById("necesidades").value = estudiante.necesidades;
    document.getElementById("intervenciones").value = estudiante.intervenciones;
    document.getElementById("resultados").value = estudiante.resultados;
  }
}

function eliminarEstudiante(id) {
  let estudiantes = JSON.parse(localStorage.getItem("estudiantes")) || [];
  estudiantes = estudiantes.filter((est) => est.id !== id);
  localStorage.setItem("estudiantes", JSON.stringify(estudiantes));
  mostrarEstudiantes();
}

function aplicarFiltros() {
  let estudiantes = JSON.parse(localStorage.getItem("estudiantes")) || [];
  const nombreFiltro = document.getElementById("buscador").value.toLowerCase();
  const edadFiltro = document.getElementById("filtroEdad").value;
  const cursoFiltro = document.getElementById("filtroCurso").value.toLowerCase();

  let filtrados = estudiantes.filter((est) => {
    return (
      (!nombreFiltro || est.nombre.toLowerCase().includes(nombreFiltro)) &&
      (!edadFiltro || est.edad == edadFiltro) &&
      (!cursoFiltro || est.curso.toLowerCase().includes(cursoFiltro))
    );
  });

  mostrarEstudiantes(filtrados);
}

function limpiarFiltros() {
  document.getElementById("buscador").value = "";
  document.getElementById("filtroEdad").value = "";
  document.getElementById("filtroCurso").value = "";
  mostrarEstudiantes();
}

async function exportarPDF(id) {
  let estudiantes = JSON.parse(localStorage.getItem("estudiantes")) || [];
  const estudiante = estudiantes.find((est) => est.id === id);

  if (!estudiante) return;

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  doc.setFontSize(16);
  doc.text("Ficha del Estudiante", 10, 10);

  doc.setFontSize(12);
  doc.text(`Nombre: ${estudiante.nombre}`, 10, 20);
  doc.text(`Edad: ${estudiante.edad}`, 10, 30);
  doc.text(`Matrícula: ${estudiante.matricula}`, 10, 40);
  doc.text(`Curso: ${estudiante.curso}`, 10, 50);
  doc.text(`Padre: ${estudiante.padre} - Tel: ${estudiante.telefonoPadre}`, 10, 60);
  doc.text(`Madre: ${estudiante.madre} - Tel: ${estudiante.telefonoMadre}`, 10, 70);
  doc.text(`Domicilio: ${estudiante.domicilio}`, 10, 80);

  let y = 95;
  doc.text("Necesidades:", 10, y);
  doc.text(doc.splitTextToSize(estudiante.necesidades || "-", 180), 10, y + 10);

  y += 30;
  doc.text("Intervenciones:", 10, y);
  doc.text(doc.splitTextToSize(estudiante.intervenciones || "-", 180), 10, y + 10);

  y += 30;
  doc.text("Resultados:", 10, y);
  doc.text(doc.splitTextToSize(estudiante.resultados || "-", 180), 10, y + 10);

  doc.save(`${estudiante.nombre}.pdf`);
}

mostrarEstudiantes();

