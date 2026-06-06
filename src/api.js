// Aqui estan todas las llamadas al servidor (json-server)

// Direccion del servidor
const URL = "http://localhost:3000";

// Trae la lista de usuarios que coincidan con el email y password
export async function buscarUsuario(email, password) {
  const res = await fetch(`${URL}/usuarios?email=${email}&password=${password}`);
  return res.json();
}

// Trae todas las funciones de cine
export async function getFunciones() {
  const res = await fetch(`${URL}/funciones`);
  return res.json();
}

// Trae una sola funcion por su id
export async function getFuncion(id) {
  const res = await fetch(`${URL}/funciones/${id}`);
  return res.json();
}

// Crea una nueva funcion
export async function crearFuncion(funcion) {
  const res = await fetch(`${URL}/funciones`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(funcion),
  });
  return res.json();
}

// Edita una funcion completa
export async function editarFuncion(id, funcion) {
  const res = await fetch(`${URL}/funciones/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(funcion),
  });
  return res.json();
}

// Cambia solo algunos datos de la funcion (por ejemplo los cupos)
export async function actualizarFuncion(id, datos) {
  const res = await fetch(`${URL}/funciones/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(datos),
  });
  return res.json();
}

// Borra una funcion
export async function borrarFuncion(id) {
  await fetch(`${URL}/funciones/${id}`, { method: "DELETE" });
}

// Trae todas las reservas
export async function getReservas() {
  const res = await fetch(`${URL}/reservas`);
  return res.json();
}

// Trae las reservas de un solo usuario
export async function getReservasDeUsuario(usuarioId) {
  const res = await fetch(`${URL}/reservas?usuarioId=${usuarioId}`);
  return res.json();
}

// Crea una nueva reserva
export async function crearReserva(reserva) {
  const res = await fetch(`${URL}/reservas`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(reserva),
  });
  return res.json();
}

// Cambia algunos datos de una reserva
export async function actualizarReserva(id, datos) {
  const res = await fetch(`${URL}/reservas/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(datos),
  });
  return res.json();
}

// Borra una reserva
export async function borrarReserva(id) {
  await fetch(`${URL}/reservas/${id}`, { method: "DELETE" });
}
