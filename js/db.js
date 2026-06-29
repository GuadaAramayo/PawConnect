// db.js - Gestión de LocalStorage y precarga de datos

const DB_KEYS = {
    USUARIOS: 'pawconnect_usuarios',
    SOLICITUDES: 'pawconnect_solicitudes',
    RESENAS: 'pawconnect_resenas',
    SESION_ACTIVA: 'pawconnect_sesion'
};

// --- DATOS INICIALES (PRECARGA OBLIGATORIA) ---
const usuariosIniciales = [
    // --- 5 CLIENTES ---
    {
        id: "c1",
        rol: "cliente",
        nombre: "María Gómez",
        email: "maria@correo.com",
        password: "123",
        telefono: "1122334455",
        mascotas: [{ id: "m1", nombre: "Luna", edad: 3, tipo: "Perro" }]
    },
    {
        id: "c2",
        rol: "cliente",
        nombre: "Carlos López",
        email: "carlos@correo.com",
        password: "123",
        telefono: "1122334456",
        mascotas: [{ id: "m2", nombre: "Milo", edad: 2, tipo: "Gato" }]
    },
    {
        id: "c3",
        rol: "cliente",
        nombre: "Ana Martínez",
        email: "ana@correo.com",
        password: "123",
        telefono: "1122334457",
        mascotas: [{ id: "m3", nombre: "Coco", edad: 1, tipo: "Ave" }]
    },
    {
        id: "c4",
        rol: "cliente",
        nombre: "Pedro Sánchez",
        email: "pedro@correo.com",
        password: "123",
        telefono: "1122334458",
        mascotas: [{ id: "m4", nombre: "Simba", edad: 5, tipo: "Perro" }]
    },
    {
        id: "c5",
        rol: "cliente",
        nombre: "Lucía Fernández",
        email: "lucia@correo.com",
        password: "123",
        telefono: "1122334459",
        mascotas: [{ id: "m5", nombre: "Oreo", edad: 2, tipo: "Conejo" }]
    },

    // --- 8 PROFESIONALES ---
    {
        id: "p1",
        rol: "profesional",
        categoria: "Paseador",
        nombre: "Juan Pérez",
        email: "juan@paseos.com",
        password: "123",
        telefono: "1155667788",
        foto: "https://ui-avatars.com/api/?name=Juan+Perez&background=7dbdf7&color=fff",
        tipos_animales: ["Perro"],
        descripcion: "Paseos recreativos y energéticos para tu perro.",
        provincia: "Buenos Aires",
        localidad: "Palermo",
        precio: 2500,
        disponibilidad: ["Lunes", "Miércoles", "Viernes"],
        huellitas_promedio: 4.8,
        total_resenas: 12
    },
    {
        id: "p2",
        rol: "profesional",
        categoria: "Veterinario",
        nombre: "Dra. Laura Díaz",
        email: "laura@vet.com",
        password: "123",
        telefono: "1155667789",
        foto: "https://ui-avatars.com/api/?name=Laura+Diaz&background=f2c76b&color=fff",
        tipos_animales: ["Perro", "Gato", "Conejo"],
        descripcion: "Atención clínica a domicilio. Emergencias y controles.",
        provincia: "Buenos Aires",
        localidad: "Belgrano",
        precio: 15000,
        disponibilidad: ["Lunes", "Martes", "Jueves", "Sábado"],
        huellitas_promedio: 5.0,
        total_resenas: 25
    },
    {
        id: "p3",
        rol: "profesional",
        categoria: "Cuidador",
        nombre: "Roberto Almeida",
        email: "roberto@cuidados.com",
        password: "123",
        telefono: "1155667790",
        foto: "https://ui-avatars.com/api/?name=Roberto+Almeida&background=43426d&color=fff",
        tipos_animales: ["Gato", "Ave"],
        descripcion: "Cuidado amoroso mientras estás de viaje.",
        provincia: "Córdoba",
        localidad: "Capital",
        precio: 5000,
        disponibilidad: ["Sábado", "Domingo"],
        huellitas_promedio: 4.5,
        total_resenas: 8
    },
    {
        id: "p4",
        rol: "profesional",
        categoria: "Paseador",
        nombre: "Sofía Ruiz",
        email: "sofia@paseos.com",
        password: "123",
        telefono: "1155667791",
        foto: "https://ui-avatars.com/api/?name=Sofia+Ruiz&background=7dbdf7&color=fff",
        tipos_animales: ["Perro"],
        descripcion: "Paseos en manada o individuales en parques.",
        provincia: "Santa Fe",
        localidad: "Rosario",
        precio: 2200,
        disponibilidad: ["Martes", "Jueves"],
        huellitas_promedio: 4.9,
        total_resenas: 30
    },
    {
        id: "p5",
        rol: "profesional",
        categoria: "Veterinario",
        nombre: "Dr. Martín Silva",
        email: "martin@vet.com",
        password: "123",
        telefono: "1155667792",
        foto: "https://ui-avatars.com/api/?name=Martin+Silva&background=f2c76b&color=fff",
        tipos_animales: ["Perro", "Gato", "Otro"],
        descripcion: "Especialista en animales exóticos y tradicionales.",
        provincia: "Mendoza",
        localidad: "Capital",
        precio: 18000,
        disponibilidad: ["Miércoles", "Viernes"],
        huellitas_promedio: 4.7,
        total_resenas: 15
    },
    {
        id: "p6",
        rol: "profesional",
        categoria: "Cuidador",
        nombre: "Valeria Castro",
        email: "valeria@cuidados.com",
        password: "123",
        telefono: "1155667793",
        foto: "https://ui-avatars.com/api/?name=Valeria+Castro&background=43426d&color=fff",
        tipos_animales: ["Perro", "Gato"],
        descripcion: "Tu mascota se sentirá como en casa en mi jardín.",
        provincia: "Buenos Aires",
        localidad: "Caballito",
        precio: 6000,
        disponibilidad: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes"],
        huellitas_promedio: 4.2,
        total_resenas: 5
    },
    {
        id: "p7",
        rol: "profesional",
        categoria: "Paseador",
        nombre: "Diego Moreno",
        email: "diego@paseos.com",
        password: "123",
        telefono: "1155667794",
        foto: "https://ui-avatars.com/api/?name=Diego+Moreno&background=7dbdf7&color=fff",
        tipos_animales: ["Perro"],
        descripcion: "Experiencia con razas grandes y enérgicas.",
        provincia: "Córdoba",
        localidad: "Villa Carlos Paz",
        precio: 3000,
        disponibilidad: ["Fines de semana"],
        huellitas_promedio: 4.6,
        total_resenas: 19
    },
    {
        id: "p8",
        rol: "profesional",
        categoria: "Cuidador",
        nombre: "Camila Torres",
        email: "camila@cuidados.com",
        password: "123",
        telefono: "1155667795",
        foto: "https://ui-avatars.com/api/?name=Camila+Torres&background=43426d&color=fff",
        tipos_animales: ["Conejo", "Ave", "Otro"],
        descripcion: "Especialista en mascotas pequeñas y exóticas.",
        provincia: "Buenos Aires",
        localidad: "San Isidro",
        precio: 4500,
        disponibilidad: ["Lunes", "Miércoles", "Viernes", "Sábado"],
        huellitas_promedio: 4.9,
        total_resenas: 22
    }
];

// --- FUNCIONES CORE DEL LOCALSTORAGE ---

function inicializarBD() {
    if (!localStorage.getItem(DB_KEYS.USUARIOS)) {
        localStorage.setItem(DB_KEYS.USUARIOS, JSON.stringify(usuariosIniciales));
    }
    if (!localStorage.getItem(DB_KEYS.SOLICITUDES)) {
        localStorage.setItem(DB_KEYS.SOLICITUDES, JSON.stringify([]));
    }
    if (!localStorage.getItem(DB_KEYS.RESENAS)) {
        localStorage.setItem(DB_KEYS.RESENAS, JSON.stringify([]));
    }
}

// Inicializar apenas se carga el script
inicializarBD();

// Utilidades CRUD Usuarios
function obtenerUsuarios() {
    return JSON.parse(localStorage.getItem(DB_KEYS.USUARIOS)) || [];
}

function guardarUsuarios(usuarios) {
    localStorage.setItem(DB_KEYS.USUARIOS, JSON.stringify(usuarios));
}

function obtenerUsuarioPorId(id) {
    return obtenerUsuarios().find(u => u.id === id);
}

function obtenerSolicitudes() {
    return JSON.parse(localStorage.getItem(DB_KEYS.SOLICITUDES)) || [];
}

function guardarSolicitudes(solicitudes) {
    localStorage.setItem(DB_KEYS.SOLICITUDES, JSON.stringify(solicitudes));
}

// Utilidades CRUD Reseñas
function obtenerResenas() {
    return JSON.parse(localStorage.getItem(DB_KEYS.RESENAS)) || [];
}

function guardarResenas(resenas) {
    localStorage.setItem(DB_KEYS.RESENAS, JSON.stringify(resenas));
}

// Utilidades CRUD Sesión (Login/Logout)
function iniciarSesion(usuario) {
    localStorage.setItem(DB_KEYS.SESION_ACTIVA, JSON.stringify(usuario));
}

function cerrarSesion() {
    localStorage.removeItem(DB_KEYS.SESION_ACTIVA);
    const path = window.location.pathname.toLowerCase();
    const esSubcarpeta = path.includes('/cliente/') || path.includes('/profesional/');
    window.location.href = esSubcarpeta ? '../login.html' : 'login.html';
}

function obtenerSesion() {
    return JSON.parse(localStorage.getItem(DB_KEYS.SESION_ACTIVA));
}

// Exportamos explícitamente en window para que estén disponibles globalmente
window.PawDB = {
    inicializarBD,
    obtenerUsuarios,
    guardarUsuarios,
    obtenerUsuarioPorId,
    obtenerSolicitudes,
    guardarSolicitudes,
    obtenerResenas,
    guardarResenas,
    iniciarSesion,
    cerrarSesion,
    obtenerSesion,
    DB_KEYS
};

// -------------------------------------------------------
// LOCALIADES POR PROVINCIA
// -------------------------------------------------------

window.PawDB.LOCALIDADES_POR_PROVINCIA = {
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