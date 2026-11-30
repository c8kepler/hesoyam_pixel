const API_URL = "http://localhost:3000/videojuegos";

// Referencias a los elementos del DOM en admin.html
const form = document.getElementById("form-videojuego");
const juegoIdInput = document.getElementById("juego-id");
const tituloInput = document.getElementById("titulo");
const generoInput = document.getElementById("genero");
const plataformaInput = document.getElementById("plataforma");
const imagenInput = document.getElementById("imagen");
const tutorialInput = document.getElementById("tutorial");
const wikiInput = document.getElementById("wiki");
const descripcionInput = document.getElementById("descripcion");

const tituloFormulario = document.getElementById("titulo-formulario");
const btnGuardar = document.getElementById("btn-guardar");
const btnCancelar = document.getElementById("btn-cancelar");
const btnCerrarSesion = document.getElementById("btn-cerrar-sesion");

const contadorJuegos = document.getElementById("contador-juegos");
const contenedorTabla = document.getElementById("tabla-videojuegos");
const bigEstado = document.getElementById("big");

// Arreglo en memoria con los juegos cargados desde la API
let juegosCache = [];

function resetearFormulario() {
  form.reset();
  juegoIdInput.value = "";
  tituloFormulario.textContent = "Nuevo videojuego";
  btnGuardar.textContent = "Crear juego";
  btnCancelar.classList.add("d-none");
}

function empiezaConHttp(texto) {
  return texto.startsWith("http://") || texto.startsWith("https://");
}

function validarDatos(datos) {
  if (!datos.titulo) return "El título es obligatorio.";
  if (!datos.genero) return "El género es obligatorio.";
  if (!datos.plataforma) return "Debes seleccionar una plataforma.";
  if (!datos.descripcion) return "La descripción es obligatoria.";

  if (datos.imagen && !empiezaConHttp(datos.imagen)) {
    return "La URL de Imagen debe empezar con http:// o https://.";
  }
  if (datos.tutorial && !empiezaConHttp(datos.tutorial)) {
    return "La URL de Tutorial YouTube debe empezar con http:// o https://.";
  }
  if (datos.wiki && !empiezaConHttp(datos.wiki)) {
    return "La URL de Wiki del juego debe empezar con http:// o https://.";
  }

  return "";
}

// GET con async / await y fetch
async function obtenerVideojuegos() {
  try {
    const respuesta = await fetch(API_URL);
    if (!respuesta.ok) {
      throw new Error("Error HTTP " + respuesta.status);
    }

    juegosCache = await respuesta.json();
    renderizarTabla(juegosCache);

    if (bigEstado) bigEstado.textContent = "ONLINE";
  } catch (error) {
    console.error("Error al conectar con la API:", error);
    if (bigEstado) bigEstado.textContent = "OFFLINE";
    contenedorTabla.innerHTML = `
      <p class="text-center text-danger my-3">
        No se pudo conectar con el servidor. Verifica que json-server esté encendido en el puerto 3000.
      </p>
    `;
  }
}

function renderizarTabla(juegos) {
  const textoContador = juegos.length === 1 ? "1 juego" : juegos.length + " juegos";
  contadorJuegos.textContent = textoContador;

  if (juegos.length === 0) {
    contenedorTabla.innerHTML = `
      <p class="text-center opacity-75 my-3">
        No hay videojuegos registrados todavía. ¡Crea el primero con el formulario!
      </p>
    `;
    return;
  }

  let filasHTML = "";

  juegos.forEach((juego) => {
    const id = juego.id;
    const titulo = juego.titulo || "Sin título";
    const genero = juego.genero || "Sin género";
    const plataforma = juego.plataforma || "N/A";
    const descripcion = juego.descripcion || "";
    const imagen = juego.imagen || "https://placehold.co/80x50?text=Img";

    filasHTML += `
      <tr>
        <td style="width: 84px;">
          <img src="${imagen}" alt="${titulo}"
               style="width: 72px; height: 46px; object-fit: cover; border-radius: 4px;"
               onerror="this.src='https://placehold.co/80x50?text=Error'">
        </td>
        <td>
          <div class="fw-bold">${titulo}</div>
          <div class="small opacity-75">${descripcion}</div>
        </td>
        <td>${genero}</td>
        <td><span class="badge bg-info text-dark">${plataforma}</span></td>
        <td class="text-end text-nowrap">
          <button type="button" class="btn btn-sm btn-outline-warning me-1" onclick="prepararEdicion('${id}')">
            Editar
          </button>
          <button type="button" class="btn btn-sm btn-outline-danger" onclick="eliminarJuego('${id}')">
            Eliminar
          </button>
        </td>
      </tr>
    `;
  });

  contenedorTabla.innerHTML = `
    <div class="table-responsive">
      <table class="table table-dark table-hover align-middle mb-0">
        <thead>
          <tr>
            <th>Portada</th>
            <th>Título / Descripción</th>
            <th>Género</th>
            <th>Plataforma</th>
            <th class="text-end">Acciones</th>
          </tr>
        </thead>
        <tbody>${filasHTML}</tbody>
      </table>
    </div>
  `;
}

// POST (crear) o PUT (editar) con async / await y fetch
form.addEventListener("submit", async (evento) => {
  evento.preventDefault();

  const id = juegoIdInput.value.trim();
  const datosJuego = {
    titulo: tituloInput.value.trim(),
    genero: generoInput.value.trim(),
    plataforma: plataformaInput.value,
    imagen: imagenInput.value.trim(),
    tutorial: tutorialInput.value.trim(),
    wiki: wikiInput.value.trim(),
    descripcion: descripcionInput.value.trim()
  };

  const mensajeError = validarDatos(datosJuego);
  if (mensajeError !== "") {
    if (window.Swal) {
      Swal.fire({
        icon: "error",
        title: "Datos incompletos o inválidos",
        text: mensajeError,
        background: "#0f172a",
        color: "#f8fafc"
      });
    } else {
      alert(mensajeError);
    }
    return;
  }

  try {
    const esEdicion = id !== "";
    const url = esEdicion ? API_URL + "/" + id : API_URL;
    const metodo = esEdicion ? "PUT" : "POST";

    const respuesta = await fetch(url, {
      method: metodo,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(datosJuego)
    });

    if (!respuesta.ok) {
      throw new Error("No se pudo guardar el videojuego");
    }

    resetearFormulario();
    await obtenerVideojuegos();

    if (window.Swal) {
      Swal.fire({
        icon: "success",
        title: esEdicion ? "Juego actualizado" : "Juego creado",
        timer: 1400,
        showConfirmButton: false,
        background: "#0f172a",
        color: "#f8fafc"
      });
    }
  } catch (error) {
    console.error(error);
    if (window.Swal) {
      Swal.fire({
        icon: "error",
        title: "Error de conexión",
        text: "No se pudo guardar el videojuego. Revisa la conexión con la API.",
        background: "#0f172a",
        color: "#f8fafc"
      });
    }
  }
});

window.prepararEdicion = function (id) {
  const juego = juegosCache.find((item) => String(item.id) === String(id));
  if (!juego) return;

  juegoIdInput.value = juego.id;
  tituloInput.value = juego.titulo || "";
  generoInput.value = juego.genero || "";
  plataformaInput.value = juego.plataforma || "";
  imagenInput.value = juego.imagen || "";
  tutorialInput.value = juego.tutorial || "";
  wikiInput.value = juego.wiki || "";
  descripcionInput.value = juego.descripcion || "";

  tituloFormulario.textContent = "Editando: " + (juego.titulo || "Videojuego");
  btnGuardar.textContent = "Guardar cambios";
  btnCancelar.classList.remove("d-none");
  form.scrollIntoView({ behavior: "smooth", block: "start" });
};

// DELETE con async / await y fetch
window.eliminarJuego = async function (id) {
  const juego = juegosCache.find((item) => String(item.id) === String(id));
  const nombreJuego = juego && juego.titulo ? juego.titulo : "este videojuego";

  if (window.Swal) {
    const confirmacion = await Swal.fire({
      title: "¿Eliminar juego?",
      text: 'Se eliminará "' + nombreJuego + '" del catálogo.',
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#dc2626",
      background: "#0f172a",
      color: "#f8fafc"
    });

    if (!confirmacion.isConfirmed) return;
  }

  try {
    const respuesta = await fetch(API_URL + "/" + id, { method: "DELETE" });
    if (!respuesta.ok) {
      throw new Error("No se pudo eliminar el registro");
    }

    if (juegoIdInput.value === String(id)) {
      resetearFormulario();
    }

    await obtenerVideojuegos();
  } catch (error) {
    console.error(error);
    if (window.Swal) {
      Swal.fire({
        icon: "error",
        title: "Error al eliminar",
        text: "Ocurrió un error al eliminar el videojuego.",
        background: "#0f172a",
        color: "#f8fafc"
      });
    }
  }
};

btnCancelar.addEventListener("click", resetearFormulario);

if (btnCerrarSesion) {
  btnCerrarSesion.addEventListener("click", () => {
    localStorage.removeItem("sesion");
    localStorage.removeItem("adminToken");
    localStorage.removeItem("usuario");
    sessionStorage.clear();
    window.location.href = "login.html";
  });
}

obtenerVideojuegos();