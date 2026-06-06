// pagina de inicio de sesion

import { login } from "../auth.js";
import { irA } from "../router.js";

// muestra el formulario de login
export function render() {
  return `
    <div class="caja-login">
      <div class="card">
        <div class="card-header text-center">Welcome to CineApp</div>
        <div class="card-body">
          <div id="errorLogin" class="text-danger mb-2"></div>
          <form id="formLogin">
            <div class="mb-3">
              <label class="form-label">Email</label>
              <input type="email" class="form-control" id="email" placeholder="admin@cine.com" />
            </div>
            <div class="mb-3">
              <label class="form-label">Password</label>
              <input type="password" class="form-control" id="password" />
            </div>
            <button type="submit" class="btn btn-rosa w-100">Sign in</button>
          </form>
          <div class="text-center mt-3 text-muted" style="font-size: 13px;">
            admin@cine.com / admin123 <br />
            ana@cine.com / user123
          </div>
        </div>
      </div>
    </div>
  `;
}

// activa el formulario de login
export function init() {
  const form = document.getElementById("formLogin");

  // cuando se envia el formulario, intento iniciar sesion
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    try {
      await login(email, password);
      irA("/cartelera");
    } catch (error) {
      // si algo falla, muestro el mensaje de error
      document.getElementById("errorLogin").textContent = error.message;
    }
  });
}
