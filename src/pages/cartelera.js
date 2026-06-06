// pagina de la cartelera: muestra las funciones y deja reservar

import { getFunciones, getFuncion, crearReserva, actualizarFuncion } from "../api.js";
import { getUsuario } from "../auth.js";
import { mostrarAlerta } from "../router.js";

// dibuja todas las funciones en tarjetas
export async function render() {
  const funciones = await getFunciones();

  // hago una tarjeta para cada funcion
  let tarjetas = "";
  funciones.forEach((f) => {
    // se puede reservar solo si esta activa y tiene cupos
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

// activa los botones de reservar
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

// hace la reserva si se cumplen las reglas
async function reservar(funcionId, entradas) {
  // reviso que ponga un numero valido
  if (entradas < 1) {
    mostrarAlerta("You must book at least 1 ticket", "danger");
    return;
  }

  // traigo la funcion para revisar los cupos en ese momento
  const funcion = await getFuncion(funcionId);

  // aqui se evita que una funcion cancelada tenga reservas
  if (funcion.estado === "cancelada") {
    mostrarAlerta("This function is cancelled", "danger");
    return;
  }

  // evitamos que se puedan reservar mas entradas que las disponibles
  if (entradas > funcion.disponibles) {
    mostrarAlerta("There are not enough seats", "danger");
    return;
  }

  // creo la reserva con estado pendiente
  const usuario = getUsuario();
  await crearReserva({
    usuarioId: usuario.id,
    funcionId: funcionId,
    entradas: entradas,
    fecha: new Date().toISOString().slice(0, 10),
    estado: "pendiente",
  });

  // actualizo los cupos disponibles de la funcion
  await actualizarFuncion(funcionId, {
    disponibles: funcion.disponibles - entradas,
  });

  mostrarAlerta("Reservation created!");
  // Vuelvo a dibujar la pagina para ver los cupos nuevos
  location.reload();
}
