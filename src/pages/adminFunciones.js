// Pagina del admin para crear, editar y borrar funciones

import {
  getFunciones,
  getFuncion,
  crearFuncion,
  editarFuncion,
  borrarFuncion,
} from "../api.js";
import { mostrarAlerta } from "../router.js";

// Aqui guardo el id de la funcion que estoy editando (null = creando)
let editandoId = null;

// Dibuja el formulario y la tabla de funciones
export async function render() {
  const funciones = await getFunciones();

  // Armo una fila por cada funcion
  let filas = "";
  funciones.forEach((f) => {
    filas += `
      <tr>
        <td>${f.pelicula}</td>
        <td>${f.sala}</td>
        <td>${f.fecha} ${f.hora}</td>
        <td>${f.disponibles}/${f.capacidad}</td>
        <td>${f.estado}</td>
        <td>
          <button class="btn btn-lila btn-sm btnEditar" data-id="${f.id}">Edit</button>
          <button class="btn btn-danger btn-sm btnBorrar" data-id="${f.id}">Delete</button>
        </td>
      </tr>
    `;
  });

  return `
    <h1>Manage Functions</h1>

    <div class="card mb-4">
      <div class="card-header">New / Edit function</div>
      <div class="card-body">
        <form id="formFuncion" class="row g-2">
          <div class="col-md-4"><input class="form-control" id="pelicula" placeholder="Movie" /></div>
          <div class="col-md-2"><input class="form-control" id="sala" placeholder="Room" /></div>
          <div class="col-md-3"><input type="date" class="form-control" id="fecha" /></div>
          <div class="col-md-3"><input type="time" class="form-control" id="hora" /></div>
          <div class="col-md-3"><input type="number" class="form-control" id="capacidad" placeholder="Capacity" min="1" /></div>
          <div class="col-md-3">
            <select class="form-select" id="estado">
              <option value="activa">Active</option>
              <option value="cancelada">Cancelled</option>
            </select>
          </div>
          <div class="col-md-3"><button type="submit" class="btn btn-rosa w-100">Save</button></div>
        </form>
      </div>
    </div>

    <table class="table">
      <thead>
        <tr><th>Movie</th><th>Room</th><th>Date</th><th>Seats</th><th>Status</th><th>Actions</th></tr>
      </thead>
      <tbody>${filas}</tbody>
    </table>
  `;
}

// Activa el formulario y los botones de la tabla
export function init() {
  // Cuando se envia el formulario, guardo la funcion
  document.getElementById("formFuncion").addEventListener("submit", guardar);

  // Botones de editar: llenan el formulario
  document.querySelectorAll(".btnEditar").forEach((boton) => {
    boton.addEventListener("click", () => cargarEnFormulario(Number(boton.dataset.id)));
  });

  // Botones de borrar
  document.querySelectorAll(".btnBorrar").forEach((boton) => {
    boton.addEventListener("click", () => borrar(Number(boton.dataset.id)));
  });
}

// Guarda la funcion (crea una nueva o edita la que estaba)
async function guardar(e) {
  e.preventDefault();

  // Leo los datos del formulario
  const pelicula = document.getElementById("pelicula").value;
  const sala = document.getElementById("sala").value;
  const fecha = document.getElementById("fecha").value;
  const hora = document.getElementById("hora").value;
  const capacidad = Number(document.getElementById("capacidad").value);
  const estado = document.getElementById("estado").value;

  // Reviso que no haya campos vacios
  if (!pelicula || !sala || !fecha || !hora || capacidad < 1) {
    mostrarAlerta("Please fill all the fields", "danger");
    return;
  }

  if (editandoId === null) {
    // Creando: los cupos disponibles empiezan igual a la capacidad
    await crearFuncion({ pelicula, sala, fecha, hora, capacidad, disponibles: capacidad, estado });
    mostrarAlerta("Function created!");
  } else {
    // Editando: mantengo las entradas ya vendidas
    const vieja = await getFuncion(editandoId);
    const vendidas = vieja.capacidad - vieja.disponibles;
    const disponibles = Math.max(0, capacidad - vendidas);
    await editarFuncion(editandoId, { id: editandoId, pelicula, sala, fecha, hora, capacidad, disponibles, estado });
    mostrarAlerta("Function updated!");
    editandoId = null;
  }

  location.reload();
}

// Llena el formulario con los datos de una funcion para editarla
async function cargarEnFormulario(id) {
  const f = await getFuncion(id);
  document.getElementById("pelicula").value = f.pelicula;
  document.getElementById("sala").value = f.sala;
  document.getElementById("fecha").value = f.fecha;
  document.getElementById("hora").value = f.hora;
  document.getElementById("capacidad").value = f.capacidad;
  document.getElementById("estado").value = f.estado;
  editandoId = id;
}

// Borra una funcion despues de confirmar
async function borrar(id) {
  // Pido confirmacion antes de borrar
  if (!confirm("Delete this function?")) return;
  await borrarFuncion(id);
  mostrarAlerta("Function deleted");
  location.reload();
}
