import * as almacen from './almacen.js';
import * as ui from './ui.js';
import * as validar from './validacion.js';
import { Router } from './router.js';

const DIAS_RECORDADO = 30;
const CLAVE_SESION = 'usuarioSesion';
let idEnEdicion = null;
let validacionRegistro;
let validacionContacto;
let operacionEnCurso = false;
let usuarioSesion = leerSesion();

document.addEventListener('DOMContentLoaded', () => {
    ui.insertarEnlaceContacto();
    if (document.getElementById('app')) iniciarAplicacion();
    if (document.getElementById('listaTareas')) {
        inicializarTareas();
        cargarAyuda();
    }
    if (document.getElementById('pagina-registro')) inicializarRegistro();
    if (document.getElementById('pagina-contacto')) inicializarContacto();
    if (document.getElementById('pagina-acceso')) inicializarAcceso();
    actualizarSesion();
});

window.addEventListener('pageshow', (evento) => {
    if (!evento.persisted) return;
    usuarioSesion = leerSesion();
    actualizarSesion();
});

function leerSesion() {
    try {
        return JSON.parse(sessionStorage.getItem(CLAVE_SESION));
    } catch (error) {
        return null;
    }
}

function guardarSesion({ id, nombre }) {
    const usuario = { id, nombre };
    sessionStorage.setItem(CLAVE_SESION, JSON.stringify(usuario));
    usuarioSesion = usuario;
}

function actualizarSesion() {
    ui.pintarCabeceraSesion(usuarioSesion, cerrarSesion);

    ui.actualizarBotonesMensajes(Boolean(usuarioSesion));

    const formulario = document.getElementById('form-acceso');
    if (formulario) {
        formulario.hidden = Boolean(usuarioSesion);
        const estado = document.getElementById('estadoSesion');
        estado.textContent = usuarioSesion ? `Sesión iniciada como ${usuarioSesion.nombre}.` : '';
    }
}

function cerrarSesion() {
    sessionStorage.removeItem(CLAVE_SESION);
    usuarioSesion = null;
    actualizarSesion();

    const formulario = document.getElementById('form-acceso');
    if (formulario) {
        formulario.elements.nombre.focus();
    } else {
        document.querySelector('#cabeceraSesion a').focus();
    }
}

function iniciarAplicacion() {
    const enrutador = new Router(document.getElementById('app'));

    enrutador.registrar('/inicio', () => ui.crearVistaInicio(usuarioSesion));
    enrutador.registrarNoEncontrada(() => ui.crearVistaNoEncontrada());
    enrutador.iniciar();
}

function inicializarAcceso() {
    const formulario = ui.crearFormularioAcceso();
    document.getElementById('pagina-acceso').append(formulario, ui.crearEstado('estadoSesion'));

    const validacion = conectarValidacion(formulario, {
        nombre: validar.validarNombre,
        email: validar.validarEmail
    });

    formulario.addEventListener('submit', async (evento) => {
        evento.preventDefault();
        if (usuarioSesion || operacionEnCurso || !validacion.validarTodo()) return;

        const parametros = new URLSearchParams({
            nombre: formulario.elements.nombre.value.trim(),
            email: formulario.elements.email.value.trim()
        });

        const consultado = await ejecutarOperacion('estadoAcceso', 'Comprobando datos…', 'No se pudo iniciar sesión.', async () => {
            const [usuario] = await almacen.obtenerTodos('usuarios', parametros);
            if (usuario) guardarSesion(usuario);
        });

        if (!consultado) return;
        if (!usuarioSesion) {
            document.getElementById('estadoAcceso').textContent = 'El nombre de usuario o el correo no coinciden.';
            return;
        }

        formulario.reset();
        validacion.limpiar();
        actualizarSesion();
        document.querySelector('#cabeceraSesion button').focus();
    });
}

async function ejecutarOperacion(idEstado, textoCarga, textoError, operacion) {
    if (operacionEnCurso) return false;

    const estado = document.getElementById(idEstado);
    operacionEnCurso = true;
    estado.textContent = textoCarga;

    try {
        await operacion();
        estado.textContent = '';
        return true;
    } catch (error) {
        estado.textContent = `${textoError} ${error.message}`;
        return false;
    } finally {
        operacionEnCurso = false;
    }
}

function inicializarTareas() {
    const resumen = document.getElementById('resumenTareas');
    resumen.before(ui.crearFiltrosTareas());

    const buscador = document.getElementById('buscarTareas');
    const filtroEmpleado = document.getElementById('filtroEmpleado');
    const orden = document.getElementById('ordenTareas');
    let empleados;
    let ultimaBusqueda = 0;

    async function pintarTareas() {
        const numeroBusqueda = ++ultimaBusqueda;
        const texto = buscador.value.trim();
        const parametros = new URLSearchParams();
        parametros.set('completada', 'false');
        if (texto) parametros.set('q', texto);
        if (filtroEmpleado.value) parametros.set('empleadoId', filtroEmpleado.value);
        parametros.set('_sort', 'fecha');
        parametros.set('_order', orden.value);

        resumen.textContent = 'Cargando tareas…';

        try {
            const [tareas, datosEmpleados] = await Promise.all([
                almacen.obtenerTodos('tareas', parametros),
                empleados ?? almacen.obtenerTodos('empleados')
            ]);
            // Si el usuario ha cambiado los filtros, esta respuesta ya no sirve.
            if (numeroBusqueda !== ultimaBusqueda) return;

            if (!empleados) {
                empleados = datosEmpleados;
                ui.rellenarFiltroEmpleados(filtroEmpleado, empleados);
            }
            ui.renderizarTareas(tareas, empleados);
            resumen.textContent = '';
        } catch (error) {
            if (numeroBusqueda !== ultimaBusqueda) return;
            document.getElementById('listaTareas').replaceChildren();
            resumen.textContent = `No se pudieron cargar las tareas. ${error.message}`;
        }
    }

    buscador.addEventListener('input', pintarTareas);
    filtroEmpleado.addEventListener('change', pintarTareas);
    orden.addEventListener('change', pintarTareas);
    pintarTareas();
}

async function cargarAyuda() {
    const ayuda = document.getElementById('ayudaTareas');
    ayuda.textContent = 'Cargando ayuda…';

    try {
        const respuesta = await fetch(new URL('../ayuda.txt', import.meta.url), { method: 'GET' });
        if (!respuesta.ok) throw new Error(`Error ${respuesta.status}`);
        ayuda.textContent = await respuesta.text();
    } catch (error) {
        ayuda.textContent = `No se pudo cargar la ayuda. ${error.message}`;
    }
}

function conectarValidacion(formulario, reglas, blurAlSalir = null) {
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
            const error = validar(nombre);

            if (!error && blurAlSalir) {
                blurAlSalir(nombre, campo.value)
            }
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

    formulario.addEventListener('submit', async (evento) => {
        evento.preventDefault();
        if (operacionEnCurso || !validacionRegistro.validarTodo()) return;

        const usuario = ui.leerDatosFormulario();
        const guardado = await ejecutarOperacion('estadoRegistro', 'Guardando usuario…', 'No se pudo guardar el usuario.', async () => {
            if (idEnEdicion === null) {
                await almacen.crear('usuarios', usuario);
            } else {
                const actualizado = await almacen.actualizar('usuarios', idEnEdicion, usuario);
                if (usuarioSesion?.id === actualizado.id) {
                    guardarSesion(actualizado);
                    actualizarSesion();
                }
            }
        });

        if (!guardado) return;
        cancelarEdicion();
        await pintarUsuarios();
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

    document.getElementById('cancelar-edicion').addEventListener('click', () => {
        if (!operacionEnCurso) cancelarEdicion();
    });
    pintarUsuarios();
}

async function pintarUsuarios() {
    await ejecutarOperacion('listaUsuariosEstado', 'Cargando usuarios…', 'No se pudieron cargar los usuarios.', async () => {
        const usuarios = await almacen.obtenerTodos('usuarios');
        ui.renderizarUsuarios(usuarios, { alEditar: editarUsuario, alBorrar: borrarUsuario });
    });
}

async function editarUsuario(id) {
    await ejecutarOperacion('listaUsuariosEstado', 'Cargando usuario…', 'No se pudo cargar el usuario.', async () => {
        const usuario = await almacen.obtenerPorId('usuarios', id);
        idEnEdicion = usuario.id;
        validacionRegistro.limpiar();
        ui.rellenarFormulario(usuario);
        ui.mostrarCamposContrasenia(false);
        ui.ponerModoEdicion(true);
        ui.enfocarFormulario();
    });
}

async function borrarUsuario(id, nombre) {
    if (operacionEnCurso || !confirm(`¿Borrar el usuario "${nombre}"?`)) return;

    const borrado = await ejecutarOperacion('listaUsuariosEstado', 'Borrando usuario…', 'No se pudo borrar el usuario.', async () => {
        await almacen.borrar('usuarios', id);
    });

    if (!borrado) return;
    if (usuarioSesion?.id === id) cerrarSesion();
    if (idEnEdicion === id) cancelarEdicion();
    await pintarUsuarios();
}

function cancelarEdicion() {
    idEnEdicion = null;
    ui.limpiarFormulario();
    validacionRegistro.limpiar();
    ui.mostrarCamposContrasenia(true);
    ui.ponerModoEdicion(false);
    document.getElementById('estadoRegistro').textContent = '';
}

function inicializarContacto() {
    document.getElementById('pagina-contacto').append(
        ui.crearFormularioContacto(),
        ui.crearSeccionMensajes()
    );

    const formulario = document.getElementById('form-contacto');

    formulario.addEventListener('submit', async (evento) => {
        evento.preventDefault();
        if (operacionEnCurso || !validacionContacto.validarTodo()) return;

        const mensaje = { ...ui.leerDatosContacto(), fecha: new Date().toISOString() };
        const guardado = await ejecutarOperacion('estadoContacto', 'Guardando mensaje…', 'No se pudo guardar el mensaje.', async () => {
            await almacen.crear('mensajes', mensaje);
        });

        if (!guardado) return;
        guardarRecordado(mensaje.nombre, mensaje.email, mensaje.telefono);
        ui.limpiarFormularioContacto();
        validacionContacto.limpiar();
        await pintarMensajes();
    });

    validacionContacto = conectarValidacion(formulario, {
        nombre: validar.validarNombre,
        email: validar.validarEmail,
        telefono: (valor, campo) => validar.validarTelefono(valor, campo.required),
        motivo: validar.validarMotivo,
        mensaje: (valor, campo) => validar.validarMensaje(valor, campo.minLength, campo.maxLength)
    }, actualizarRecordado);

    formulario.elements.mensaje.addEventListener('input', ui.actualizarContadorMensaje);
    formulario.elements.prefiereLlamada.addEventListener('change', () => {
        ui.actualizarTelefonoObligatorio();
        if (validacionContacto.tocado('telefono')) validacionContacto.validar('telefono');
    });

    ui.actualizarContadorMensaje();
    rellenarRecordado();
    pintarMensajes();
}

async function pintarMensajes() {
    await ejecutarOperacion('listaMensajesEstado', 'Cargando mensajes…', 'No se pudieron cargar los mensajes.', async () => {
        const mensajes = await almacen.obtenerTodos('mensajes');
        ui.renderizarMensajes(mensajes, { alBorrar: borrarMensaje });
        ui.actualizarBotonesMensajes(Boolean(usuarioSesion));
    });
}

async function borrarMensaje(id) {
    if (!usuarioSesion || operacionEnCurso || !confirm('¿Borrar este mensaje?')) return;

    const borrado = await ejecutarOperacion('listaMensajesEstado', 'Borrando mensaje…', 'No se pudo borrar el mensaje.', async () => {
        await almacen.borrar('mensajes', id);
    });

    if (borrado) await pintarMensajes();
}

function guardarRecordado(nombre, email, telefono) {
    const datos = encodeURIComponent(JSON.stringify({ nombre, email, telefono }));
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

function actualizarRecordado(nombreCampo, valor) {

    const camposRecordados = ['nombre', 'email', 'telefono']

    if (!camposRecordados.includes(nombreCampo)) return; 

    const datos = leerRecordado() ?? {
        nombre: '',
        email: '',
        telefono: ''
    }

    datos[nombreCampo] = valor.trim()

    guardarRecordado(datos.nombre, datos.email, datos.telefono)


}