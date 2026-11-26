// ==========================================
// CONFIGURACIÓN DE THE DOG API
// ==========================================
const API = "https://api.thedogapi.com/v1";
const API_KEY = "live_yeeTYayjOUxtpgzMNl8jInIWnNe9BLkYeBNwqLKa5NAeVqfpIAJ3Yro7vfIGrtT1";

// ==========================================
// VARIABLES PRINCIPALES
// ==========================================
let animalesAPI = [];
let animalesPersonalizados = JSON.parse(
    localStorage.getItem("animalesPersonalizados") || "[]"
);
let favoritos = JSON.parse(
    localStorage.getItem("favoritosHogar") || "[]"
).map(item => {
    return typeof item === "object" && item !== null
        ? String(item.id)
        : String(item);
}).filter(Boolean);

// ==========================================
// GUARDAR DATOS
// ==========================================
function guardarDatos() {
    localStorage.setItem(
        "animalesPersonalizados",
        JSON.stringify(animalesPersonalizados)
    );
    localStorage.setItem(
        "favoritosHogar",
        JSON.stringify(favoritos)
    );
}

// ==========================================
// OBTENER TODOS LOS ANIMALES
// ==========================================
function obtenerAnimales() {
    return [...animalesAPI, ...animalesPersonalizados];
}

// ==========================================
// CARGAR ANIMALES DESDE THE DOG API
// ==========================================
async function cargarAnimalesAPI() {
    const resultado = document.getElementById("resultado");
    if (!resultado) return;
    resultado.innerHTML = "<p>Cargando animales...</p>";
    try {
        const respuesta = await fetch(
            `${API}/breeds?limit=20`,
            {
                headers: API_KEY
                    ? { "x-api-key": API_KEY }
                    : {}
            }
        );
        if (!respuesta.ok) {
            throw new Error(`Error HTTP: ${respuesta.status}`);
        }

        const razas = await respuesta.json();
        animalesAPI = razas.map(perro => ({
            id: "api-" + perro.id,
            name: perro.name,
            type: "Perro",
            age: perro.life_span || "No especificada",
            location: perro.origin || "No especificada",
            description: perro.temperament || "Sin descripción",
            photo: perro.image?.url ||
                "https://placehold.co/300x200",
            api: true
        }));
        mostrarAnimales();
        mostrarFavoritos();
    } catch (error) {
        console.error("Error al conectar con TheDogAPI:", error);
        resultado.innerHTML =
            "<p>No se pudieron cargar los animales de la API.</p>";
        mostrarAnimales();
    }
}

// ==========================================
// CREAR TARJETAS DE ANIMALES
// ==========================================
function crearTarjeta(animal, esFavoritos = false) {
    const tarjeta = document.createElement("div");
    tarjeta.className = "animal-card";
    const esFavorito = favoritos.includes(String(animal.id));
    const imagen = document.createElement("img");
    imagen.src = animal.photo;
    imagen.alt = animal.name;
    const informacion = document.createElement("div");
    informacion.className = "animal-info";
    const encabezado = document.createElement("div");
    encabezado.className = "animal-title";
    const nombre = document.createElement("h3");
    nombre.textContent = animal.name;
    const tipo = document.createElement("span");
    tipo.className = "badge";
    tipo.textContent = animal.type;
    encabezado.append(nombre, tipo);
    const ubicacion = document.createElement("p");
    ubicacion.className = "animal-location";
    ubicacion.textContent = "📍 " + animal.location;
    const edad = document.createElement("p");
    edad.textContent = "⏱ " + animal.age;
    const descripcion = document.createElement("p");
    descripcion.className = "animal-description";
    descripcion.textContent = animal.description;
    // Botones principales
    const acciones1 = document.createElement("div");
    acciones1.className = "card-actions";
    const btnLeer = crearBoton(
        "Leer",
        "btn-outline btn-sm",
        () => leerAnimal(animal.id)
    );
    acciones1.appendChild(btnLeer);

    // Editar solamente animales personalizados
    if (!animal.api) {
        const btnEditar = crearBoton(
            "Editar",
            "btn-secondary btn-sm",
            () => editarAnimal(animal.id)
        );
        acciones1.appendChild(btnEditar);
    }

    // Botones secundarios
    const acciones2 = document.createElement("div");
    acciones2.className = "card-actions";
    if (esFavoritos) {
        const btnQuitar = crearBoton(
            "❤️ Quitar de favoritos",
            "btn-outline-danger btn-sm",
            () => quitarFavorito(animal.id)
        );
        acciones2.appendChild(btnQuitar);
    } else {
        const btnFavorito = crearBoton(
            esFavorito ? "❤️ Guardado" : "🤍 Añadir a favoritos",
            "btn-secondary btn-sm",
            () => agregarFavorito(animal.id)
        );
        acciones2.appendChild(btnFavorito);
    }

    // Eliminar solamente animales personalizados
    if (!animal.api) {
        const btnEliminar = crearBoton(
            "Eliminar",
            "btn-outline-danger btn-sm",
            () => eliminarAnimal(animal.id)
        );
        acciones2.appendChild(btnEliminar);
    }
    informacion.append(
        encabezado,
        ubicacion,
        edad,
        descripcion,
        acciones1,
        acciones2
    );
    tarjeta.append(imagen, informacion);
    return tarjeta;
}

// ==========================================
// CREAR BOTONES
// ==========================================
function crearBoton(texto, clase, accion) {
    const boton = document.createElement("button");
    boton.type = "button";
    boton.textContent = texto;
    boton.className = clase;
    boton.addEventListener("click", accion);
    return boton;
}

// ==========================================
// MOSTRAR ANIMALES EN INICIO
// ==========================================
function mostrarAnimales() {
    const resultado = document.getElementById("resultado");
    if (!resultado) return;
    resultado.innerHTML = "";
    const animales = obtenerAnimales();
    if (animales.length === 0) {
        resultado.innerHTML =
            "<p>No hay animales disponibles.</p>";
        return;
    }
    animales.forEach(animal => {
        resultado.appendChild(crearTarjeta(animal));
    });
}

// ==========================================
// LEER INFORMACIÓN DEL ANIMAL
// ==========================================
function leerAnimal(id) {
    const animal = obtenerAnimales().find(
        a => String(a.id) === String(id)
    );
    if (!animal) {
        alert("No se encontró el animal.");
        return;
    }
    // Evitar ventanas duplicadas
    document.getElementById("modalDetalles")?.remove();
    const modal = document.createElement("div");
    modal.id = "modalDetalles";
    modal.className = "modal-overlay active";
    const contenido = document.createElement("div");
    contenido.className = "modal-content";
    const encabezado = document.createElement("div");
    encabezado.className = "modal-header";
    const titulo = document.createElement("h2");
    titulo.textContent = animal.name;
    const cerrarX = document.createElement("button");
    cerrarX.type = "button";
    cerrarX.textContent = "✕";
    cerrarX.className = "btn-outline";
    cerrarX.addEventListener("click", () => modal.remove());
    encabezado.append(titulo, cerrarX);
    const cuerpo = document.createElement("div");
    cuerpo.className = "modal-body";
    const imagen = document.createElement("img");
    imagen.src = animal.photo;
    imagen.alt = animal.name;
    imagen.style.width = "100%";
    imagen.style.maxHeight = "280px";
    imagen.style.objectFit = "cover";
    imagen.style.borderRadius = "12px";
    const tipo = document.createElement("p");
    tipo.textContent = "Especie: " + animal.type;
    const edad = document.createElement("p");
    edad.textContent = "Edad: " + animal.age;
    const ubicacion = document.createElement("p");
    ubicacion.textContent = "Ubicación: " + animal.location;
    const descripcion = document.createElement("p");
    descripcion.textContent =
        "Descripción: " + animal.description;
    cuerpo.append(
        imagen,
        tipo,
        edad,
        ubicacion,
        descripcion
    );
    const pie = document.createElement("div");
    pie.className = "modal-footer";
    const btnCerrar = crearBoton(
        "Cerrar",
        "btn-primary",
        () => modal.remove()
    );
    pie.appendChild(btnCerrar);
    contenido.append(encabezado, cuerpo, pie);
    modal.appendChild(contenido);
    modal.addEventListener("click", event => {
        if (event.target === modal) {
            modal.remove();
        }
    });
    document.body.appendChild(modal);
}

// ==========================================
// AGREGAR ANIMAL A FAVORITOS
// ==========================================
function agregarFavorito(id) {
    id = String(id);
    const animal = obtenerAnimales().find(
        a => String(a.id) === id
    );
    if (!animal) {
        console.error("No se encontró el animal:", id);
        return;
    }
    if (favoritos.includes(id)) {
        return;
    }
    favoritos.push(id);
    guardarDatos();
    mostrarAnimales();
    mostrarFavoritos();
    alert(`${animal.name} se agregó a tus favoritos ❤️`);
}

// ==========================================
// MOSTRAR FAVORITOS
// ==========================================
function mostrarFavoritos() {
    const contenedor = document.getElementById(
        "contenedorFavoritos"
    );
    if (!contenedor) return;
    contenedor.innerHTML = "";
    if (favoritos.length === 0) {
        contenedor.innerHTML =
            "<p>No tienes favoritos todavía. Agrega uno desde Inicio ❤️</p>";
        return;
    }
    let encontrados = 0;
    favoritos.forEach(id => {
        const animal = obtenerAnimales().find(
            a => String(a.id) === String(id)
        );
        if (animal) {
            contenedor.appendChild(
                crearTarjeta(animal, true)
            );
            encontrados++;
        }
    });
    if (encontrados === 0) {
        contenedor.innerHTML =
            "<p>No se encontraron tus favoritos. Vuelve a agregarlos desde Inicio.</p>";
    }
}

// ==========================================
// QUITAR ANIMAL DE FAVORITOS
// ==========================================
function quitarFavorito(id) {
    id = String(id);
    favoritos = favoritos.filter(
        favoritoId => String(favoritoId) !== id
    );
    guardarDatos();
    mostrarAnimales();
    mostrarFavoritos();
    alert("Se eliminó de tus favoritos.");
}

// ==========================================
// ABRIR Y CERRAR MODAL DE REGISTRO
// ==========================================
function abrirModal() {
    document.getElementById("modalAnimal")?.classList.add("active");
}
function cerrarModal() {
    document.getElementById("modalAnimal")?.classList.remove("active");
}

// ==========================================
// CONFIGURAR FORMULARIO
// ==========================================
function configurarFormulario() {
    const form = document.getElementById("formAnimal");
    // En favoritos.html no existe este formulario.
    if (!form) return;
    document.getElementById("btnNuevoAnimal")?.addEventListener(
        "click",
        () => {
            form.reset();
            document.getElementById("animalId").value = "";
            document.getElementById("modalLabel").textContent =
                "Añadir Nuevo Perfil";
            abrirModal();
        }
    );
    document.getElementById("btnCerrarModal")?.addEventListener(
        "click",
        cerrarModal
    );
    document.getElementById("btnCancelarModal")?.addEventListener(
        "click",
        cerrarModal
    );
    form.addEventListener("submit", event => {
        event.preventDefault();
        const id = document.getElementById("animalId").value;
        const animal = {
            id: id || "custom-" + Date.now(),
            name: document.getElementById("nombre").value,
            type: document.getElementById("especie").value,
            age: document.getElementById("edad").value,
            location: document.getElementById("ubicacion").value,
            photo: document.getElementById("foto").value ||
                "https://placehold.co/300x200",
            description: document.getElementById("descripcion").value,
            api: false
        };
        if (id) {
            animalesPersonalizados = animalesPersonalizados.map(a =>
                a.id === id ? animal : a
            );
        } else {
            animalesPersonalizados.push(animal);
        }
        guardarDatos();
        cerrarModal();
        mostrarAnimales();
        mostrarFavoritos();
    });
}

// ==========================================
// EDITAR ANIMAL
// ==========================================
function editarAnimal(id) {
    const animal = animalesPersonalizados.find(
        a => String(a.id) === String(id)
    );

    if (!animal) {
        alert("No se puede editar este animal.");
        return;
    }
    document.getElementById("animalId").value = animal.id;
    document.getElementById("nombre").value = animal.name;
    document.getElementById("especie").value = animal.type;
    document.getElementById("edad").value = animal.age;
    document.getElementById("ubicacion").value = animal.location;
    document.getElementById("foto").value = animal.photo;
    document.getElementById("descripcion").value =
        animal.description;
    document.getElementById("modalLabel").textContent =
        "Editar Perfil";
    abrirModal();
}

// ==========================================
// ELIMINAR ANIMAL
// ==========================================
function eliminarAnimal(id) {
    if (!confirm("¿Deseas eliminar este animal?")) {
        return;
    }
    id = String(id);
    animalesPersonalizados = animalesPersonalizados.filter(
        animal => String(animal.id) !== id
    );

    // También quitarlo de favoritos
    favoritos = favoritos.filter(
        favoritoId => String(favoritoId) !== id
    );
    guardarDatos();
    mostrarAnimales();
    mostrarFavoritos();
    alert("El animal fue eliminado correctamente.");
}

// ==========================================
// INICIAR APLICACIÓN
// ==========================================
document.addEventListener("DOMContentLoaded", () => {
    configurarFormulario();
    mostrarAnimales();
    mostrarFavoritos();
    cargarAnimalesAPI();
});
