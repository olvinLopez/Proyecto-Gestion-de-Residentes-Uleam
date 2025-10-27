(function () {
  const form = document.getElementById('formLogin');
  const usuario = document.getElementById('usuario');
  const contrasena = document.getElementById('contrasena');
  const rol = document.getElementById('rol');

  const errUsuario = document.getElementById('errUsuario');
  const errContrasena = document.getElementById('errContrasena');
  const errRol = document.getElementById('errRol');
  const mensaje = document.getElementById('mensaje');

  const togglePwd = document.getElementById('togglePwd');

  // Mostrar/ocultar contraseña
  togglePwd.addEventListener('click', () => {
    const isPwd = contrasena.type === 'password';
    contrasena.type = isPwd ? 'text' : 'password';
    togglePwd.textContent = isPwd ? '🙈' : '👁️';
  });

  function setError(input, errNode, msg){
    input.classList.add('is-invalid');
    errNode.textContent = msg;
  }
  function clearError(input, errNode){
    input.classList.remove('is-invalid');
    errNode.textContent = '';
  }

  // Credenciales válidas solicitadas
  const CREDS = {
    estudiante: { email: 'e@live.uleam.edu.ec', pass: '123' },
    profesor:   { email: 'p@live.uleam.edu.ec', pass: '123' }
  };

  form.addEventListener('submit', (e)=>{
    e.preventDefault();
    let ok = true;
    mensaje.textContent = '';

    // Validaciones
    const email = (usuario.value || '').trim().toLowerCase();
    const pass  = (contrasena.value || '').trim();
    const role  = (rol.value || '').trim();

    if(!email){
      setError(usuario, errUsuario, 'Ingresa tu correo institucional.');
      ok = false;
    } else {
      clearError(usuario, errUsuario);
    }

    if(!pass){
      setError(contrasena, errContrasena, 'La contraseña es obligatoria.');
      ok = false;
    } else if(pass.length < 3){
      setError(contrasena, errContrasena, 'Debe tener al menos 3 caracteres.');
      ok = false;
    } else {
      clearError(contrasena, errContrasena);
    }

    if(!role){
      setError(rol, errRol, 'Selecciona un rol.');
      ok = false;
    } else {
      clearError(rol, errRol);
    }

    if(!ok) return;

    // Validación estricta por rol
    const expected = CREDS[role];
    if(!expected){
      mensaje.textContent = '❌ Rol no válido.';
      return;
    }

    if(email !== expected.email || pass !== expected.pass){
      setError(usuario, errUsuario, 'Credenciales inválidas para el rol seleccionado.');
      setError(contrasena, errContrasena, 'Verifica tu correo y contraseña.');
      mensaje.textContent = '❌ Acceso denegado.';
      return;
    }

    // Guardar una clave simple del usuario (opcional)
    localStorage.setItem('sesionRol', role);
    localStorage.setItem('sesionEmail', email);

    // Redirigir según rol
    if(role === 'profesor'){
      mensaje.textContent = '✅ Bienvenido profesor.';
      setTimeout(()=> location.href = 'admin.html', 600);
    } else {
      mensaje.textContent = '✅ Bienvenido estudiante.';
      setTimeout(()=> location.href = 'estudiante.html', 600);
    }
  });
})();
