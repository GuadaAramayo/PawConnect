// auth.js - Lógica de Autenticación y Guardias de Ruta

verificarGuardias();
inicializarEventosAuth();

// 1. GUARDIAS DE RUTA (Protección de pantallas)
function verificarGuardias() {
    const sesionActual = PawDB.obtenerSesion();
    
    // Convertimos la ruta a minúscula para la comprobación (muy útil al abrir archivos locales file://)
    const path = window.location.pathname.toLowerCase();

    const esModuloCliente = path.includes('/cliente/');
    const esModuloProfesional = path.includes('/profesional/');
    const esPantallaAuth = path.includes('login.html') || path.includes('registro.html');

    // REGLA: Si está en módulo cliente y no tiene acceso
    if (esModuloCliente) {
        if (!sesionActual) {
            window.location.href = '../login.html'; // No está logueado
            return;
        }
        if (sesionActual.rol !== 'cliente') {
            window.location.href = '../404.html'; // Es profesional intentando entrar a cliente
            return;
        }
    }

    // REGLA: Si está en módulo profesional y no tiene acceso
    if (esModuloProfesional) {
        if (!sesionActual) {
            window.location.href = '../login.html'; // No está logueado
            return;
        }
        if (sesionActual.rol !== 'profesional') {
            window.location.href = '../404.html'; // Es cliente intentando entrar a profesional
            return;
        }
    }

    // REGLA: Si ya está logueado e intenta entrar al login o registro, lo mandamos a su home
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

    // Formularios: Cambiar vista de formulario de registro según el rol elegido
    const radiosRol = document.getElementsByName('rol');
    if (radiosRol.length > 0) {
        radiosRol.forEach(radio => {
            radio.addEventListener('change', (e) => {
                const camposProfesional = document.getElementById('camposProfesional');
                const inputsPro = camposProfesional.querySelectorAll('input, select');
                
                if (e.target.value === 'profesional') {
                    camposProfesional.classList.remove('d-none');
                    // Hacer obligatorios los campos extra del profesional
                    inputsPro.forEach(input => input.setAttribute('required', 'true'));
                } else {
                    camposProfesional.classList.add('d-none');
                    // Quitar obligatoriedad para clientes
                    inputsPro.forEach(input => input.removeAttribute('required'));
                }
            });
        });
    }

    // Formulario: Login
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('email').value.trim();
            const password = document.getElementById('password').value.trim();
            const errorDiv = document.getElementById('loginError');
            errorDiv.classList.add('d-none');

            const usuarios = PawDB.obtenerUsuarios();
            // Búsqueda del usuario por credenciales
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

    // Formulario: Registro
    if (registroForm) {
        registroForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const errorDiv = document.getElementById('registerError');
            errorDiv.classList.add('d-none');

            const rol = document.querySelector('input[name="rol"]:checked').value;
            const email = document.getElementById('email').value.trim().toLowerCase();
            
            const usuarios = PawDB.obtenerUsuarios();
            
            // Validar si el email ya existe
            if (usuarios.some(u => u.email.toLowerCase() === email)) {
                errorDiv.textContent = "Este correo electrónico ya está registrado.";
                errorDiv.classList.remove('d-none');
                return;
            }

            // Construir el objeto del nuevo usuario
            const nuevoUsuario = {
                id: (rol === 'cliente' ? 'c' : 'p') + Date.now().toString(),
                rol: rol,
                nombre: document.getElementById('nombre').value.trim(),
                email: email,
                password: document.getElementById('password').value.trim(),
                telefono: document.getElementById('telefono').value.trim()
            };

            // Propiedades específicas por rol
            if (rol === 'cliente') {
                nuevoUsuario.mascotas = [];
            } else if (rol === 'profesional') {
                nuevoUsuario.categoria = document.getElementById('categoria').value;
                nuevoUsuario.provincia = document.getElementById('provincia').value.trim();
                nuevoUsuario.localidad = document.getElementById('localidad').value.trim();
                nuevoUsuario.precio = parseFloat(document.getElementById('precio').value);
                
                // Valores por defecto para que funcione el resto del sistema
                nuevoUsuario.foto = `https://ui-avatars.com/api/?name=${encodeURIComponent(nuevoUsuario.nombre)}&background=7dbdf7&color=fff`;
                nuevoUsuario.tipos_animales = [];
                nuevoUsuario.descripcion = "Aún no he escrito mi descripción.";
                nuevoUsuario.disponibilidad = "Lunes a Viernes";
                nuevoUsuario.huellitas_promedio = 0;
                nuevoUsuario.total_resenas = 0;
            }

            // Guardar
            usuarios.push(nuevoUsuario);
            PawDB.guardarUsuarios(usuarios);
            
            // Iniciar sesión instantáneamente tras registrar
            PawDB.iniciarSesion(nuevoUsuario);
            redirigirPorRol(nuevoUsuario.rol, false);
        });
    }

    // Acción Global: Botón Salir (Logout)
    if (btnLogout) {
        btnLogout.addEventListener('click', () => {
            PawDB.cerrarSesion();
        });
    }
}
