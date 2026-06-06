// aqui manejo el inicio de sesion y guardo el usuario

import { buscarUsuario } from "./api.js";

// revisa el email y password contra el servidor
export async function login(email, password) {
  const usuarios = await buscarUsuario(email, password);
  // Si no encuentra ninguno, las credenciales estan mal
  if (usuarios.length === 0) {
    throw new Error("Email o contraseña incorrectos");
  }
  // Guardo el usuario en el navegador
  localStorage.setItem("usuario", JSON.stringify(usuarios[0]));
  return usuarios[0];
}

// devuelve el usuario que esta guardado (o null si no hay)
export function getUsuario() {
  const dato = localStorage.getItem("usuario");
  return dato ? JSON.parse(dato) : null;
}

// dice si hay alguien con sesion iniciada
export function haySesion() {
  return getUsuario() !== null;
}

// dice si el usuario actual es administrador
export function esAdmin() {
  const usuario = getUsuario();
  return usuario && usuario.rol === "admin";
}

// cierra la sesion borrando el usuario guardado
export function logout() {
  localStorage.removeItem("usuario");
}
