window.onload = function() {
  generarReporte();
};

function generarReporte() {
  const contenedor = document.getElementById("resumen");
  contenedor.innerHTML = "";

  const solicitudGuardada = localStorage.getItem("solicitudEstudiante");

  if (!solicitudGuardada) {
    contenedor.innerHTML = "<p>No existen solicitudes registradas.</p>";
    return;
  }

  const solicitud = JSON.parse(solicitudGuardada);
  let total = 1;
  let pendientes = solicitud.estado === "Pendiente" ? 1 : 0;
  let aprobadas = solicitud.estado === "Aprobada" ? 1 : 0;
  let rechazadas = solicitud.estado === "Rechazada" ? 1 : 0;

  contenedor.innerHTML = `
    <div class="card-reporte total">Total de solicitudes: ${total}</div>
    <div class="card-reporte pendiente">Pendientes: ${pendientes}</div>
    <div class="card-reporte aprobada">Aprobadas: ${aprobadas}</div>
    <div class="card-reporte rechazada">Rechazadas: ${rechazadas}</div>
  `;
}

function volverPanel() {
  window.location.href = "admin.html";
}
