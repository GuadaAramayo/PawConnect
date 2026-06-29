// profesional.js - Lógica y Controladores de las vistas del Profesional

// (El primer duplicado obsoleto de initPerfilProf fue removido de aquí para evitar conflictos)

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

    // Últimas reseñas recibidas
    const contenedorResenasDash = document.getElementById('contenedorResenasDash');
    if (contenedorResenasDash) {
        const resenas = PawDB.obtenerResenas().filter(r => r.profesionalId === prof.id);
        if (resenas.length > 0) {
            contenedorResenasDash.innerHTML = '';
            // Mostrar las últimas 4 reseñas recibidas (las más nuevas primero)
            resenas.reverse().slice(0, 4).forEach(r => {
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
                contenedorResenasDash.appendChild(div);
            });
        } else {
            contenedorResenasDash.innerHTML = '<p class="text-center text-muted py-3">Aún no has recibido reseñas.</p>';
        }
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
        if (s.estado === 'Completada') badgeClass = 'bg-success';
        if (s.estado === 'Rechazada' || s.estado === 'Cancelada') badgeClass = 'bg-danger';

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
// -------------------------------------------------------
// REEMPLAZAR SOLO LA FUNCIÓN initPerfilProf() en profesional.js
// -------------------------------------------------------

const localidadesPorProvincia = {
    "Buenos Aires": ["Bahía Blanca", "Belgrano", "Caballito", "Floresta", "La Plata", "Lomas de Zamora", "Mar del Plata", "Morón", "Palermo", "Quilmes", "San Isidro", "San Martín", "Tigre", "Vicente López"],
    "Catamarca": ["Andalgalá", "Belén", "Capital", "Santa Rosa", "Tinogasta"],
    "Chaco": ["Barranqueras", "Presidencia Roque Sáenz Peña", "Resistencia", "Villa Ángela"],
    "Chubut": ["Comodoro Rivadavia", "Esquel", "Puerto Madryn", "Rawson", "Trelew"],
    "Córdoba": ["Alta Gracia", "Bell Ville", "Capital", "Río Cuarto", "Río Tercero", "Villa Carlos Paz", "Villa María"],
    "Corrientes": ["Capital", "Curuzú Cuatiá", "Goya", "Mercedes", "Paso de los Libres"],
    "Entre Ríos": ["Concordia", "Gualeguaychú", "Paraná", "Uruguay", "Victoria"],
    "Formosa": ["Capital", "Clorinda", "El Colorado", "Pirané"],
    "Jujuy": ["Humahuaca", "Libertador General San Martín", "Palpalá", "San Salvador de Jujuy"],
    "La Pampa": ["General Pico", "Santa Rosa", "Toay"],
    "La Rioja": ["Capital", "Chilecito", "Famatina", "Vinchina"],
    "Mendoza": ["Capital", "Godoy Cruz", "Guaymallén", "Luján de Cuyo", "Maipú", "San Rafael"],
    "Misiones": ["Apóstoles", "Eldorado", "Oberá", "Posadas", "Puerto Iguazú"],
    "Neuquén": ["Capital", "Centenario", "Cutral Có", "San Martín de los Andes", "Zapala"],
    "Río Negro": ["Bariloche", "Cipolletti", "El Bolsón", "General Roca", "Viedma"],
    "Salta": ["Capital", "Cafayate", "Orán", "Rosario de la Frontera", "Tartagal"],
    "San Juan": ["Capital", "Caucete", "Rawson", "Rivadavia", "Santa Lucía"],
    "San Luis": ["Capital", "Merlo", "San Luis", "Villa Mercedes"],
    "Santa Cruz": ["Caleta Olivia", "El Calafate", "Puerto Deseado", "Río Gallegos"],
    "Santa Fe": ["Rafaela", "Reconquista", "Rosario", "Santa Fe", "Venado Tuerto", "Villa Constitución"],
    "Santiago del Estero": ["Capital", "La Banda", "Termas de Río Hondo"],
    "Tierra del Fuego": ["Río Grande", "Tolhuin", "Ushuaia"],
    "Tucumán": ["Banda del Río Salí", "Concepción", "San Miguel de Tucumán", "Tafí Viejo"]
};

function initPerfilProf() {
    const prof = obtenerProfFresco();

    // --- Separar nombre y apellido ---
    const partesNombre = (prof.nombre || '').trim().split(' ');
    const apellido = partesNombre.length > 1 ? partesNombre.slice(1).join(' ') : '';
    const nombre = partesNombre[0] || '';

    // --- Cargar campos del form ---
    document.getElementById('perfilNombre').value = nombre;
    document.getElementById('perfilApellido').value = apellido;
    document.getElementById('perfilDescripcion').value = prof.descripcion || '';
    document.getElementById('perfilEmail').value = prof.email || '';
    document.getElementById('perfilWhatsapp').value = prof.telefono || '';
    document.getElementById('perfilPrecio').value = prof.precio || 0;

    // Categoría (disabled, no editable)
    const selectCat = document.getElementById('perfilCategoria');
    selectCat.value = prof.categoria || '';
    selectCat.disabled = true;

    // Label tarifa según categoría
    const labelTarifa = document.getElementById('labelTarifa');
    labelTarifa.textContent = prof.categoria === 'Veterinario' ? 'Tarifa base por servicio ($)' : 'Tarifa base por hora ($)';

    // --- Provincia y Localidad ---
    const selectProv = document.getElementById('perfilProvincia');
    const selectLoc = document.getElementById('perfilLocalidad');

    function cargarLocalidades(provincia, localidadSeleccionada = '') {
        selectLoc.innerHTML = '<option value="">Seleccioná una localidad</option>';
        const localidades = localidadesPorProvincia[provincia] || [];
        localidades.forEach(loc => {
            const opt = document.createElement('option');
            opt.value = loc;
            opt.textContent = loc;
            if (loc === localidadSeleccionada) opt.selected = true;
            selectLoc.appendChild(opt);
        });
    }

    if (prof.provincia) {
        selectProv.value = prof.provincia;
        cargarLocalidades(prof.provincia, prof.localidad);
    }

    selectProv.addEventListener('change', () => {
        cargarLocalidades(selectProv.value);
    });

    // --- Horarios ---
    const selectHorarios = document.getElementById('perfilHorarios');
    if (prof.horarios) selectHorarios.value = prof.horarios;

    // --- Botones días ---
    const diasGuardados = Array.isArray(prof.disponibilidad) ? prof.disponibilidad : [];
    document.querySelectorAll('.btn-dia').forEach(btn => {
        if (diasGuardados.includes(btn.dataset.dia)) btn.classList.add('activo');
        btn.addEventListener('click', () => btn.classList.toggle('activo'));
    });

    // --- Botones mascotas ---
    const mascotasGuardadas = Array.isArray(prof.tipos_animales) ? prof.tipos_animales : [];
    document.querySelectorAll('.btn-mascota').forEach(btn => {
        if (mascotasGuardadas.includes(btn.dataset.mascota)) btn.classList.add('activo');
        btn.addEventListener('click', () => btn.classList.toggle('activo'));
    });

    // --- Actualizar panel izquierdo (info visible) ---
    function actualizarPanelInfo() {
        const n = document.getElementById('perfilNombre').value.trim();
        const a = document.getElementById('perfilApellido').value.trim();
        const nombreCompleto = `${n} ${a}`.trim();

        // Iniciales
        const iniciales = `${n.charAt(0)}${a.charAt(0)}`.toUpperCase();
        document.getElementById('avatarIniciales').textContent = iniciales || '--';
        document.getElementById('infoNombreCompleto').textContent = nombreCompleto || '-';
        document.getElementById('infoCategoria').textContent = prof.categoria || '-';

        // Huellitas
        const prom = prof.huellitas_promedio || 0;
        const estrellasLlenas = Math.round(prom);
        document.getElementById('infoHuellitas').innerHTML =
            '★'.repeat(estrellasLlenas) + '☆'.repeat(5 - estrellasLlenas) +
            ` <span class="text-muted fs-6">${prom.toFixed(1)} (${prof.total_resenas || 0} reseñas)</span>`;

        document.getElementById('infoDescripcion').textContent = document.getElementById('perfilDescripcion').value || '-';
        document.getElementById('infoEmail').textContent = document.getElementById('perfilEmail').value || '-';
        document.getElementById('infoWhatsapp').textContent = document.getElementById('perfilWhatsapp').value || '-';

        const prov = document.getElementById('perfilProvincia').value;
        const loc = document.getElementById('perfilLocalidad').value;
        document.getElementById('infoUbicacion').textContent = (prov && loc) ? `${loc}, ${prov}` : (prov || '-');

        const precio = document.getElementById('perfilPrecio').value;
        const labelT = prof.categoria === 'Veterinario' ? 'por servicio' : 'por hora';
        document.getElementById('infoTarifa').textContent = precio ? `$${Number(precio).toLocaleString('es-AR')} ${labelT}` : '-';

        // Días
        const diasActivos = [...document.querySelectorAll('.btn-dia.activo')].map(b => b.dataset.dia);
        const divDias = document.getElementById('infoDias');
        divDias.innerHTML = diasActivos.length
            ? diasActivos.map(d => `<span class="tag-dia">${d}</span>`).join('')
            : '-';

        // Horarios
        document.getElementById('infoHorarios').textContent = document.getElementById('perfilHorarios').value || '-';

        // Mascotas
        const mascotasActivas = [...document.querySelectorAll('.btn-mascota.activo')].map(b => b.dataset.mascota);
        const divMascotas = document.getElementById('infoMascotas');
        const iconos = { Perro: '🐶', Gato: '🐱', Conejo: '🐰', Ave: '🐦', Otro: '🐾' };
        divMascotas.innerHTML = mascotasActivas.length
            ? mascotasActivas.map(m => `<span class="tag-mascota">${iconos[m] || '🐾'} ${m}</span>`).join('')
            : '-';
    }

    // Actualizar panel en tiempo real
    actualizarPanelInfo();
    document.getElementById('formPerfilProf').addEventListener('input', actualizarPanelInfo);
    document.querySelectorAll('.btn-dia, .btn-mascota').forEach(btn => {
        btn.addEventListener('click', actualizarPanelInfo);
    });
    selectProv.addEventListener('change', actualizarPanelInfo);
    selectLoc.addEventListener('change', actualizarPanelInfo);

    // --- Guardar ---
    document.getElementById('formPerfilProf').addEventListener('submit', (e) => {
        e.preventDefault();

        const diasSeleccionados = [...document.querySelectorAll('.btn-dia.activo')].map(b => b.dataset.dia);
        const mascotasSeleccionadas = [...document.querySelectorAll('.btn-mascota.activo')].map(b => b.dataset.mascota);

        const n = document.getElementById('perfilNombre').value.trim();
        const a = document.getElementById('perfilApellido').value.trim();

        const usuarios = PawDB.obtenerUsuarios();
        const index = usuarios.findIndex(u => u.id === prof.id);

        if (index !== -1) {
            usuarios[index].nombre = `${n} ${a}`.trim();
            usuarios[index].descripcion = document.getElementById('perfilDescripcion').value.trim();
            usuarios[index].email = document.getElementById('perfilEmail').value.trim();
            usuarios[index].telefono = document.getElementById('perfilWhatsapp').value.trim();
            usuarios[index].provincia = document.getElementById('perfilProvincia').value;
            usuarios[index].localidad = document.getElementById('perfilLocalidad').value;
            usuarios[index].precio = parseFloat(document.getElementById('perfilPrecio').value);
            usuarios[index].disponibilidad = diasSeleccionados;
            usuarios[index].horarios = document.getElementById('perfilHorarios').value;
            usuarios[index].tipos_animales = mascotasSeleccionadas;

            PawDB.guardarUsuarios(usuarios);

            // Actualizar sesión activa también
            const sesionActualizada = PawDB.obtenerUsuarioPorId(prof.id);
            PawDB.iniciarSesion(sesionActualizada);

            alert('¡Perfil actualizado con éxito!');
            actualizarPanelInfo();
        }
    });
}

(function initProfesional() {
    const sesion = PawDB.obtenerSesion();
    if (!sesion || sesion.rol !== 'profesional') return;

    // Actualizar badges del nav/tabs globales si corresponde
    actualizarBadgesGlobales(sesion.id);

    // Detectar en qué pantalla estamos según IDs clave de cada HTML
    if (document.getElementById('dashNombre')) initDashboardProf();
    if (document.getElementById('formPerfilProf')) initPerfilProf();
    if (document.getElementById('listaPendientes')) initSolicitudesProf();
    if (document.getElementById('tablaHistorial')) initHistorialProf();
    if (document.getElementById('statTotal')) initEstadisticasProf();
})();

