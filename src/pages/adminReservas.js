// pagina del admin para las reservas

import {
  getReservas,
  getFunciones,
  getFuncion,
  actualizarReserva,
  actualizarFuncion,
  borrarReserva,
} from "../api.js";
import { mostrarAlerta } from "../router.js";

// guardo las funciones y usuarios para mostrar nombres
let funciones = [];

// busca el nombre de la pelicula de una funcion
function nombrePelicula(funcionId) {
  const f = funciones.find((x) => x.id === funcionId);
  return f ? f.pelicula : "?";
}

// dibuja la tabla con todas las reservas
export async function render() {
  const reservas = await getReservas();
  funciones = await getFunciones();

  // armo una fila por cada reserva
  let filas = "";
  reservas.forEach((r) => {
    // solo dejo aprobar o cancelar si no esta cancelada
    const activa = r.estado !== "cancelada";

    filas += `
      <tr>
        <td>${nombrePelicula(r.funcionId)}</td>
        <td>${r.entradas}</td>
        <td>${r.estado}</td>
        <td>${r.fecha}</td>
        <td>
          <button class="btn btn-success btn-sm btnAprobar" data-id="${r.id}" ${activa ? "" : "disabled"}>Approve</button>
          <button class="btn btn-lila btn-sm btnCancelar" data-id="${r.id}" ${activa ? "" : "disabled"}>Cancel</button>
          <button class="btn btn-danger btn-sm btnBorrar" data-id="${r.id}">Delete</button>
        </td>
      </tr>
    `;
  });

  return `
    <h1>All Reservations</h1>
    <table class="table mt-3">
      <thead>
        <tr><th>Movie</th><th>Tickets</th><th>Status</th><th>Date</th><th>Actions</th></tr>
      </thead>
      <tbody>${filas}</tbody>
    </table>
  `;
}

// activa los botones de la tabla
export function init() {
  // boton para aprobar (poner confirmada)
  document.querySelectorAll(".btnAprobar").forEach((boton) => {
    boton.addEventListener("click", () => aprobar(Number(boton.dataset.id)));
  });

  // boton para cancelar
  document.querySelectorAll(".btnCancelar").forEach((boton) => {
    boton.addEventListener("click", () => cancelar(Number(boton.dataset.id)));
  });

  // boton para borrar
  document.querySelectorAll(".btnBorrar").forEach((boton) => {
    boton.addEventListener("click", () => borrar(Number(boton.dataset.id)));
  });
}

// aprueba una reserva (la pone como confirmada)
async function aprobar(id) {
  await actualizarReserva(id, { estado: "confirmada" });
  mostrarAlerta("Reservation confirmed!");
  location.reload();
}

// cancela una reserva y devuelve los cupos a la funcion
async function cancelar(id) {
  const reservas = await getReservas();
  const reserva = reservas.find((r) => r.id === id);

  // pongo la reserva como cancelada
  await actualizarReserva(id, { estado: "cancelada" });

  // devuelvo los cupos a la funcion
  const funcion = await getFuncion(reserva.funcionId);
  await actualizarFuncion(reserva.funcionId, {
    disponibles: funcion.disponibles + reserva.entradas,
  });

  mostrarAlerta("Reservation cancelled");
  location.reload();
}

// borra una reserva por completo
async function borrar(id) {
  // Pido confirmacion antes de borrar
  if (!confirm("Delete this reservation?")) return;
  await borrarReserva(id);
  mostrarAlerta("Reservation deleted");
  location.reload();
}
