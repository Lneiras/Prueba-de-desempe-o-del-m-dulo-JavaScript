// pagina con las reservas del usuario que inicio sesion

import {
  getReservasDeUsuario,
  getFunciones,
  getFuncion,
  actualizarReserva,
  actualizarFuncion,
} from "../api.js";
import { getUsuario } from "../auth.js";
import { mostrarAlerta } from "../router.js";

// guardo las funciones aqui para usar el nombre de la pelicula
let funciones = [];

// busco el nombre de la pelicula de una funcion
function nombrePelicula(funcionId) {
  const f = funciones.find((x) => x.id === funcionId);
  return f ? f.pelicula : "?";
}

// muestro la tabla con las reservas del usuario
export async function render() {
  const usuario = getUsuario();
  const reservas = await getReservasDeUsuario(usuario.id);
  funciones = await getFunciones();

  // si no tiene reservas muestro un mensaje
  if (reservas.length === 0) {
    return `<h1>My Reservations</h1><p>You have no reservations yet.</p>`;
  }

  // hago una fila por cada reserva
  let filas = "";
  reservas.forEach((r) => {
    // solo se puede editar o cancelar si no esta cancelada
    const activa = r.estado !== "cancelada";

    filas += `
      <tr>
        <td>${nombrePelicula(r.funcionId)}</td>
        <td>${r.entradas}</td>
        <td>${r.estado}</td>
        <td>${r.fecha}</td>
        <td>
          <button class="btn btn-lila btn-sm btnEditar" data-id="${r.id}" ${activa ? "" : "disabled"}>Edit</button>
          <button class="btn btn-danger btn-sm btnCancelar" data-id="${r.id}" ${activa ? "" : "disabled"}>Cancel</button>
        </td>
      </tr>
    `;
  });

  return `
    <h1>My Reservations</h1>
    <table class="table mt-3">
      <thead>
        <tr><th>Movie</th><th>Tickets</th><th>Status</th><th>Date</th><th>Actions</th></tr>
      </thead>
      <tbody>${filas}</tbody>
    </table>
  `;
}

// activa los botones de editar y cancelar
export function init() {
  // botones para editar
  document.querySelectorAll(".btnEditar").forEach((boton) => {
    boton.addEventListener("click", () => editar(Number(boton.dataset.id)));
  });

  // botones para cancelar
  document.querySelectorAll(".btnCancelar").forEach((boton) => {
    boton.addEventListener("click", () => cancelar(Number(boton.dataset.id)));
  });
}

// cambia la cantidad de entradas de una reserva
async function editar(reservaId) {
  const usuario = getUsuario();
  const reservas = await getReservasDeUsuario(usuario.id);
  const reserva = reservas.find((r) => r.id === reservaId);

  // pregunto cuantas entradas quiere ahora
  const texto = prompt("New number of tickets:", reserva.entradas);
  if (texto === null) return;
  const nuevas = Number(texto);

  if (nuevas < 1) {
    mostrarAlerta("You must book at least 1 ticket", "danger");
    return;
  }

  // traigo la funcion para revisar los cupos
  const funcion = await getFuncion(reserva.funcionId);
  // la diferencia es cuantos cupos hay que quitar (o devolver si es negativa)
  const diferencia = nuevas - reserva.entradas;

  if (diferencia > funcion.disponibles) {
    mostrarAlerta("There are not enough seats", "danger");
    return;
  }

  // guardo las nuevas entradas y ajusto los cupos
  await actualizarReserva(reservaId, { entradas: nuevas });
  await actualizarFuncion(reserva.funcionId, {
    disponibles: funcion.disponibles - diferencia,
  });

  mostrarAlerta("Reservation updated!");
  location.reload();
}

// cancela una reserva y devuelve los cupos
async function cancelar(reservaId) {
  const usuario = getUsuario();
  const reservas = await getReservasDeUsuario(usuario.id);
  const reserva = reservas.find((r) => r.id === reservaId);

  // cambio el estado a cancelada
  await actualizarReserva(reservaId, { estado: "cancelada" });

  // devuelvo los cupos a la funcion
  const funcion = await getFuncion(reserva.funcionId);
  await actualizarFuncion(reserva.funcionId, {
    disponibles: funcion.disponibles + reserva.entradas,
  });

  mostrarAlerta("Reservation cancelled");
  location.reload();
}
