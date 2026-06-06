// Pagina de la cartelera: muestra las funciones y deja reservar

import { getFunciones, getFuncion, crearReserva, actualizarFuncion } from "../api.js";
import { getUsuario } from "../auth.js";
import { mostrarAlerta } from "../router.js";

// Dibuja todas las funciones en tarjetas
export async function render() {
  const funciones = await getFunciones();

  // Hago una tarjeta por cada funcion
  let tarjetas = "";
  funciones.forEach((f) => {
    // Se puede reservar solo si esta activa y tiene cupos
    const sePuede = f.estado === "activa" && f.disponibles > 0;

    tarjetas += `
      <div class="col-md-4 mb-4">
        <div class="card h-100">
          <div class="card-header">${f.pelicula}</div>
          <div class="card-body">
            <p>Room: ${f.sala}</p>
            <p>Date: ${f.fecha} - ${f.hora}</p>
            <p>Available: ${f.disponibles} / ${f.capacidad}</p>
            <p>Status: ${f.estado}</p>
            ${
              sePuede
                ? `<div class="input-group">
                     <input type="number" class="form-control entradas" min="1" value="1" />
                     <button class="btn btn-rosa btnReservar" data-id="${f.id}">Book</button>
                   </div>`
                : `<button class="btn btn-secondary" disabled>Not available</button>`
            }
          </div>
        </div>
      </div>
    `;
  });

  return `
    <h1>Showtimes</h1>
    <div class="row mt-3">${tarjetas}</div>
  `;
}

// Activa los botones de reservar
export function init() {
  const botones = document.querySelectorAll(".btnReservar");

  botones.forEach((boton) => {
    boton.addEventListener("click", async () => {
      const id = Number(boton.dataset.id);
      // Leo cuantas entradas escribio al lado del boton
      const input = boton.parentElement.querySelector(".entradas");
      const entradas = Number(input.value);

      await reservar(id, entradas);
    });
  });
}

// Hace la reserva si se cumplen las reglas
async function reservar(funcionId, entradas) {
  // Reviso que ponga un numero valido
  if (entradas < 1) {
    mostrarAlerta("You must book at least 1 ticket", "danger");
    return;
  }

  // Traigo la funcion para revisar los cupos en ese momento
  const funcion = await getFuncion(funcionId);

  // Regla: una funcion cancelada no recibe reservas
  if (funcion.estado === "cancelada") {
    mostrarAlerta("This function is cancelled", "danger");
    return;
  }

  // Regla: no se pueden reservar mas entradas que las disponibles
  if (entradas > funcion.disponibles) {
    mostrarAlerta("There are not enough seats", "danger");
    return;
  }

  // Creo la reserva con estado pendiente
  const usuario = getUsuario();
  await crearReserva({
    usuarioId: usuario.id,
    funcionId: funcionId,
    entradas: entradas,
    fecha: new Date().toISOString().slice(0, 10),
    estado: "pendiente",
  });

  // Actualizo los cupos disponibles de la funcion
  await actualizarFuncion(funcionId, {
    disponibles: funcion.disponibles - entradas,
  });

  mostrarAlerta("Reservation created!");
  // Vuelvo a dibujar la pagina para ver los cupos nuevos
  location.reload();
}
