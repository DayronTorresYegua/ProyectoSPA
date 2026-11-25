import { tareas, empleados } from './datos.js';
import { obtenerTodos, obtenerPorId, crear, actualizar, borrar } from './almacen.js';
import {
    crearFormularioRegistro,
    crearSeccionUsuarios,
    renderizarUsuarios,
    leerDatosFormulario,
    rellenarFormulario,
    limpiarFormulario,
    ponerModoEdicion,
    mostrarCamposContrasenia,
    enfocarFormulario,
    renderizarTareas
} from './ui.js';

const COLECCION_USUARIOS = 'usuarios';
let idUsuarioEnEdicion = null;

document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('listaTareas')) {
        renderizarTareas(tareas, empleados);
    }

    const contenedorRegistro = document.getElementById('pagina-registro');
    if (contenedorRegistro) {
        inicializarRegistro(contenedorRegistro);
    }
});

function inicializarRegistro(contenedor) {
    contenedor.append(crearFormularioRegistro(), crearSeccionUsuarios());

    document
        .getElementById('form-registro')
        .addEventListener('submit', manejarEnvioRegistro);

    document
        .getElementById('cancelar-edicion')
        .addEventListener('click', manejarCancelar);

    renderizarLista();
}

function manejarEnvioRegistro(evento) {
    evento.preventDefault();

    const usuario = leerDatosFormulario();

    if (idUsuarioEnEdicion !== null) {
        actualizar(COLECCION_USUARIOS, idUsuarioEnEdicion, usuario);
    } else {
        crear(COLECCION_USUARIOS, usuario);
    }

    manejarCancelar();
    renderizarLista();
}

function manejarEditar(id) {
    const usuario = obtenerPorId(COLECCION_USUARIOS, id);

    if (!usuario) {
        return;
    }

    idUsuarioEnEdicion = usuario.id;

    rellenarFormulario(usuario);
    mostrarCamposContrasenia(false);
    ponerModoEdicion(true);
    enfocarFormulario();
}

function manejarBorrar(id, nombre) {
    if (!confirm(`¿Borrar el usuario "${nombre}"?`)) {
        return;
    }

    borrar(COLECCION_USUARIOS, id);

    if (idUsuarioEnEdicion === id) {
        manejarCancelar();
    }

    renderizarLista();
}

function manejarCancelar() {
    idUsuarioEnEdicion = null;

    limpiarFormulario();
    mostrarCamposContrasenia(true);
    ponerModoEdicion(false);
}

function renderizarLista() {
    renderizarUsuarios(obtenerTodos(COLECCION_USUARIOS), {
        alEditar: manejarEditar,
        alBorrar: manejarBorrar
    });
}
