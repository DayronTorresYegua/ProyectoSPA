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
    actualizarTelefonoObligatorio,
    mostrarErrorCampo,
    limpiarErrores
} from './ui.js';
import {
    validarNombre,
    validarEmail,
    validarContrasenia,
    validarRepetirContrasenia,
    validarFechaNacimiento,
    validarCondiciones,
    validarTelefono,
    validarMotivo,
    validarMensaje
} from './validacion.js';

const COLECCION_USUARIOS = 'usuarios';
const COLECCION_MENSAJES = 'mensajes';
const CLAVE_CONTACTO_RECORDADO = 'contactoRecordado';
const DIAS_RECORDADO = 30;

let idUsuarioEnEdicion = null;
let validacionRegistro = null;
let validacionContacto = null;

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

    const formulario = document.getElementById('form-registro');

    formulario.addEventListener('submit', manejarEnvioRegistro);

    document
        .getElementById('cancelar-edicion')
        .addEventListener('click', manejarCancelar);

    validacionRegistro = conectarValidacion(formulario, {
        nombre: (valor) => validarNombre(valor),
        email: (valor) => validarEmail(valor),
        password: (valor, campo) => validarContrasenia(valor, campo.minLength),
        repeatPassword: (valor, campo, form) =>
            validarRepetirContrasenia(valor, form.elements.password.value),
        fechaNacimiento: (valor, campo) => validarFechaNacimiento(valor, campo.max),
        condiciones: (valor) => validarCondiciones(valor)
    });

    // Si la contraseña cambia, la repetición debe volver a comprobarse.
    formulario.elements.password.addEventListener('input', () => {
        if (validacionRegistro.tocado('repeatPassword')) {
            validacionRegistro.validar('repeatPassword');
        }
    });

    renderizarLista();
}

function conectarValidacion(formulario, validadores) {
    const tocados = new Set();

    const validar = (nombre) => {
        const campo = formulario.elements[nombre];
        const valor = campo.type === 'checkbox' ? campo.checked : campo.value;
        const mensaje = validadores[nombre](valor, campo, formulario);

        mostrarErrorCampo(campo, mensaje);
        return mensaje;
    };

    Object.keys(validadores).forEach((nombre) => {
        const campo = formulario.elements[nombre];

        campo.addEventListener('blur', () => {
            tocados.add(nombre);
            validar(nombre);
        });

        const alCambiar = () => {
            if (tocados.has(nombre)) {
                validar(nombre);
            }
        };

        campo.addEventListener('input', alCambiar);
        campo.addEventListener('change', alCambiar);
    });

    return {
        validar,
        tocado: (nombre) => tocados.has(nombre),
        validarTodo() {
            let primero = null;

            Object.keys(validadores).forEach((nombre) => {
                const campo = formulario.elements[nombre];

                if (campo.closest('[hidden]')) {
                    return;
                }

                tocados.add(nombre);

                if (validar(nombre) && !primero) {
                    primero = campo;
                }
            });

            if (primero) {
                primero.scrollIntoView({ behavior: 'smooth', block: 'center' });
                primero.focus({ preventScroll: true });
                return false;
            }

            return true;
        },
        limpiar() {
            tocados.clear();
            limpiarErrores(formulario);
        }
    };
}

function manejarEnvioRegistro(evento) {
    evento.preventDefault();

    if (!validacionRegistro.validarTodo()) {
        return;
    }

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

    validacionRegistro.limpiar();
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
    validacionRegistro.limpiar();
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

    validacionContacto = conectarValidacion(formulario, {
        nombre: (valor) => validarNombre(valor),
        email: (valor) => validarEmail(valor),
        telefono: (valor, campo) => validarTelefono(valor, campo.required),
        motivo: (valor) => validarMotivo(valor),
        mensaje: (valor, campo) => validarMensaje(valor, campo.minLength, campo.maxLength)
    });

    formulario.elements.prefiereLlamada.addEventListener('change', () => {
        actualizarTelefonoObligatorio();

        if (validacionContacto.tocado('telefono')) {
            validacionContacto.validar('telefono');
        }
    });

    rellenarContactoRecordado();
    renderizarMensajesEnviados();
}

function manejarEnvioContacto(evento) {
    evento.preventDefault();

    if (!validacionContacto.validarTodo()) {
        return;
    }

    const mensaje = {
        ...leerDatosContacto(),
        fecha: new Date().toISOString()
    };

    crear(COLECCION_MENSAJES, mensaje);
    recordarContacto(mensaje.nombre, mensaje.email);

    limpiarFormularioContacto();
    validacionContacto.limpiar();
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
