import * as almacen from './almacen.js';
import * as ui from './ui.js';
import * as validar from './validacion.js';

const DIAS_RECORDADO = 30;
let idEnEdicion = null;
let validacionRegistro;
let validacionContacto;

document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('listaTareas')) {
        const tareas = almacen.obtenerTodos('tareas');
        const empleados = almacen.obtenerTodos('empleados');
        ui.renderizarTareas(tareas, empleados);
    }
    if (document.getElementById('pagina-registro')) inicializarRegistro();
    if (document.getElementById('pagina-contacto')) inicializarContacto();
});

function conectarValidacion(formulario, reglas) {
    const tocados = new Set();
    const nombres = Object.keys(reglas);

    const validar = (nombre) => {
        const campo = formulario.elements[nombre];
        const valor = campo.type === 'checkbox' ? campo.checked : campo.value;
        const error = reglas[nombre](valor, campo, formulario);
        ui.mostrarErrorCampo(campo, error);
        return error;
    };

    nombres.forEach((nombre) => {
        const campo = formulario.elements[nombre];
        campo.addEventListener('blur', () => {
            tocados.add(nombre);
            validar(nombre);
        });
        ['input', 'change'].forEach((evento) => campo.addEventListener(evento, () => {
            if (tocados.has(nombre)) validar(nombre);
        }));
    });

    return {
        validar,
        tocado: (nombre) => tocados.has(nombre),
        validarTodo() {
            const conError = nombres.filter((nombre) => {
                const campo = formulario.elements[nombre];
                if (campo.closest('[hidden]')) return false;
                tocados.add(nombre);
                return Boolean(validar(nombre));
            });

            if (conError.length) {
                const primero = formulario.elements[conError[0]];
                primero.scrollIntoView({ behavior: 'smooth', block: 'center' });
                primero.focus({ preventScroll: true });
            }
            return conError.length === 0;
        },
        limpiar() {
            tocados.clear();
            ui.limpiarErrores(formulario);
        }
    };
}

function inicializarRegistro() {
    document.getElementById('pagina-registro').append(
        ui.crearFormularioRegistro(),
        ui.crearSeccionUsuarios()
    );

    const formulario = document.getElementById('form-registro');

    formulario.addEventListener('submit', (evento) => {
        evento.preventDefault();
        if (!validacionRegistro.validarTodo()) return;

        const usuario = ui.leerDatosFormulario();
        if (idEnEdicion === null) {
            almacen.crear('usuarios', usuario);
        } else {
            almacen.actualizar('usuarios', idEnEdicion, usuario);
        }

        cancelarEdicion();
        pintarUsuarios();
    });

    validacionRegistro = conectarValidacion(formulario, {
        nombre: validar.validarNombre,
        email: validar.validarEmail,
        password: (valor, campo) => validar.validarContrasenia(valor, campo.minLength),
        repeatPassword: (valor, campo, form) =>
            validar.validarRepetirContrasenia(valor, form.elements.password.value),
        fechaNacimiento: (valor, campo) => validar.validarFechaNacimiento(valor, campo.max),
        condiciones: validar.validarCondiciones
    });

    formulario.elements.password.addEventListener('input', () => {
        if (validacionRegistro.tocado('repeatPassword')) {
            validacionRegistro.validar('repeatPassword');
        }
    });

    document.getElementById('cancelar-edicion').addEventListener('click', cancelarEdicion);
    pintarUsuarios();
}

function pintarUsuarios() {
    ui.renderizarUsuarios(almacen.obtenerTodos('usuarios'), {
        alEditar(id) {
            const usuario = almacen.obtenerPorId('usuarios', id);
            if (!usuario) return;

            idEnEdicion = usuario.id;
            validacionRegistro.limpiar();
            ui.rellenarFormulario(usuario);
            ui.mostrarCamposContrasenia(false);
            ui.ponerModoEdicion(true);
            ui.enfocarFormulario();
        },
        alBorrar(id, nombre) {
            if (!confirm(`¿Borrar el usuario "${nombre}"?`)) return;
            almacen.borrar('usuarios', id);
            if (idEnEdicion === id) cancelarEdicion();
            pintarUsuarios();
        }
    });
}

function cancelarEdicion() {
    idEnEdicion = null;
    ui.limpiarFormulario();
    validacionRegistro.limpiar();
    ui.mostrarCamposContrasenia(true);
    ui.ponerModoEdicion(false);
}

function inicializarContacto() {
    document.getElementById('pagina-contacto').append(
        ui.crearFormularioContacto(),
        ui.crearSeccionMensajes()
    );

    const formulario = document.getElementById('form-contacto');

    formulario.addEventListener('submit', (evento) => {
        evento.preventDefault();
        if (!validacionContacto.validarTodo()) return;

        const mensaje = { ...ui.leerDatosContacto(), fecha: new Date().toISOString() };
        almacen.crear('mensajes', mensaje);
        guardarRecordado(mensaje.nombre, mensaje.email);

        ui.limpiarFormularioContacto();
        validacionContacto.limpiar();
        pintarMensajes();
    });

    validacionContacto = conectarValidacion(formulario, {
        nombre: validar.validarNombre,
        email: validar.validarEmail,
        telefono: (valor, campo) => validar.validarTelefono(valor, campo.required),
        motivo: validar.validarMotivo,
        mensaje: (valor, campo) => validar.validarMensaje(valor, campo.minLength, campo.maxLength)
    });

    formulario.elements.mensaje.addEventListener('input', ui.actualizarContadorMensaje);
    formulario.elements.prefiereLlamada.addEventListener('change', () => {
        ui.actualizarTelefonoObligatorio();
        if (validacionContacto.tocado('telefono')) validacionContacto.validar('telefono');
    });

    ui.actualizarContadorMensaje();
    rellenarRecordado();
    pintarMensajes();
}

function pintarMensajes() {
    ui.renderizarMensajes(almacen.obtenerTodos('mensajes'), {
        alBorrar(id) {
            if (!confirm('¿Borrar este mensaje?')) return;
            almacen.borrar('mensajes', id);
            pintarMensajes();
        }
    });
}

function guardarRecordado(nombre, email) {
    const datos = encodeURIComponent(JSON.stringify({ nombre, email }));
    const segundos = DIAS_RECORDADO * 24 * 60 * 60;
    document.cookie = `contactoRecordado=${datos}; Max-Age=${segundos}; Path=/; SameSite=Lax`;
}

function leerRecordado() {
    const prefijo = 'contactoRecordado=';
    const cookie = document.cookie.split(';').map((parte) => parte.trim())
        .find((parte) => parte.startsWith(prefijo));
    if (!cookie) return null;

    try {
        return JSON.parse(decodeURIComponent(cookie.slice(prefijo.length)));
    } catch (error) {
        console.warn('Recordado de contacto no válido:', error);
        return null;
    }
}

function rellenarRecordado() {
    const datos = leerRecordado();
    if (datos) ui.rellenarContacto(datos);
}
