const API_URL = "http://localhost:3000/videojuegos";

// Elementos del DOM en admin.html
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
const msgEstado = document.getElementById("msg");
const bigEstado = document.getElementById("big");
const fmsg = document.getElementById("fmsg");

let juegosCache = [];

function mostrarAlertaForm(mensaje, tipo = "danger") {
  if (!fmsg) return;
  fmsg.className = `msg text-${tipo}`;
  fmsg.textContent = mensaje;
}

function limpiarAlertaForm() {
  if (!fmsg) return;
  fmsg.className = "msg";
  fmsg.textContent = "";
}

function resetearFormulario() {
  form.reset();
  juegoIdInput.value = "";
  tituloFormulario.textContent = "Nuevo videojuego";
  btnGuardar.textContent = "Crear juego";
  btnCancelar.classList.add("d-none");
  limpiarAlertaForm();
}

async function obtenerVideojuegos() {
  try {
    if (msgEstado) msgEstado.textContent = "Sincronizando con la API...";
    const respuesta = await fetch(API_URL);
    if (!respuesta.ok) {
      throw new Error(`HTTP ${respuesta.status}`);
    }

    juegosCache = await respuesta.json();
    renderizarTabla(juegosCache);

    if (msgEstado) msgEstado.textContent = "Conectado a la API en el puerto 3000.";
    if (bigEstado) bigEstado.textContent = "ONLINE";
  } catch (error) {
    console.error("Error al conectar con la API:", error);
    if (msgEstado) {
      msgEstado.textContent = "Error de conexión con http://localhost:3000/videojuegos.";
    }
    if (bigEstado) bigEstado.textContent = "OFFLINE";
    contenedorTabla.innerHTML = `
      <p class="text-center text-danger my-3">
        No se pudo conectar con el servidor. Verifica que <code>json-server</code> esté encendido en el puerto 3000.
      </p>`;
  }
}

function escaparHTML(texto = "") {
  return String(texto)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function renderizarTabla(juegos) {
  contadorJuegos.textContent = `${juegos.length} ${juegos.length === 1 ? "juego" : "juegos"}`;

  if (!Array.isArray(juegos) || juegos.length === 0) {
    contenedorTabla.innerHTML = `
      <p class="text-center opacity-75 my-3">
        No hay videojuegos registrados todavía. ¡Crea el primero con el formulario!
      </p>`;
    return;
  }

  const filas = juegos
    .map((juego) => {
      const id = escaparHTML(juego.id);
      const titulo = escaparHTML(juego.titulo || "Sin título");
      const genero = escaparHTML(juego.genero || "Sin género");
      const plataforma = escaparHTML(juego.plataforma || "N/A");
      const imagen = escaparHTML(juego.imagen || "https://placehold.co/80x50?text=Img");

      return `
        <tr>
          <td style="width: 84px;">
            <img src="${imagen}" alt="${titulo}"
                 style="width: 72px; height: 46px; object-fit: cover; border-radius: 4px;"
                 onerror="this.src='https://placehold.co/80x50?text=Error'">
          </td>
          <td>
            <div class="fw-bold">${titulo}</div>
            <div class="small opacity-75">${escaparHTML(juego.descripcion || "")}</div>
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
    })
    .join("");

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
        <tbody>${filas}</tbody>
      </table>
    </div>
  `;
}

function validarDatos(datos) {
  if (!datos.titulo) return "El título es obligatorio.";
  if (!datos.genero) return "El género es obligatorio.";
  if (!datos.plataforma) return "Debes seleccionar una plataforma.";
  if (!datos.descripcion) return "La descripción es obligatoria.";

  const camposUrl = [
    { valor: datos.imagen, nombre: "Imagen" },
    { valor: datos.tutorial, nombre: "Tutorial YouTube" },
    { valor: datos.wiki, nombre: "Wiki del juego" }
  ];

  for (const campo of camposUrl) {
    if (campo.valor) {
      try {
        const parsed = new URL(campo.valor);
        if (!["http:", "https:"].includes(parsed.protocol)) {
          return `La URL de ${campo.nombre} debe usar http:// o https://.`;
        }
      } catch {
        return `La URL de ${campo.nombre} no es válida.`;
      }
    }
  }

  return null;
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  limpiarAlertaForm();

  const id = juegoIdInput.value.trim();
  const payload = {
    titulo: tituloInput.value.trim(),
    genero: generoInput.value.trim(),
    plataforma: plataformaInput.value,
    imagen: imagenInput.value.trim(),
    tutorial: tutorialInput.value.trim(),
    wiki: wikiInput.value.trim(),
    descripcion: descripcionInput.value.trim()
  };

  const errorValidacion = validarDatos(payload);
  if (errorValidacion) {
    mostrarAlertaForm(errorValidacion);
    return;
  }

  try {
    const esEdicion = Boolean(id);
    const url = esEdicion ? `${API_URL}/${id}` : API_URL;
    const metodo = esEdicion ? "PUT" : "POST";

    const respuesta = await fetch(url, {
      method: metodo,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    if (!respuesta.ok) {
      throw new Error(`Error al ${esEdicion ? "actualizar" : "crear"} el videojuego`);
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
    mostrarAlertaForm("No se pudo guardar el videojuego. Revisa la conexión con la API.");
  }
});

window.prepararEdicion = function (id) {
  const juego = juegosCache.find((item) => String(item.id) === String(id));
  if (!juego) return;

  limpiarAlertaForm();
  juegoIdInput.value = juego.id;
  tituloInput.value = juego.titulo || "";
  generoInput.value = juego.genero || "";
  plataformaInput.value = juego.plataforma || "";
  imagenInput.value = juego.imagen || "";
  tutorialInput.value = juego.tutorial || "";
  wikiInput.value = juego.wiki || "";
  descripcionInput.value = juego.descripcion || "";

  tituloFormulario.textContent = `Editando: ${juego.titulo || "Videojuego"}`;
  btnGuardar.textContent = "Guardar cambios";
  btnCancelar.classList.remove("d-none");
  form.scrollIntoView({ behavior: "smooth", block: "start" });
};

window.eliminarJuego = async function (id) {
  const juego = juegosCache.find((item) => String(item.id) === String(id));
  const nombreJuego = juego?.titulo || "este videojuego";

  if (window.Swal) {
    const confirmacion = await Swal.fire({
      title: "¿Eliminar juego?",
      text: `Se eliminará "${nombreJuego}" del catálogo.`,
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
    const respuesta = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
    if (!respuesta.ok) {
      throw new Error("No se pudo eliminar el registro");
    }

    if (juegoIdInput.value === String(id)) {
      resetearFormulario();
    }

    await obtenerVideojuegos();
  } catch (error) {
    console.error(error);
    mostrarAlertaForm("Ocurrió un error al eliminar el videojuego.");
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