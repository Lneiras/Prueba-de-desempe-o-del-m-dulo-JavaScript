// Aqui controlo que pagina se muestra segun la direccion (#)

import { haySesion, esAdmin, getUsuario, logout } from "./auth.js";
import * as login from "./pages/login.js";
import * as cartelera from "./pages/cartelera.js";
import * as misReservas from "./pages/misReservas.js";
import * as adminFunciones from "./pages/adminFunciones.js";
import * as adminReservas from "./pages/adminReservas.js";

// Lista de paginas con su direccion y si necesitan permiso
const rutas = {
  "/login": { pagina: login, soloAdmin: false, publica: true },
  "/cartelera": { pagina: cartelera, soloAdmin: false, publica: false },
  "/mis-reservas": { pagina: misReservas, soloAdmin: false, publica: false },
  "/admin/funciones": { pagina: adminFunciones, soloAdmin: true, publica: false },
  "/admin/reservas": { pagina: adminReservas, soloAdmin: true, publica: false },
};

// Muestra un mensaje de alerta arriba (verde o rojo)
export function mostrarAlerta(mensaje, tipo = "success") {
  const caja = document.getElementById("alerta");
  caja.innerHTML = `<div class="alert alert-${tipo}">${mensaje}</div>`;
  // El mensaje desaparece despues de 3 segundos
  setTimeout(() => (caja.innerHTML = ""), 3000);
}

// Cambia de pagina poniendo la direccion en el #
export function irA(ruta) {
  location.hash = ruta;
}

// Dibuja el menu de arriba segun quien este conectado
function dibujarNavbar() {
  const caja = document.getElementById("navbar");
  const usuario = getUsuario();

  // Si no hay sesion, no muestro menu
  if (!usuario) {
    caja.innerHTML = "";
    return;
  }

  // Enlaces extra solo si es admin
  let enlacesAdmin = "";
  if (esAdmin()) {
    enlacesAdmin = `
      <li class="nav-item"><a class="nav-link" href="#/admin/funciones">Functions</a></li>
      <li class="nav-item"><a class="nav-link" href="#/admin/reservas">Reservations</a></li>
    `;
  }

  caja.innerHTML = `
    <nav class="navbar navbar-expand navbar-rosa">
      <div class="container">
        <a class="navbar-brand" href="#/cartelera">CineApp</a>
        <ul class="navbar-nav me-auto">
          <li class="nav-item"><a class="nav-link" href="#/cartelera">Showtimes</a></li>
          <li class="nav-item"><a class="nav-link" href="#/mis-reservas">My Reservations</a></li>
          ${enlacesAdmin}
        </ul>
        <span class="navbar-text text-white me-3">${usuario.nombre}</span>
        <button class="btn btn-lila btn-sm" id="btnSalir">Logout</button>
      </div>
    </nav>
  `;

  // Boton para cerrar sesion
  document.getElementById("btnSalir").addEventListener("click", () => {
    logout();
    irA("/login");
  });
}

// Decide que pagina pintar cada vez que cambia el #
async function cambiarPagina() {
  const ruta = location.hash.replace("#", "") || "/login";
  const app = document.getElementById("app");

  dibujarNavbar();

  const info = rutas[ruta];

  // Si la ruta no existe, muestro un 404 sencillo
  if (!info) {
    app.innerHTML = `<h2>404</h2><p>Page not found.</p>`;
    return;
  }

  // Si la pagina no es publica y no hay sesion, mando al login
  if (!info.publica && !haySesion()) {
    irA("/login");
    return;
  }

  // Si la pagina es solo de admin y el usuario no lo es, lo bloqueo
  if (info.soloAdmin && !esAdmin()) {
    app.innerHTML = `<div class="alert alert-warning">You do not have permission to see this page.</div>`;
    return;
  }

  // Si ya hay sesion y entra al login, lo mando a la cartelera
  if (ruta === "/login" && haySesion()) {
    irA("/cartelera");
    return;
  }

  // Pinto la pagina y luego activo sus botones
  app.innerHTML = await info.pagina.render();
  if (info.pagina.init) await info.pagina.init();
}

// Pongo a funcionar el router
export function iniciarRouter() {
  window.addEventListener("hashchange", cambiarPagina);
  window.addEventListener("load", cambiarPagina);
}
