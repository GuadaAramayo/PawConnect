// auth.js - Lógica de Autenticación y Guardias de Ruta

verificarGuardias();
inicializarEventosAuth();

// 1. GUARDIAS DE RUTA (Protección de pantallas)
function verificarGuardias() {
    const sesionActual = PawDB.obtenerSesion();
    const path = window.location.pathname.toLowerCase();

    const esModuloCliente = path.includes('/cliente/');
    const esModuloProfesional = path.includes('/profesional/');
    const esPantallaAuth = path.includes('login.html') || path.includes('registro.html');

    if (esModuloCliente) {
        if (!sesionActual) { window.location.href = '../login.html'; return; }
        if (sesionActual.rol !== 'cliente') { window.location.href = '../index.html'; return; }
    }

    if (esModuloProfesional) {
        if (!sesionActual) { window.location.href = '../login.html'; return; }
        if (sesionActual.rol !== 'profesional') { window.location.href = '../index.html'; return; }
    }

    if (esPantallaAuth && sesionActual) {
        redirigirPorRol(sesionActual.rol, false);
    }
}

function redirigirPorRol(rol, desdeSubcarpeta) {
    const prefijo = desdeSubcarpeta ? '../' : '';
    if (rol === 'cliente') {
        window.location.href = prefijo + 'cliente/home.html';
    } else if (rol === 'profesional') {
        window.location.href = prefijo + 'profesional/dashboard.html';
    }
}

// 2. INICIALIZAR EVENTOS DE FORMULARIOS DE AUTENTICACIÓN
function inicializarEventosAuth() {
    const loginForm = document.getElementById('loginForm');
    const registroForm = document.getElementById('registroForm');
    const btnLogout = document.getElementById('btnLogout');

    // Mostrar/ocultar campos profesional según rol elegido
    const radiosRol = document.getElementsByName('rol');
    if (radiosRol.length > 0) {
        radiosRol.forEach(radio => {
            radio.addEventListener('change', (e) => {
                const camposProfesional = document.getElementById('camposProfesional');
                const inputsPro = camposProfesional.querySelectorAll('input, select, textarea');
                if (e.target.value === 'profesional') {
                    camposProfesional.classList.remove('d-none');
                    inputsPro.forEach(input => input.setAttribute('required', 'true'));
                } else {
                    camposProfesional.classList.add('d-none');
                    inputsPro.forEach(input => input.removeAttribute('required'));
                }
            });
        });
    }

    // Login
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('email').value.trim();
            const password = document.getElementById('password').value.trim();
            const errorDiv = document.getElementById('loginError');
            errorDiv.classList.add('d-none');

            const usuarios = PawDB.obtenerUsuarios();
            const userMatch = usuarios.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);

            if (userMatch) {
                PawDB.iniciarSesion(userMatch);
                redirigirPorRol(userMatch.rol, false);
            } else {
                errorDiv.textContent = "Credenciales incorrectas. Inténtalo de nuevo.";
                errorDiv.classList.remove('d-none');
            }
        });
    }

    // Registro
    if (registroForm) {
        registroForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const errorDiv = document.getElementById('registerError');
            errorDiv.classList.add('d-none');

            const rol = document.querySelector('input[name="rol"]:checked').value;
            const email = document.getElementById('email').value.trim().toLowerCase();
            const nombre = document.getElementById('nombre').value.trim();
            const apellido = document.getElementById('apellido').value.trim();

            const usuarios = PawDB.obtenerUsuarios();

            if (usuarios.some(u => u.email.toLowerCase() === email)) {
                errorDiv.textContent = "Este correo electrónico ya está registrado.";
                errorDiv.classList.remove('d-none');
                return;
            }

            const nuevoUsuario = {
                id: (rol === 'cliente' ? 'c' : 'p') + Date.now().toString(),
                rol: rol,
                nombre: `${nombre} ${apellido}`.trim(),
                email: email,
                password: document.getElementById('password').value.trim(),
                telefono: document.getElementById('telefono').value.trim()
            };

            if (rol === 'cliente') {
                nuevoUsuario.mascotas = [];
            } else if (rol === 'profesional') {
                // Días seleccionados
                const diasSeleccionados = [...document.querySelectorAll('#contenedorDiasReg .btn-dia.activo')]
                    .map(b => b.dataset.dia);
                // Mascotas seleccionadas
                const mascotasSeleccionadas = [...document.querySelectorAll('#contenedorMascotasReg .btn-mascota.activo')]
                    .map(b => b.dataset.mascota);

                nuevoUsuario.categoria = document.getElementById('categoria').value;
                nuevoUsuario.descripcion = document.getElementById('descripcion').value.trim() || 'Aún no escribí mi descripción.';
                nuevoUsuario.provincia = document.getElementById('provincia').value;
                nuevoUsuario.localidad = document.getElementById('localidad').value;
                nuevoUsuario.precio = parseFloat(document.getElementById('precio').value) || 0;
                nuevoUsuario.disponibilidad = diasSeleccionados;
                nuevoUsuario.horarios = document.getElementById('horarios').value;
                nuevoUsuario.tipos_animales = mascotasSeleccionadas;
                nuevoUsuario.huellitas_promedio = 0;
                nuevoUsuario.total_resenas = 0;
            }

            usuarios.push(nuevoUsuario);
            PawDB.guardarUsuarios(usuarios);
            PawDB.iniciarSesion(nuevoUsuario);
            redirigirPorRol(nuevoUsuario.rol, false);
        });
    }

    // Logout
    if (btnLogout) {
        btnLogout.addEventListener('click', () => {
            PawDB.cerrarSesion();
        });
    }
}