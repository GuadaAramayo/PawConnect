// profesional.js - Lógica y Controladores de las vistas del Profesional

(function initProfesional() {
    const sesion = PawDB.obtenerSesion();
    if (!sesion || sesion.rol !== 'profesional') return;

    // Actualizar notificaciones en el Navbar
    actualizarBadgesGlobales(sesion.id);

    // Enrutador interno basado en el DOM
    if (document.getElementById('dashPendientes')) initDashboardProf();
    if (document.getElementById('gestorTabs')) initSolicitudesProf();
    if (document.getElementById('tablaHistorial')) initHistorialProf();
    if (document.getElementById('statTotal')) initEstadisticasProf();
    if (document.getElementById('formPerfilProf')) initPerfilProf();
})();

// Obtener datos frescos del LocalStorage (por si un cliente dejó una reseña recientemente)
const obtenerProfFresco = () => {
    const sesion = PawDB.obtenerSesion();
    return PawDB.obtenerUsuarioPorId(sesion.id);
};

function actualizarBadgesGlobales(profId) {
    const solicitudes = PawDB.obtenerSolicitudes().filter(s => s.profesionalId === profId && s.estado === 'Pendiente');
    const badgeNav = document.getElementById('badge-nav');
    const badgeTabs = document.getElementById('badge-tabs');

    if (badgeNav) {
        badgeNav.textContent = solicitudes.length;
        if (solicitudes.length > 0) badgeNav.classList.remove('d-none');
        else badgeNav.classList.add('d-none');
    }
    if (badgeTabs) {
        badgeTabs.textContent = solicitudes.length;
        if (solicitudes.length > 0) badgeTabs.classList.remove('d-none');
        else badgeTabs.classList.add('d-none');
    }
}

// --- 1. DASHBOARD ---
function initDashboardProf() {
    const prof = obtenerProfFresco();
    document.getElementById('dashNombre').textContent = prof.nombre.split(' ')[0]; // Solo el primer nombre

    const solicitudes = PawDB.obtenerSolicitudes().filter(s => s.profesionalId === prof.id);
    const pendientes = solicitudes.filter(s => s.estado === 'Pendiente');
    const aceptadas = solicitudes.filter(s => s.estado === 'Aceptada');

    // Métricas rápidas
    document.getElementById('dashPendientes').textContent = pendientes.length;
    document.getElementById('dashAceptadas').textContent = aceptadas.length;
    document.getElementById('dashHuellitas').textContent = prof.huellitas_promedio.toFixed(1);

    // Próximos servicios
    const contenedorProximos = document.getElementById('contenedorProximos');
    if (aceptadas.length > 0) {
        contenedorProximos.innerHTML = '';
        // Mostramos máximo 3 servicios en el dashboard
        aceptadas.slice(0, 3).forEach(s => {
            const div = document.createElement('div');
            div.className = 'd-flex justify-content-between align-items-center border-bottom py-3';
            div.innerHTML = `
                <div>
                    <h6 class="mb-1 fw-bold text-dark">${s.fecha} - ${s.franja}</h6>
                    <p class="mb-0 text-muted small"><i class="bi bi-person"></i> Cliente: ${s.clienteNombre} | Mascota: ${s.mascota.nombre}</p>
                </div>
                <span class="badge bg-primary rounded-pill">En curso</span>
            `;
            contenedorProximos.appendChild(div);
        });
    }
}

// --- 2. GESTIÓN DE SOLICITUDES ---
function initSolicitudesProf() {
    const prof = obtenerProfFresco();
    let idAccionTemporal = null; // Para guardar el ID de la solicitud a modificar en los modales

    const renderizarListas = () => {
        const solicitudes = PawDB.obtenerSolicitudes().filter(s => s.profesionalId === prof.id);
        
        const pendientes = solicitudes.filter(s => s.estado === 'Pendiente');
        const aceptadas = solicitudes.filter(s => s.estado === 'Aceptada');

        const listaPend = document.getElementById('listaPendientes');
        const listaAcept = document.getElementById('listaAceptadas');
        const emptyPend = document.getElementById('emptyPendientes');
        const emptyAcept = document.getElementById('emptyAceptadas');

        listaPend.innerHTML = '';
        listaAcept.innerHTML = '';

        if (pendientes.length === 0) {
            emptyPend.style.display = 'block';
            listaPend.appendChild(emptyPend);
        } else {
            emptyPend.style.display = 'none';
            pendientes.forEach(s => {
                const col = document.createElement('div');
                col.className = 'col-md-6';
                col.innerHTML = `
                    <div class="paw-card p-4 border border-warning border-opacity-50">
                        <div class="d-flex justify-content-between align-items-start mb-2">
                            <h5 class="title-chewy text-dark">${s.clienteNombre}</h5>
                            <span class="badge bg-warning text-dark">Pendiente</span>
                        </div>
                        <p class="mb-1"><i class="bi bi-calendar"></i> ${s.fecha} | ${s.franja}</p>
                        <p class="mb-2"><i class="bi bi-balloon-heart"></i> Mascota: <strong>${s.mascota.nombre}</strong> (${s.mascota.tipo}, ${s.mascota.edad} años)</p>
                        ${s.mensaje ? `<div class="bg-light p-2 rounded mb-3 small text-muted">"${s.mensaje}"</div>` : '<div class="mb-3"></div>'}
                        <div class="d-flex gap-2">
                            <button class="btn btn-paw flex-grow-1" onclick="cambiarEstado('${s.id}', 'Aceptada')">Aceptar</button>
                            <button class="btn btn-outline-danger" onclick="abrirModalRechazo('${s.id}')">Rechazar</button>
                        </div>
                    </div>
                `;
                listaPend.appendChild(col);
            });
        }

        if (aceptadas.length === 0) {
            emptyAcept.style.display = 'block';
            listaAcept.appendChild(emptyAcept);
        } else {
            emptyAcept.style.display = 'none';
            aceptadas.forEach(s => {
                const col = document.createElement('div');
                col.className = 'col-md-6';
                col.innerHTML = `
                    <div class="paw-card p-4 border border-primary border-opacity-25">
                        <div class="d-flex justify-content-between align-items-start mb-2">
                            <h5 class="title-chewy text-dark">${s.clienteNombre}</h5>
                            <span class="badge bg-primary">En Curso</span>
                        </div>
                        <p class="mb-1"><i class="bi bi-calendar"></i> ${s.fecha} | ${s.franja}</p>
                        <p class="mb-3"><i class="bi bi-balloon-heart"></i> Mascota: <strong>${s.mascota.nombre}</strong> (${s.mascota.tipo})</p>
                        <button class="btn btn-success w-100" onclick="abrirModalCompletar('${s.id}')"><i class="bi bi-check2-circle"></i> Marcar como Completado</button>
                    </div>
                `;
                listaAcept.appendChild(col);
            });
        }
        
        actualizarBadgesGlobales(prof.id);
    };

    // Cambiar estado directo (Aceptar)
    window.cambiarEstado = (idSolicitud, nuevoEstado) => {
        const solicitudes = PawDB.obtenerSolicitudes();
        const index = solicitudes.findIndex(s => s.id === idSolicitud);
        if (index !== -1) {
            solicitudes[index].estado = nuevoEstado;
            PawDB.guardarSolicitudes(solicitudes);
            renderizarListas();
        }
    };

    // Modal Rechazo
    window.abrirModalRechazo = (id) => {
        idAccionTemporal = id;
        new bootstrap.Modal(document.getElementById('rechazarModal')).show();
    };
    document.getElementById('btnConfirmarRechazo').addEventListener('click', () => {
        if (idAccionTemporal) {
            cambiarEstado(idAccionTemporal, 'Rechazada');
            bootstrap.Modal.getInstance(document.getElementById('rechazarModal')).hide();
        }
    });

    // Modal Completar
    window.abrirModalCompletar = (id) => {
        idAccionTemporal = id;
        new bootstrap.Modal(document.getElementById('completarModal')).show();
    };
    document.getElementById('btnConfirmarCompletar').addEventListener('click', () => {
        if (idAccionTemporal) {
            cambiarEstado(idAccionTemporal, 'Completada');
            bootstrap.Modal.getInstance(document.getElementById('completarModal')).hide();
        }
    });

    renderizarListas();
}

// --- 3. HISTORIAL COMPLETO ---
function initHistorialProf() {
    const prof = obtenerProfFresco();
    const solicitudes = PawDB.obtenerSolicitudes().filter(s => s.profesionalId === prof.id);
    
    // Filtramos solo las que ya no están activas
    const pasadas = solicitudes.filter(s => ['Completada', 'Rechazada', 'Cancelada'].includes(s.estado));
    
    const tbody = document.getElementById('tablaHistorial');
    const emptyMsg = document.getElementById('emptyHistorial');

    if (pasadas.length === 0) {
        tbody.parentElement.classList.add('d-none');
        emptyMsg.classList.remove('d-none');
        return;
    }

    pasadas.forEach(s => {
        let badgeClass = 'bg-secondary';
        if(s.estado === 'Completada') badgeClass = 'bg-success';
        if(s.estado === 'Rechazada' || s.estado === 'Cancelada') badgeClass = 'bg-danger';

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${s.fecha}</td>
            <td class="fw-bold">${s.clienteNombre}</td>
            <td>${s.mascota.nombre} (${s.mascota.tipo})</td>
            <td><span class="badge ${badgeClass}">${s.estado}</span></td>
        `;
        tbody.appendChild(tr);
    });
}

// --- 4. ESTADÍSTICAS ---
function initEstadisticasProf() {
    const prof = obtenerProfFresco();
    const solicitudes = PawDB.obtenerSolicitudes().filter(s => s.profesionalId === prof.id);
    
    document.getElementById('statTotal').textContent = solicitudes.length;
    document.getElementById('statCompletadas').textContent = solicitudes.filter(s => s.estado === 'Completada').length;
    document.getElementById('statRechazadas').textContent = solicitudes.filter(s => s.estado === 'Rechazada').length;
    document.getElementById('statCanceladas').textContent = solicitudes.filter(s => s.estado === 'Cancelada').length;

    // Reputación
    document.getElementById('statHuellitas').textContent = prof.huellitas_promedio.toFixed(1);
    document.getElementById('statResenasTotal').textContent = prof.total_resenas;
}

// --- 5. PERFIL Y CONFIGURACIÓN ---
function initPerfilProf() {
    const prof = obtenerProfFresco();
    
    document.getElementById('imgPreview').src = prof.foto;
    document.getElementById('perfilNombre').value = prof.nombre;
    document.getElementById('perfilCategoria').value = prof.categoria;
    
    document.getElementById('perfilDescripcion').value = prof.descripcion || '';
    document.getElementById('perfilProvincia').value = prof.provincia || '';
    document.getElementById('perfilLocalidad').value = prof.localidad || '';
    document.getElementById('perfilPrecio').value = prof.precio || 0;
    document.getElementById('perfilDisponibilidad').value = prof.disponibilidad || '';

    document.getElementById('formPerfilProf').addEventListener('submit', (e) => {
        e.preventDefault();
        
        // Obtenemos de la DB global para guardar
        const usuarios = PawDB.obtenerUsuarios();
        const index = usuarios.findIndex(u => u.id === prof.id);
        
        if (index !== -1) {
            usuarios[index].descripcion = document.getElementById('perfilDescripcion').value.trim();
            usuarios[index].provincia = document.getElementById('perfilProvincia').value.trim();
            usuarios[index].localidad = document.getElementById('perfilLocalidad').value.trim();
            usuarios[index].precio = parseFloat(document.getElementById('perfilPrecio').value);
            usuarios[index].disponibilidad = document.getElementById('perfilDisponibilidad').value.trim();
            
            PawDB.guardarUsuarios(usuarios);
            alert('¡Tu perfil ha sido actualizado con éxito!');
        }
    });
}
