import * as almacen from './almacen.js';
import * as ui from './ui.js';
import * as validar from './validacion.js';
import { Router } from './router.js';

const DIAS_RECORDADO = 30;
const CLAVE_SESION = 'usuarioSesion';
let usuarioSesion = leerSesion();
let enrutador = null;

document.addEventListener('DOMContentLoaded', () => {
    if (!document.getElementById('app')) return;
    iniciarAplicacion();
    actualizarSesion();
});

window.addEventListener('pageshow', (evento) => {
    if (!evento.persisted || !document.getElementById('app')) return;
    usuarioSesion = leerSesion();
    actualizarSesion();
    enrutador?.resolver();
});

function leerSesion() {
    try {
        const usuario = JSON.parse(sessionStorage.getItem(CLAVE_SESION));
        if (sesionValida(usuario)) return usuario;
    } catch (error) {
        // Una sesión guardada con un formato incorrecto se descarta.
    }

    sessionStorage.removeItem(CLAVE_SESION);
    return null;
}

/** La sesión debe incluir un rol conocido y un hotel válido (o null). */
function sesionValida(usuario) {
    return Boolean(
        usuario &&
        Number.isInteger(usuario.id) &&
        typeof usuario.nombre === 'string' &&
        (usuario.rol === 'empleado' || usuario.rol === 'jefe') &&
        (usuario.hotelId === null || Number.isInteger(usuario.hotelId))
    );
}

function guardarSesion({ id, nombre, email, rol, hotelId }) {
    const usuario = {
        id,
        nombre,
        email,
        rol: rol === 'jefe' ? 'jefe' : 'empleado',
        hotelId: Number.isInteger(hotelId) ? hotelId : null
    };
    sessionStorage.setItem(CLAVE_SESION, JSON.stringify(usuario));
    usuarioSesion = usuario;
}

function actualizarSesion(raiz = document) {
    ui.pintarNavegacion(opcionesNavegacion(usuarioSesion));
    ui.pintarCabeceraSesion(usuarioSesion, cerrarSesion);
    ui.actualizarBotonesMensajes(Boolean(usuarioSesion), raiz);

    const formulario = raiz.querySelector('#form-acceso');
    if (formulario) {
        formulario.hidden = Boolean(usuarioSesion);
        const estado = raiz.querySelector('#estadoSesion');
        estado.textContent = usuarioSesion ? `Sesión iniciada como ${usuarioSesion.nombre}.` : '';
    }
}

/** Enlaces de cabecera permitidos para la sesión actual. */
function opcionesNavegacion(usuario) {
    const enlaces = [];

    if (puedeUsarTareas(usuario)) {
        enlaces.push({ texto: 'Tareas', href: '#/tareas' });
    }
    enlaces.push({ texto: 'Contacto', href: '#/contacto' });

    return enlaces;
}

function puedeUsarTareas(usuario) {
    return Boolean(
        usuario &&
        usuario.rol === 'empleado' &&
        Number.isInteger(usuario.hotelId)
    );
}

function cerrarSesion() {
    sessionStorage.removeItem(CLAVE_SESION);
    usuarioSesion = null;
    actualizarSesion();
    enrutador?.navegar('/acceso');

    const formulario = document.getElementById('form-acceso');
    if (formulario) formulario.elements.nombre.focus();
}

function iniciarAplicacion() {
    enrutador = new Router(document.getElementById('app'));

    registrarVista(enrutador, '/inicio', inicializarInicio, permitirInicio);
    registrarVista(enrutador, '/acceso', inicializarAcceso);
    registrarVista(enrutador, '/registro', inicializarRegistro);
    registrarVista(enrutador, '/contacto', inicializarContacto);
    registrarVista(enrutador, '/tareas', inicializarTareas, permitirTareas);

    enrutador.registrarNoEncontrada(() => {
        ui.cerrarFicha();
        return ui.crearVistaNoEncontrada();
    });

    enrutador.iniciar();
}

function registrarVista(enrutador, patron, inicializarVista, acceso = null) {
    enrutador.registrar(patron, (parametros) => {
        ui.cerrarFicha();
        const vista = inicializarVista(parametros);
        actualizarSesion(vista);
        return vista;
    }, acceso);
}

/** Las rutas protegidas redirigen al acceso cuando no hay sesión. */
function permitirInicio() {
    return usuarioSesion ? null : '/acceso';
}

/** Tareas solo está disponible para empleados con hotel asignado. */
function permitirTareas() {
    if (!usuarioSesion) return '/acceso';
    return puedeUsarTareas(usuarioSesion) ? null : '/inicio';
}

function inicializarInicio() {
    const vista = ui.crearVistaInicio(usuarioSesion);
    const nombreHotel = vista.querySelector('#nombreHotel');

    if (nombreHotel && Number.isInteger(usuarioSesion?.hotelId)) {
        const idHotel = usuarioSesion.hotelId;

        almacen.obtenerPorId('hoteles', idHotel)
            .then((hotel) => {
                if (vista.isConnected) nombreHotel.textContent = hotel.nombre;
            })
            .catch((error) => {
                if (vista.isConnected) nombreHotel.textContent = 'Hotel no disponible.';
                console.warn('No se pudo cargar el hotel:', error);
            });
    }

    return vista;
}

function crearGestorOperaciones() {
    let enCurso = false;

    return {
        get enCurso() {
            return enCurso;
        },
        async ejecutar(estado, textoCarga, textoError, operacion) {
            if (enCurso) return false;

            enCurso = true;
            estado.textContent = textoCarga;

            try {
                await operacion();
                estado.textContent = '';
                return true;
            } catch (error) {
                estado.textContent = `${textoError} ${error.message}`;
                return false;
            } finally {
                enCurso = false;
            }
        }
    };
}

function inicializarAcceso() {
    const operaciones = crearGestorOperaciones();
    const vista = ui.crearVistaAcceso();
    const formulario = vista.querySelector('#form-acceso');
    const estadoAcceso = vista.querySelector('#estadoAcceso');

    const validacion = conectarValidacion(formulario, {
        nombre: validar.validarNombre,
        email: validar.validarEmail
    });

    formulario.addEventListener('submit', async (evento) => {
        evento.preventDefault();
        if (usuarioSesion || operaciones.enCurso || !validacion.validarTodo()) return;

        const parametros = new URLSearchParams({
            nombre: formulario.elements.nombre.value.trim(),
            email: formulario.elements.email.value.trim()
        });

        const consultado = await operaciones.ejecutar(estadoAcceso, 'Comprobando datos…', 'No se pudo iniciar sesión.', async () => {
            const [usuario] = await almacen.obtenerTodos('usuarios', parametros);
            if (usuario) guardarSesion(usuario);
        });

        if (!consultado) return;
        if (!usuarioSesion) {
            estadoAcceso.textContent = 'El nombre de usuario o el correo no coinciden.';
            return;
        }

        formulario.reset();
        validacion.limpiar();
        enrutador.navegar('/inicio');
    });

    return vista;
}

function inicializarRegistro() {
    const operaciones = crearGestorOperaciones();
    let idEnEdicion = null;
    let validacionRegistro;

    const vista = ui.crearVistaRegistro({ editarUsuario, borrarUsuario });
    const formulario = vista.querySelector('#form-registro');
    const listaUsuarios = vista.querySelector('#listaUsuarios');
    const estadoLista = vista.querySelector('#listaUsuariosEstado');
    const estadoRegistro = vista.querySelector('#estadoRegistro');
    const botonCancelar = vista.querySelector('#cancelar-edicion');

    formulario.addEventListener('submit', async (evento) => {
        evento.preventDefault();
        if (operaciones.enCurso || !validacionRegistro.validarTodo()) return;

        const usuario = ui.leerDatosFormulario(formulario);
        const guardado = await operaciones.ejecutar(estadoRegistro, 'Guardando usuario…', 'No se pudo guardar el usuario.', async () => {
            if (idEnEdicion === null) {
                // Las cuentas creadas desde el registro son empleados sin hotel.
                await almacen.crear('usuarios', { ...usuario, rol: 'empleado', hotelId: null });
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

    botonCancelar.addEventListener('click', () => {
        if (!operaciones.enCurso) cancelarEdicion();
    });

    pintarUsuarios();
    return vista;

    async function pintarUsuarios() {
        await operaciones.ejecutar(estadoLista, 'Cargando usuarios…', 'No se pudieron cargar los usuarios.', async () => {
            const usuarios = await almacen.obtenerTodos('usuarios');
            ui.renderizarUsuarios(listaUsuarios, usuarios);
        });
    }

    async function editarUsuario(id) {
        await operaciones.ejecutar(estadoLista, 'Cargando usuario…', 'No se pudo cargar el usuario.', async () => {
            const usuario = await almacen.obtenerPorId('usuarios', id);
            idEnEdicion = usuario.id;
            validacionRegistro.limpiar();
            ui.rellenarFormulario(formulario, usuario);
            ui.mostrarCamposContrasenia(formulario, false);
            ui.ponerModoEdicion(formulario, true);
            ui.enfocarFormulario(formulario);
        });
    }

    async function borrarUsuario(id, nombre) {
        if (operaciones.enCurso || !confirm(`¿Borrar el usuario "${nombre}"?`)) return;

        const borrado = await operaciones.ejecutar(estadoLista, 'Borrando usuario…', 'No se pudo borrar el usuario.', async () => {
            await almacen.borrar('usuarios', id);
        });

        if (!borrado) return;
        if (usuarioSesion?.id === id) cerrarSesion();
        if (idEnEdicion === id) cancelarEdicion();
        await pintarUsuarios();
    }

    function cancelarEdicion() {
        idEnEdicion = null;
        ui.limpiarFormulario(formulario);
        validacionRegistro.limpiar();
        ui.mostrarCamposContrasenia(formulario, true);
        ui.ponerModoEdicion(formulario, false);
        estadoRegistro.textContent = '';
    }
}

function inicializarContacto() {
    const operaciones = crearGestorOperaciones();
    let validacionContacto;

    const vista = ui.crearVistaContacto({ borrarMensaje });
    const formulario = vista.querySelector('#form-contacto');
    const listaMensajes = vista.querySelector('#listaMensajes');
    const estadoMensajes = vista.querySelector('#listaMensajesEstado');
    const estadoContacto = vista.querySelector('#estadoContacto');

    formulario.addEventListener('submit', async (evento) => {
        evento.preventDefault();
        if (operaciones.enCurso || !validacionContacto.validarTodo()) return;

        const mensaje = { ...ui.leerDatosContacto(formulario), fecha: new Date().toISOString() };
        const guardado = await operaciones.ejecutar(estadoContacto, 'Guardando mensaje…', 'No se pudo guardar el mensaje.', async () => {
            await almacen.crear('mensajes', mensaje);
        });

        if (!guardado) return;
        guardarRecordado(mensaje.nombre, mensaje.email, mensaje.telefono);
        ui.limpiarFormularioContacto(formulario);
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

    formulario.elements.mensaje.addEventListener('input', () => ui.actualizarContadorMensaje(formulario));
    formulario.elements.prefiereLlamada.addEventListener('change', () => {
        ui.actualizarTelefonoObligatorio(formulario);
        if (validacionContacto.tocado('telefono')) validacionContacto.validar('telefono');
    });

    ui.actualizarContadorMensaje(formulario);
    rellenarRecordado();
    pintarMensajes();
    return vista;

    async function pintarMensajes() {
        await operaciones.ejecutar(estadoMensajes, 'Cargando mensajes…', 'No se pudieron cargar los mensajes.', async () => {
            const mensajes = await almacen.obtenerTodos('mensajes');
            ui.renderizarMensajes(listaMensajes, mensajes);
            ui.actualizarBotonesMensajes(Boolean(usuarioSesion), vista);
        });
    }

    async function borrarMensaje(id) {
        if (!usuarioSesion || operaciones.enCurso || !confirm('¿Borrar este mensaje?')) return;

        const borrado = await operaciones.ejecutar(estadoMensajes, 'Borrando mensaje…', 'No se pudo borrar el mensaje.', async () => {
            await almacen.borrar('mensajes', id);
        });

        if (borrado) await pintarMensajes();
    }

    function rellenarRecordado() {
        const datos = leerRecordado();
        if (datos) ui.rellenarContacto(formulario, datos);
    }
}

function inicializarTareas() {
    const vista = ui.crearVistaTareas();
    const resumen = vista.querySelector('#resumenTareas');
    const listaTareas = vista.querySelector('#listaTareas');
    const ayuda = vista.querySelector('#ayudaTareas');
    const buscador = vista.querySelector('#buscarTareas');
    const filtroEmpleado = vista.querySelector('#filtroEmpleado');
    const orden = vista.querySelector('#ordenTareas');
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
            // Si el usuario ha cambiado los filtros o de vista, esta respuesta ya no sirve.
            if (numeroBusqueda !== ultimaBusqueda || !vista.isConnected) return;

            if (!empleados) {
                empleados = datosEmpleados;
                ui.rellenarFiltroEmpleados(filtroEmpleado, empleados);
            }
            ui.renderizarTareas(listaTareas, tareas, empleados);
            resumen.textContent = '';
        } catch (error) {
            if (numeroBusqueda !== ultimaBusqueda || !vista.isConnected) return;
            listaTareas.replaceChildren();
            resumen.textContent = `No se pudieron cargar las tareas. ${error.message}`;
        }
    }

    async function cargarAyuda() {
        ayuda.textContent = 'Cargando ayuda…';

        try {
            const respuesta = await fetch(new URL('../ayuda.txt', import.meta.url), { method: 'GET' });
            if (!respuesta.ok) throw new Error(`Error ${respuesta.status}`);
            if (!vista.isConnected) return;
            ayuda.textContent = await respuesta.text();
        } catch (error) {
            if (!vista.isConnected) return;
            ayuda.textContent = `No se pudo cargar la ayuda. ${error.message}`;
        }
    }

    buscador.addEventListener('input', pintarTareas);
    filtroEmpleado.addEventListener('change', pintarTareas);
    orden.addEventListener('change', pintarTareas);
    pintarTareas();
    cargarAyuda();

    return vista;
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

function actualizarRecordado(nombreCampo, valor) {
    const camposRecordados = ['nombre', 'email', 'telefono'];

    if (!camposRecordados.includes(nombreCampo)) return;

    const datos = leerRecordado() ?? {
        nombre: '',
        email: '',
        telefono: ''
    };

    datos[nombreCampo] = valor.trim();

    guardarRecordado(datos.nombre, datos.email, datos.telefono);
}
