(function(){
  // Elementos
  const lista = document.getElementById('listaSolicitudes');
  const buscador = document.getElementById('buscadorAprobados');
  const listaAprobados = document.getElementById('listaAprobados');

  const btnReporteGeneral = document.getElementById('btnReporteGeneral');
  const btnReporteAprobados = document.getElementById('btnReporteAprobados');

  const modal = document.getElementById('modalLogout');
  const btnLogout = document.getElementById('btnLogout');
  const confirmLogout = document.getElementById('confirmLogout');
  const cancelLogout = document.getElementById('cancelLogout');

  // Logo base64 para PDFs
  const LOGO_BASE64 = 'data:image/png;base64,PASTE_YOUR_BASE64_HERE';

  // Utils almacenamiento
  const getSolicitudes = () => {
    try { return JSON.parse(localStorage.getItem('solicitudesResidencia')) || []; }
    catch { return []; }
  };
  const setSolicitudes = (arr) => localStorage.setItem('solicitudesResidencia', JSON.stringify(arr));

  // ======== RENDER: Tabla principal (Solicitudes) ========
  function renderTabla(){
    const datos = getSolicitudes().sort((a,b)=> b.fecha - a.fecha);
    if(!datos.length){
      lista.innerHTML = '<p>No hay solicitudes registradas.</p>';
      return;
    }
    let html = `<table>
      <thead><tr>
        <th>ID</th><th>Nombre</th><th>Cédula</th><th>Carrera</th><th>Estado</th><th>Acciones</th>
      </tr></thead><tbody>`;
    datos.forEach(s=>{
      html += `
        <tr>
          <td>${s.id}</td>
          <td>${s.nombre}</td>
          <td>${s.cedula}</td>
          <td>${s.carrera}</td>
          <td><span class="etiqueta-estado ${s.estado.toLowerCase()}">${s.estado}</span></td>
          <td>
            <button class="btn-primary" data-action="aprobar" data-id="${s.id}" title="Aprobar">✔</button>
            <button class="btn-secondary" data-action="rechazar" data-id="${s.id}" title="Rechazar">✖</button>
          </td>
        </tr>`;
    });
    html += '</tbody></table>';
    lista.innerHTML = html;
  }

  // ======== RENDER: Panel derecho (Aprobados + búsqueda) ========
  function renderAprobados(filtro = ''){
    const arr = getSolicitudes()
      .filter(x=> x.estado === 'Aprobada')
      .filter(x=>{
        const q = filtro.trim().toLowerCase();
        if(!q) return true;
        return x.nombre.toLowerCase().includes(q) || x.cedula.toLowerCase().includes(q);
      })
      .sort((a,b)=> b.fecha - a.fecha);

    if(!arr.length){
      listaAprobados.innerHTML = `<p>No hay aprobados que coincidan.</p>`;
      return;
    }

    listaAprobados.innerHTML = arr.map(s => `
      <div class="item-mini">
        <div>
          <h4>${s.nombre}</h4>
          <p>Cédula: ${s.cedula} • Carrera: ${s.carrera}</p>
        </div>
        <div class="row">
          <button class="btn-primary" data-pdf="${s.id}" title="PDF Individual">📄</button>
        </div>
      </div>
    `).join('');
  }

  // ======== Estadísticas resumen ========
  function actualizarContadores(){
    const arr = getSolicitudes();
    document.getElementById('totalCount').textContent = arr.length;
    document.getElementById('pendCount').textContent = arr.filter(s=>s.estado==='Pendiente').length;
    document.getElementById('aprobCount').textContent = arr.filter(s=>s.estado==='Aprobada').length;
    document.getElementById('rechCount').textContent = arr.filter(s=>s.estado==='Rechazada').length;
  }

  // ======== Acciones tabla ========
  lista.addEventListener('click', (e)=>{
    const btn = e.target.closest('button[data-action]');
    if(!btn) return;
    const id = Number(btn.getAttribute('data-id'));
    const action = btn.getAttribute('data-action');
    const arr = getSolicitudes();
    const idx = arr.findIndex(x=>x.id===id);
    if(idx===-1) return;
    arr[idx].estado = (action==='aprobar') ? 'Aprobada' : 'Rechazada';
    setSolicitudes(arr);
    renderTabla(); renderAprobados(buscador.value); actualizarContadores();
  });

  // ======== Búsqueda aprobados ========
  buscador.addEventListener('input', ()=> renderAprobados(buscador.value));

  // ======== PDF: general / aprobados / individual ========
  function pdfHeader(doc){
    try{ doc.addImage(LOGO_BASE64, 'PNG', 30, 20, 80, 80); }catch{}
    doc.setFont('helvetica','bold'); doc.setFontSize(16);
    doc.text('Gestión de Residencias ULEAM', 130, 45);
    doc.setFont('helvetica','normal'); doc.setFontSize(11);
    doc.text(new Date().toLocaleString(), 130, 65);
  }

  function generarPDFLista(arr, titulo){
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit:'pt', format:'a4' });

  pdfHeader(doc);
  doc.setFont('helvetica','bold');
  doc.setFontSize(14);
  doc.text(titulo, 130, 95);

  let y = 130;
  const x = { id: 40, nombre: 120, cedula: 280, carrera: 400, estado: 520 };

  // Encabezados
  doc.setFont('helvetica','bold');
  doc.setFontSize(12);
  doc.text('ID', x.id, y);
  doc.text('Nombre', x.nombre, y);
  doc.text('Cédula', x.cedula, y);
  doc.text('Carrera', x.carrera, y);
  doc.text('Estado', x.estado, y);

  y += 8;
  doc.line(40, y, 560, y);
  y += 16;

  doc.setFont('helvetica','normal');
  doc.setFontSize(11);

  if (!arr.length) {
    doc.text('Sin registros.', 40, y);
  } else {
    arr.forEach(s => {
      if (y > 760) {
        doc.addPage();
        y = 60;
      }
      doc.text(String(s.id), x.id, y);
      doc.text(s.nombre, x.nombre, y);
      doc.text(s.cedula, x.cedula, y);
      doc.text(s.carrera, x.carrera, y);
      doc.text(s.estado, x.estado, y);
      y += 18;
    });
  }

  const suffix = titulo.toLowerCase().includes('aprobados') ? 'aprobados' : 'todas';
  doc.save(`reporte_${suffix}.pdf`);

  }

  function generarPDFIndividual(id){
    const s = getSolicitudes().find(x=>x.id===id);
    if(!s) return;
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit:'pt', format:'a4' });
    pdfHeader(doc);
    doc.setFont('helvetica','bold'); doc.setFontSize(14);
    doc.text('Constancia de Aprobación de Residencia', 130, 95);

    doc.setFont('helvetica','normal'); doc.setFontSize(12);
    const baseY = 140;
    doc.text(`ID: ${s.id}`, 30, baseY);
    doc.text(`Nombre: ${s.nombre}`, 30, baseY + 20);
    doc.text(`Cédula: ${s.cedula}`, 30, baseY + 40);
    doc.text(`Carrera: ${s.carrera}`, 30, baseY + 60);
    doc.text(`Estado: ${s.estado}`, 30, baseY + 80);
    doc.text(`Fecha de registro: ${new Date(s.fecha).toLocaleString()}`, 30, baseY + 100);

    doc.setFont('helvetica','italic'); doc.setFontSize(11);
    doc.text('La presente certifica la aprobación de la solicitud de residencia universitaria.', 30, baseY + 135);

    doc.save(`aprobado_${s.cedula}.pdf`);
  }

  // Botones de reportes
  btnReporteGeneral?.addEventListener('click', ()=>{
    generarPDFLista(getSolicitudes(), 'Reporte General de Solicitudes');
  });
  btnReporteAprobados?.addEventListener('click', ()=>{
    generarPDFLista(getSolicitudes().filter(s=>s.estado==='Aprobada'), 'Reporte de Estudiantes Aprobados');
  });

  // PDF individual desde panel derecho
  listaAprobados.addEventListener('click', (e)=>{
    const btn = e.target.closest('button[data-pdf]');
    if(!btn) return;
    generarPDFIndividual(Number(btn.getAttribute('data-pdf')));
  });

  // Tabs
  document.querySelectorAll('.tab-btn').forEach(btn=>{
    btn.addEventListener('click',()=>{
      document.querySelectorAll('.tab-btn').forEach(b=>b.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach(c=>c.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(btn.dataset.tab).classList.add('active');
    });
  });

  // Modal logout
  btnLogout.addEventListener('click', ()=> modal.classList.add('active'));
  cancelLogout.addEventListener('click', ()=> modal.classList.remove('active'));
  confirmLogout.addEventListener('click', ()=>{
    modal.classList.remove('active');
    localStorage.removeItem('sesionRol');
    localStorage.removeItem('sesionEmail');
    location.href='index.html';
  });

  // Init
  window.addEventListener('load', ()=>{
    renderTabla();
    renderAprobados('');
    actualizarContadores();
  });
})();
