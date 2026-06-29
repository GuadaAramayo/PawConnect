// cliente.js - Lógica y Controladores de las vistas del Cliente

(function initCliente() {
    // Seguridad adicional por las dudas
    const sesion = PawDB.obtenerSesion();
    if (!sesion || sesion.rol !== 'cliente') return;

    // Detectar en qué pantalla estamos según IDs clave de cada HTML
    if (document.getElementById('contenedorResultados')) initHomeCliente();
    if (document.getElementById('profNombre')) initPerfilProfesional();
    if (document.getElementById('formSolicitud')) initNuevaSolicitud();
    if (document.getElementById('historialTabs')) initHistorialCliente();
    if (document.getElementById('formCalificacion')) initCalificacion();
    if (document.getElementById('formNuevaMascota')) initPerfilCliente();
})();

// --- 1. HOME CLIENTE (BUSCADOR) ---
function initHomeCliente() {
    const contenedor = document.getElementById('contenedorResultados');
    const estadoVacio = document.getElementById('estadoVacio');
    const btnFiltrar = document.getElementById('btnFiltrar');

    const renderizarProfesionales = (filtros = {}) => {
        // Obtenemos todos los profesionales
        let profesionales = PawDB.obtenerUsuarios().filter(u => u.rol === 'profesional');

        // Aplicar Filtros (si existen)
        if (filtros.categoria) profesionales = profesionales.filter(p => p.categoria === filtros.categoria);
        if (filtros.mascota) profesionales = profesionales.filter(p => p.tipos_animales.includes(filtros.mascota) || p.tipos_animales.length === 0);
        if (filtros.huellitas && filtros.huellitas !== "0") profesionales = profesionales.filter(p => p.huellitas_promedio >= parseInt(filtros.huellitas));
        if (filtros.localidad) {
            const loc = filtros.localidad.toLowerCase();
            profesionales = profesionales.filter(p => p.localidad.toLowerCase().includes(loc) || p.provincia.toLowerCase().includes(loc));
        }

        // Renderizado
        contenedor.innerHTML = '';
        if (profesionales.length === 0) {
            estadoVacio.style.display = 'block';
            contenedor.appendChild(estadoVacio);
        } else {
            estadoVacio.style.display = 'none';
            profesionales.forEach(p => {
                const col = document.createElement('div');
                col.className = 'col-md-6 col-lg-4';
                col.innerHTML = `
                    <div class="paw-card p-4 h-100 d-flex flex-column">
                        <div class="d-flex align-items-center mb-3">
                            <img src="${p.foto}" alt="${p.nombre}" class="rounded-circle me-3" style="width: 60px; height: 60px; object-fit:cover;">
                            <div>
                                <h5 class="title-chewy mb-0">${p.nombre}</h5>
                                <span class="paw-badge">${p.categoria}</span>
                            </div>
                        </div>
                        <p class="small text-muted mb-2"><i class="bi bi-geo-alt"></i> ${p.localidad}, ${p.provincia}</p>
                        <div class="huellitas-container mb-3">
                            <i class="bi bi-heptagon-fill"></i> ${p.huellitas_promedio.toFixed(1)} (${p.total_resenas} reseñas)
                        </div>
                        <h4 class="text-dark fw-bold mb-3">$${p.precio}<span class="fs-6 fw-normal text-muted">/srv</span></h4>
                        <button class="btn btn-paw-outline mt-auto w-100" onclick="verPerfilProfesional('${p.id}')">Ver Perfil</button>
                    </div>
                `;
                contenedor.appendChild(col);
            });
        }
    };

    // Función Global para redirigir al perfil de un profesional
    window.verPerfilProfesional = (id) => {
        localStorage.setItem('pawconnect_prof_seleccionado', id);
        window.location.href = 'perfil-profesional.html';
    };

    // Evento de búsqueda
    btnFiltrar.addEventListener('click', () => {
        const filtros = {
            categoria: document.getElementById('filtroCategoria').value,
            mascota: document.getElementById('filtroMascota').value,
            huellitas: document.getElementById('filtroHuellitas').value,
            localidad: document.getElementById('filtroLocalidad').value.trim()
        };
        renderizarProfesionales(filtros);
    });

    // Carga inicial
    renderizarProfesionales();
}

// --- 2. PERFIL DEL PROFESIONAL ---
function initPerfilProfesional() {
    const profId = localStorage.getItem('pawconnect_prof_seleccionado');
    if (!profId) {
        window.location.href = 'home.html';
        return;
    }

    const prof = PawDB.obtenerUsuarioPorId(profId);
    
    // Rellenar datos
    document.getElementById('profFoto').src = prof.foto;
    document.getElementById('profCategoria').textContent = prof.categoria;
    document.getElementById('profNombre').textContent = prof.nombre;
    document.getElementById('profUbicacion').textContent = `${prof.localidad}, ${prof.provincia}`;
    
    // Render huellitas
    let estrellasHTML = '';
    const nota = Math.round(prof.huellitas_promedio);
    for(let i=1; i<=5; i++) {
        estrellasHTML += `<i class="bi bi-heptagon-fill ${i <= nota ? 'huellita-activa' : 'huellita-inactiva'}"></i> `;
    }
    document.getElementById('profHuellitas').innerHTML = estrellasHTML;
    document.getElementById('profTotalResenas').textContent = prof.total_resenas;
    
    document.getElementById('profDescripcion').textContent = prof.descripcion;
    document.getElementById('profDisponibilidad').textContent = prof.disponibilidad;
    document.getElementById('profPrecio').textContent = prof.precio;

    // Badges de Mascotas
    const contMascotas = document.getElementById('profMascotas');
    if (prof.tipos_animales && prof.tipos_animales.length > 0) {
        prof.tipos_animales.forEach(t => {
            const span = document.createElement('span');
            span.className = 'badge bg-secondary';
            span.textContent = t;
            contMascotas.appendChild(span);
        });
    } else {
        contMascotas.innerHTML = '<span class="text-muted small">Acepta todos los tipos</span>';
    }

    // Botón solicitar
    document.getElementById('btnSolicitar').addEventListener('click', () => {
        window.location.href = 'nueva-solicitud.html';
    });

    // Renderizar reseñas/comentarios del profesional
    const contResenas = document.getElementById('contenedorResenas');
    if (contResenas) {
        const resenas = PawDB.obtenerResenas().filter(r => r.profesionalId === profId);
        if (resenas.length > 0) {
            contResenas.innerHTML = ''; // Limpiar todo (incluido el mensaje sin reseñas)
            resenas.reverse().forEach(r => {
                const div = document.createElement('div');
                div.className = 'border-bottom py-3';
                const estrellas = '<span style="color:#f2c76b">' + '★'.repeat(r.estrellas) + '☆'.repeat(5 - r.estrellas) + '</span>';
                div.innerHTML = `
                    <div class="d-flex justify-content-between align-items-center mb-1">
                        <strong class="text-dark">${r.clienteNombre}</strong>
                        <span class="text-muted small">${r.fecha}</span>
                    </div>
                    <div class="mb-2 small">${estrellas}</div>
                    <p class="mb-0 text-secondary italic small">"${r.comentario || 'Sin comentarios.'}"</p>
                `;
                contResenas.appendChild(div);
            });
        } else {
            contResenas.innerHTML = '<p class="text-muted" id="sinResenasMsg">Aún no hay reseñas para este profesional.</p>';
        }
    }
}

// --- 3. NUEVA SOLICITUD ---
function initNuevaSolicitud() {
    const profId = localStorage.getItem('pawconnect_prof_seleccionado');
    if (!profId) { window.location.href = 'home.html'; return; }
    
    const prof = PawDB.obtenerUsuarioPorId(profId);
    document.getElementById('nombreProfSolicitado').textContent = prof.nombre;

    const sesion = PawDB.obtenerSesion();
    const selectMascota = document.getElementById('mascotaSelect');
    
    // Llenar select con las mascotas del cliente
    sesion.mascotas.forEach(m => {
        const option = document.createElement('option');
        option.value = m.id;
        option.textContent = `${m.nombre} (${m.tipo})`;
        selectMascota.appendChild(option);
    });

    document.getElementById('formSolicitud').addEventListener('submit', (e) => {
        e.preventDefault();
        const mascotaId = selectMascota.value;
        const mascota = sesion.mascotas.find(m => m.id === mascotaId);
        
        // Estructura de la Solicitud
        const nuevaSolicitud = {
            id: 's' + Date.now(),
            clienteId: sesion.id,
            clienteNombre: sesion.nombre,
            profesionalId: prof.id,
            profesionalNombre: prof.nombre,
            profesionalTel: prof.telefono,
            mascota: mascota,
            fecha: document.getElementById('fechaSolicitud').value,
            franja: document.getElementById('franjaHoraria').value,
            mensaje: document.getElementById('mensajeSolicitud').value.trim(),
            estado: 'Pendiente', // Pendiente, Aceptada, Completada, Rechazada, Cancelada
            resenada: false
        };

        const solicitudes = PawDB.obtenerSolicitudes();
        solicitudes.push(nuevaSolicitud);
        PawDB.guardarSolicitudes(solicitudes);

        window.location.href = 'historial.html';
    });
}

// --- 4. HISTORIAL DE SOLICITUDES ---
function initHistorialCliente() {
    const sesion = PawDB.obtenerSesion();
    const contenedorActivas = document.getElementById('contenedorActivas');
    const contenedorPasadas = document.getElementById('contenedorPasadas');
    let idParaCancelar = null;

    const renderizarHistorial = () => {
        const solicitudes = PawDB.obtenerSolicitudes().filter(s => s.clienteId === sesion.id);
        
        contenedorActivas.innerHTML = '';
        contenedorPasadas.innerHTML = '';

        const activas = solicitudes.filter(s => s.estado === 'Pendiente' || s.estado === 'Aceptada');
        const pasadas = solicitudes.filter(s => s.estado === 'Completada' || s.estado === 'Rechazada' || s.estado === 'Cancelada');

        // Función para renderizar card
        const crearCard = (s) => {
            let colorEstado = 'secondary';
            if (s.estado === 'Pendiente') colorEstado = 'warning text-dark';
            if (s.estado === 'Aceptada') colorEstado = 'primary';
            if (s.estado === 'Completada') colorEstado = 'success';
            if (s.estado === 'Rechazada' || s.estado === 'Cancelada') colorEstado = 'danger';

            let botonesHTML = '';
            // Regla de Negocio: Cancelar si está pendiente
            if (s.estado === 'Pendiente') {
                botonesHTML = `<button class="btn btn-outline-danger btn-sm" onclick="abrirModalCancelar('${s.id}')">Cancelar Solicitud</button>`;
            } 
            // Regla de Negocio obligatoria: Botón WhatsApp SOLO cuando está Aceptada
            else if (s.estado === 'Aceptada') {
                const mensajeWa = encodeURIComponent(`Hola ${s.profesionalNombre}, soy ${s.clienteNombre}. Te escribo por el servicio de ${s.mascota.nombre} para el ${s.fecha}.`);
                botonesHTML = `<a href="https://wa.me/${s.profesionalTel}?text=${mensajeWa}" target="_blank" class="btn btn-success btn-sm"><i class="bi bi-whatsapp"></i> Contactar al Profesional</a>`;
            } 
            // Regla de Negocio obligatoria: Reseñar SOLO si está Completada
            else if (s.estado === 'Completada' && !s.resenada) {
                botonesHTML = `<button class="btn btn-paw btn-sm" onclick="calificar('${s.id}')">Calificar Servicio</button>`;
            }

            const col = document.createElement('div');
            col.className = 'col-md-6';
            col.innerHTML = `
                <div class="paw-card p-4">
                    <div class="d-flex justify-content-between align-items-start mb-3">
                        <h5 class="title-chewy mb-0 text-dark">${s.profesionalNombre}</h5>
                        <span class="badge bg-${colorEstado}">${s.estado}</span>
                    </div>
                    <p class="mb-1 text-muted"><i class="bi bi-calendar"></i> ${s.fecha} | ${s.franja}</p>
                    <p class="mb-3 text-muted"><i class="bi bi-hearts text-primary"></i> Mascota: ${s.mascota.nombre} (${s.mascota.tipo})</p>
                    <div class="d-flex gap-2">
                        ${botonesHTML}
                    </div>
                </div>
            `;
            return col;
        };

        if (activas.length === 0) contenedorActivas.innerHTML = '<p class="text-muted w-100 text-center py-4">No tienes solicitudes en curso.</p>';
        activas.forEach(s => contenedorActivas.appendChild(crearCard(s)));

        if (pasadas.length === 0) contenedorPasadas.innerHTML = '<p class="text-muted w-100 text-center py-4">No hay registro en tu historial.</p>';
        pasadas.forEach(s => contenedorPasadas.appendChild(crearCard(s)));
    };

    window.abrirModalCancelar = (id) => {
        idParaCancelar = id;
        const modal = new bootstrap.Modal(document.getElementById('cancelarModal'));
        modal.show();
    };

    document.getElementById('btnConfirmarCancelar').addEventListener('click', () => {
        if (!idParaCancelar) return;
        const solicitudes = PawDB.obtenerSolicitudes();
        const index = solicitudes.findIndex(s => s.id === idParaCancelar);
        if (index !== -1) {
            solicitudes[index].estado = 'Cancelada';
            PawDB.guardarSolicitudes(solicitudes);
            
            const modalEl = document.getElementById('cancelarModal');
            const modal = bootstrap.Modal.getInstance(modalEl);
            modal.hide();
            
            // Remover el backdrop gris si queda pegado
            const backdrops = document.querySelectorAll('.modal-backdrop');
            backdrops.forEach(b => b.remove());

            renderizarHistorial();
        }
    });

    window.calificar = (id) => {
        localStorage.setItem('pawconnect_solicitud_calificar', id);
        window.location.href = 'calificacion.html';
    };

    renderizarHistorial();
}

// --- 5. CALIFICACIÓN (RESEÑAS) ---
function initCalificacion() {
    const solicitudId = localStorage.getItem('pawconnect_solicitud_calificar');
    if (!solicitudId) { window.location.href = 'historial.html'; return; }

    const solicitudes = PawDB.obtenerSolicitudes();
    const solicitud = solicitudes.find(s => s.id === solicitudId);
    
    // Validación de seguridad para que no califique algo no completado
    if (!solicitud || solicitud.estado !== 'Completada' || solicitud.resenada) {
        window.location.href = 'historial.html';
        return;
    }

    document.getElementById('calificarNombreProf').textContent = solicitud.profesionalNombre;

    let valorSeleccionado = 0;
    const huellitas = document.querySelectorAll('.huellita-selector');
    
    // Interfaz interactiva de las huellitas
    huellitas.forEach(h => {
        h.addEventListener('click', (e) => {
            valorSeleccionado = parseInt(e.target.dataset.valor);
            document.getElementById('puntaje').value = valorSeleccionado;
            
            huellitas.forEach(hu => {
                if (parseInt(hu.dataset.valor) <= valorSeleccionado) {
                    hu.classList.remove('huellita-inactiva');
                    hu.classList.add('huellita-activa');
                } else {
                    hu.classList.remove('huellita-activa');
                    hu.classList.add('huellita-inactiva');
                }
            });
        });
    });

    document.getElementById('formCalificacion').addEventListener('submit', (e) => {
        e.preventDefault();
        if (valorSeleccionado === 0) {
            alert('Por favor, toca una huellita para dar tu puntuación.');
            return;
        }

        // 1. Marcar solicitud como reseñada
        solicitud.resenada = true;
        PawDB.guardarSolicitudes(solicitudes);

        // 2. Actualizar las métricas del profesional
        const usuarios = PawDB.obtenerUsuarios();
        const profIndex = usuarios.findIndex(u => u.id === solicitud.profesionalId);
        
        if (profIndex !== -1) {
            const prof = usuarios[profIndex];
            const nuevoTotal = prof.total_resenas + 1;
            const sumaAnterior = prof.huellitas_promedio * prof.total_resenas;
            prof.huellitas_promedio = (sumaAnterior + valorSeleccionado) / nuevoTotal;
            prof.total_resenas = nuevoTotal;
            PawDB.guardarUsuarios(usuarios);
        }

        // 3. Guardar la reseña en localStorage
        const resenas = PawDB.obtenerResenas();
        const nuevaResena = {
            id: 'r' + Date.now().toString(),
            solicitudId: solicitud.id,
            clienteId: solicitud.clienteId,
            clienteNombre: solicitud.clienteNombre,
            profesionalId: solicitud.profesionalId,
            estrellas: valorSeleccionado,
            comentario: document.getElementById('comentarioResena').value.trim(),
            fecha: new Date().toLocaleDateString('es-AR')
        };
        resenas.push(nuevaResena);
        PawDB.guardarResenas(resenas);

        window.location.href = 'historial.html';
    });
}

// --- 6. PERFIL DEL CLIENTE (MASCOTAS) ---
function initPerfilCliente() {
    const sesion = PawDB.obtenerSesion();
    
    document.getElementById('perfilNombre').textContent = sesion.nombre;
    document.getElementById('perfilEmail').textContent = sesion.email;
    document.getElementById('perfilTelefono').textContent = sesion.telefono;

    const listaMascotas = document.getElementById('listaMascotas');
    
    const renderizarMascotas = () => {
        listaMascotas.innerHTML = '';
        if (sesion.mascotas.length === 0) {
            listaMascotas.innerHTML = '<p class="text-muted py-3">No tienes mascotas registradas.</p>';
            return;
        }
        sesion.mascotas.forEach(m => {
            const div = document.createElement('div');
            div.className = 'col-md-6';
            div.innerHTML = `
                <div class="paw-card p-3 d-flex justify-content-between align-items-center h-100">
                    <div>
                        <h5 class="mb-1 title-chewy text-dark">${m.nombre}</h5>
                        <p class="mb-0 text-muted small">${m.tipo} - ${m.edad} año(s)</p>
                    </div>
                    <i class="bi bi-suit-heart-fill fs-3 text-primary"></i>
                </div>
            `;
            listaMascotas.appendChild(div);
        });
    };

    renderizarMascotas();

    document.getElementById('formNuevaMascota').addEventListener('submit', (e) => {
        e.preventDefault();
        const nuevaMascota = {
            id: 'm' + Date.now(),
            nombre: document.getElementById('mascotaNombre').value.trim(),
            tipo: document.getElementById('mascotaTipo').value,
            edad: parseInt(document.getElementById('mascotaEdad').value)
        };

        // Guardar en sesión local
        sesion.mascotas.push(nuevaMascota);
        PawDB.iniciarSesion(sesion); 

        // Guardar en la DB principal de usuarios
        const usuarios = PawDB.obtenerUsuarios();
        const uIndex = usuarios.findIndex(u => u.id === sesion.id);
        if (uIndex !== -1) {
            usuarios[uIndex].mascotas = sesion.mascotas;
            PawDB.guardarUsuarios(usuarios);
        }

        renderizarMascotas();
        
        // Cerrar modal correctamente
        const modalEl = document.getElementById('modalNuevaMascota');
        const modal = bootstrap.Modal.getInstance(modalEl);
        modal.hide();
        document.getElementById('formNuevaMascota').reset();
    });
}
