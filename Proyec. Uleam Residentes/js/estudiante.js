(function(){
  const form = document.getElementById('formSolicitud');
  const nombre = document.getElementById('nombre');
  const cedula = document.getElementById('cedula');
  const carrera = document.getElementById('carrera');
  const motivo = document.getElementById('motivo');

  const errNombre = document.getElementById('errNombre');
  const errCedula = document.getElementById('errCedula');
  const errCarrera = document.getElementById('errCarrera');
  const errMotivo = document.getElementById('errMotivo');

  const estadoCard = document.getElementById('estadoCard');

  const getSolicitudes = () => {
    try{ return JSON.parse(localStorage.getItem('solicitudesResidencia')) || []; }
    catch{ return []; }
  };
  const setSolicitudes = (arr) => localStorage.setItem('solicitudesResidencia', JSON.stringify(arr));

  function pintarEstado(){
    const datos = getSolicitudes().sort((a,b)=> b.fecha - a.fecha);
    const ultima = datos[0];
    if(!ultima){ estadoCard.innerHTML = '<p>No tienes solicitudes aún.</p>'; return; }
    estadoCard.innerHTML = `
      <p><strong>Nombre:</strong> ${ultima.nombre}</p>
      <p><strong>Carrera:</strong> ${ultima.carrera}</p>
      <p><strong>Estado:</strong> <span class="etiqueta-estado ${ultima.estado.toLowerCase()}">${ultima.estado}</span></p>
      <p><strong>Fecha:</strong> ${new Date(ultima.fecha).toLocaleString()}</p>
    `;
  }

  window.addEventListener('load', pintarEstado);

  const setError = (input, node, msg)=>{ input.classList.add('is-invalid'); node.textContent = msg; };
  const clearError = (input, node)=>{ input.classList.remove('is-invalid'); node.textContent = ''; };

  form.addEventListener('submit', (e)=>{
    e.preventDefault();
    let ok = true;

    if(!nombre.value.trim()){ setError(nombre, errNombre,'El nombre es obligatorio.'); ok=false; }
    else if(nombre.value.trim().length < 3){ setError(nombre, errNombre,'Mínimo 3 caracteres.'); ok=false; }
    else { clearError(nombre, errNombre); }

    const ced = cedula.value.trim();
    if(!ced){ setError(cedula, errCedula,'La cédula es obligatoria.'); ok=false; }
    else if(!/^\d{10}$/.test(ced)){ setError(cedula, errCedula,'Debe tener 10 dígitos.'); ok=false; }
    else { clearError(cedula, errCedula); }

    if(!carrera.value.trim()){ setError(carrera, errCarrera,'La carrera es obligatoria.'); ok=false; }
    else { clearError(carrera, errCarrera); }

    if(!motivo.value.trim()){ setError(motivo, errMotivo,'El motivo es obligatorio.'); ok=false; }
    else if(motivo.value.trim().length < 10){ setError(motivo, errMotivo,'Mínimo 10 caracteres.'); ok=false; }
    else { clearError(motivo, errMotivo); }

    if(!ok) return;

    const arr = getSolicitudes();
    arr.push({
      id: Date.now(),
      fecha: Date.now(),
      nombre: nombre.value.trim(),
      cedula: ced,
      carrera: carrera.value.trim(),
      motivo: motivo.value.trim(),
      estado: 'Pendiente'
    });
    setSolicitudes(arr);

    form.reset();
    pintarEstado();
    alert('✅ Solicitud enviada. Estado inicial: Pendiente.');
  });
})();
