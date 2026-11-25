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
    renderizarTareas,
    crearFormularioContacto,
    crearSeccionMensajes,
    renderizarMensajes,
    leerDatosContacto,
    rellenarContacto,
    limpiarFormularioContacto,
    actualizarContadorMensaje,
    actualizarTelefonoObligatorio
} from './ui.js';

const COLECCION_USUARIOS = 'usuarios';
const COLECCION_MENSAJES = 'mensajes';
const CLAVE_CONTACTO_RECORDADO = 'contactoRecordado';
const DIAS_RECORDADO = 30;

let idUsuarioEnEdicion = null;

document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('listaTareas')) {
        renderizarTareas(tareas, empleados);
    }

    const contenedorRegistro = document.getElementById('pagina-registro');
    if (contenedorRegistro) {
        inicializarRegistro(contenedorRegistro);
    }

    const contenedorContacto = document.getElementById('pagina-contacto');
    if (contenedorContacto) {
        inicializarContacto(contenedorContacto);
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

    // La contraseña no se guarda.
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

function inicializarContacto(contenedor) {
    contenedor.append(crearFormularioContacto(), crearSeccionMensajes());

    const formulario = document.getElementById('form-contacto');

    formulario.addEventListener('submit', manejarEnvioContacto);
    formulario.elements.mensaje.addEventListener('input', actualizarContadorMensaje);
    formulario.elements.prefiereLlamada.addEventListener('change', actualizarTelefonoObligatorio);

    rellenarContactoRecordado();
    renderizarMensajesEnviados();
}

function manejarEnvioContacto(evento) {
    evento.preventDefault();

    const mensaje = {
        ...leerDatosContacto(),
        fecha: new Date().toISOString()
    };

    crear(COLECCION_MENSAJES, mensaje);
    recordarContacto(mensaje.nombre, mensaje.email);

    limpiarFormularioContacto();
    rellenarContactoRecordado();
    renderizarMensajesEnviados();
}

function manejarBorrarMensaje(id) {
    if (!confirm('¿Borrar este mensaje?')) {
        return;
    }

    borrar(COLECCION_MENSAJES, id);
    renderizarMensajesEnviados();
}

function renderizarMensajesEnviados() {
    renderizarMensajes(obtenerTodos(COLECCION_MENSAJES), {
        alBorrar: manejarBorrarMensaje
    });
}

function recordarContacto(nombre, email) {
    const datos = {
        nombre,
        email,
        caduca: Date.now() + DIAS_RECORDADO * 24 * 60 * 60 * 1000
    };

    localStorage.setItem(CLAVE_CONTACTO_RECORDADO, JSON.stringify(datos));
}

function obtenerContactoRecordado() {
    let datos;

    try {
        datos = JSON.parse(localStorage.getItem(CLAVE_CONTACTO_RECORDADO));
    } catch (error) {
        localStorage.removeItem(CLAVE_CONTACTO_RECORDADO);
        return null;
    }

    if (!datos || !datos.caduca || datos.caduca < Date.now()) {
        localStorage.removeItem(CLAVE_CONTACTO_RECORDADO);
        return null;
    }

    return datos;
}

function rellenarContactoRecordado() {
    const datos = obtenerContactoRecordado();

    if (datos) {
        rellenarContacto(datos);
    }
}
