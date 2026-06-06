// Pagina del admin para ver y gestionar todas las reservas

import {
  getReservas,
  getFunciones,
  getFuncion,
  actualizarReserva,
  actualizarFuncion,
  borrarReserva,
} from "../api.js";
import { mostrarAlerta } from "../router.js";

// Guardo las funciones y usuarios para mostrar nombres
let funciones = [];

// Busca el nombre de la pelicula de una funcion
function nombrePelicula(funcionId) {
  const f = funciones.find((x) => x.id === funcionId);
  return f ? f.pelicula : "?";
}

// Dibuja la tabla con todas las reservas
export async function render() {
  const reservas = await getReservas();
  funciones = await getFunciones();

  // Armo una fila por cada reserva
  let filas = "";
  reservas.forEach((r) => {
    // Solo dejo aprobar o cancelar si no esta cancelada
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

// Activa los botones de la tabla
export function init() {
  // Botones para aprobar (poner confirmada)
  document.querySelectorAll(".btnAprobar").forEach((boton) => {
    boton.addEventListener("click", () => aprobar(Number(boton.dataset.id)));
  });

  // Botones para cancelar
  document.querySelectorAll(".btnCancelar").forEach((boton) => {
    boton.addEventListener("click", () => cancelar(Number(boton.dataset.id)));
  });

  // Botones para borrar
  document.querySelectorAll(".btnBorrar").forEach((boton) => {
    boton.addEventListener("click", () => borrar(Number(boton.dataset.id)));
  });
}

// Aprueba una reserva (la pone como confirmada)
async function aprobar(id) {
  await actualizarReserva(id, { estado: "confirmada" });
  mostrarAlerta("Reservation confirmed!");
  location.reload();
}

// Cancela una reserva y devuelve los cupos a la funcion
async function cancelar(id) {
  const reservas = await getReservas();
  const reserva = reservas.find((r) => r.id === id);

  // Pongo la reserva como cancelada
  await actualizarReserva(id, { estado: "cancelada" });

  // Devuelvo los cupos a la funcion
  const funcion = await getFuncion(reserva.funcionId);
  await actualizarFuncion(reserva.funcionId, {
    disponibles: funcion.disponibles + reserva.entradas,
  });

  mostrarAlerta("Reservation cancelled");
  location.reload();
}

// Borra una reserva por completo
async function borrar(id) {
  // Pido confirmacion antes de borrar
  if (!confirm("Delete this reservation?")) return;
  await borrarReserva(id);
  mostrarAlerta("Reservation deleted");
  location.reload();
}
