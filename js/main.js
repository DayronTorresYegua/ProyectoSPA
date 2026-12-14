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
    } catch {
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

    if (usuario?.rol === 'jefe') {
        if (puedeUsarTareas(usuario)) {
            enlaces.push({ texto: 'Tareas', href: '#/tareas' });
            enlaces.push({ texto: 'Acciones', href: '#/acciones' });
        } else {
            enlaces.push({ texto: 'Crear hotel', href: '#/hotel/nuevo' });
        }
    } else if (puedeUsarTareas(usuario)) {
        enlaces.push({ texto: 'Tareas', href: '#/tareas' });
    }

    enlaces.push({ texto: 'Contacto', href: '#/contacto' });

    return enlaces;
}

function puedeUsarTareas(usuario) {
    return Boolean(usuario && Number.isInteger(usuario.hotelId));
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
    registrarVista(enrutador, '/acciones', inicializarAcciones, permitirJefeConHotel);
    registrarVista(enrutador, '/hotel/nuevo', inicializarCrearHotel, permitirJefeSinHotel);
    registrarVista(enrutador, '/empleados', inicializarEmpleados, permitirJefeConHotel);
    registrarVista(enrutador, '/tareas', inicializarTareas, permitirTareas);
    registrarVista(enrutador, '/tareas/nueva', inicializarFormularioTarea, permitirJefeConHotel);
    registrarVista(enrutador, '/tareas/:id/editar', inicializarFormularioTarea, permitirJefeConHotel);
    registrarVista(enrutador, '/tareas/:id', inicializarDetalleTarea, permitirTareas);

    enrutador.registrarNoEncontrada(() => ui.crearVistaNoEncontrada());

    enrutador.iniciar();
}

function registrarVista(enrutador, patron, inicializarVista, acceso = null) {
    enrutador.registrar(patron, (parametros) => {
        const vista = inicializarVista(parametros);
        actualizarSesion(vista);
        return vista;
    }, acceso);
}

/** Las rutas protegidas redirigen al acceso cuando no hay sesión. */
function permitirInicio() {
    return usuarioSesion ? null : '/acceso';
}

/** Tareas está disponible para empleados y jefes con hotel asignado. */
function permitirTareas() {
    if (!usuarioSesion) return '/acceso';
    return puedeUsarTareas(usuarioSesion) ? null : '/inicio';
}

/** Las acciones de gestión solo están disponibles para un jefe con hotel. */
function permitirJefeConHotel() {
    if (!usuarioSesion) return '/acceso';
    if (usuarioSesion.rol !== 'jefe') return '/inicio';
    return Number.isInteger(usuarioSesion.hotelId) ? null : '/hotel/nuevo';
}

/** Crear hotel solo está disponible para un jefe que todavía no tiene hotel. */
function permitirJefeSinHotel() {
    if (!usuarioSesion) return '/acceso';
    if (usuarioSesion.rol !== 'jefe') return '/inicio';
    return Number.isInteger(usuarioSesion.hotelId) ? '/acciones' : null;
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
            // Primero se desvinculan las fichas para no dejar referencias a una cuenta borrada.
            const empleados = await almacen.obtenerTodos('empleados', { usuarioId: id });
            await Promise.all(empleados.map((empleado) =>
                almacen.actualizar('empleados', empleado.id, { usuarioId: null })
            ));
            await almacen.borrar('usuarios', id);
        });

        if (!borrado) return;
        if (usuarioSesion?.id === id) {
            cerrarSesion();
            return;
        }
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

/** Un empleado solo puede ver su ficha; un jefe, las de su hotel. */
function obtenerEmpleadosPermitidos() {
    return usuarioSesion.rol === 'jefe'
        ? almacen.obtenerTodos('empleados', { hotelId: usuarioSesion.hotelId })
        : almacen.obtenerTodos('empleados', { usuarioId: usuarioSesion.id });
}

function obtenerEmpleadosHotel() {
    return almacen.obtenerTodos('empleados', { hotelId: usuarioSesion.hotelId });
}

/** Si cambia el hotel del usuario conectado, actualiza también su sesión. */
function sincronizarSesion(usuarioId, hotelId) {
    if (usuarioSesion?.id !== usuarioId) return;

    guardarSesion({ ...usuarioSesion, hotelId });
    actualizarSesion();
}

function inicializarAcciones() {
    const vista = ui.crearVistaAcciones();
    const nombreHotel = vista.querySelector('#nombreHotelAcciones');
    const estado = vista.querySelector('#estadoAcciones');
    const lista = vista.querySelector('#listaTareasAcciones');

    cargar();
    return vista;

    async function cargar() {
        estado.textContent = 'Cargando tareas…';

        try {
            const [hotel, empleados] = await Promise.all([
                almacen.obtenerPorId('hoteles', usuarioSesion.hotelId),
                obtenerEmpleadosHotel()
            ]);
            if (!vista.isConnected) return;
            nombreHotel.textContent = hotel.nombre;

            if (empleados.length === 0) {
                lista.replaceChildren();
                estado.textContent = 'Tu hotel todavía no tiene empleados asignados.';
                return;
            }

            const parametros = new URLSearchParams();
            empleados.forEach((empleado) => parametros.append('empleadoId', empleado.id));
            parametros.set('_sort', 'fecha');
            parametros.set('_order', 'desc');

            const tareas = await almacen.obtenerTodos('tareas', parametros);
            if (!vista.isConnected) return;

            if (tareas.length === 0) {
                lista.replaceChildren();
                estado.textContent = 'Todavía no hay tareas en el hotel.';
                return;
            }

            estado.textContent = '';
            ui.renderizarTareas(lista, tareas, empleados, {
                mostrarEmpleado: true,
                mostrarEstado: true,
                conEnlaceEditar: true
            });
        } catch (error) {
            if (!vista.isConnected) return;
            nombreHotel.textContent = 'Hotel no disponible.';
            lista.replaceChildren();
            estado.textContent = `No se pudieron cargar las acciones. ${error.message}`;
        }
    }
}

function inicializarCrearHotel() {
    const operaciones = crearGestorOperaciones();
    const vista = ui.crearVistaCrearHotel();
    const formulario = vista.querySelector('#form-hotel');
    const estado = vista.querySelector('#estadoHotel');
    const validacion = conectarValidacion(formulario, {
        nombre: validar.validarNombreHotel
    });

    formulario.addEventListener('submit', async (evento) => {
        evento.preventDefault();
        if (operaciones.enCurso || !validacion.validarTodo()) return;
        if (usuarioSesion.rol !== 'jefe' || Number.isInteger(usuarioSesion.hotelId)) return;

        const { nombre } = ui.leerDatosHotel(formulario);
        let hotelCreado = null;

        const guardado = await operaciones.ejecutar(
            estado,
            'Creando hotel…',
            'No se pudo crear el hotel.',
            async () => {
                hotelCreado = await almacen.crear('hoteles', { nombre });

                try {
                    await almacen.actualizar('usuarios', usuarioSesion.id, { hotelId: hotelCreado.id });
                } catch (error) {
                    // Si no se puede vincular el jefe, se deshace el hotel creado.
                    await almacen.borrar('hoteles', hotelCreado.id).catch(() => {});
                    throw error;
                }
            }
        );

        if (!guardado || !vista.isConnected) return;

        guardarSesion({ ...usuarioSesion, hotelId: hotelCreado.id });
        actualizarSesion();
        enrutador.navegar('/acciones');
    });

    return vista;
}

function inicializarEmpleados() {
    const operaciones = crearGestorOperaciones();
    const vista = ui.crearVistaEmpleados();
    const nombreHotel = vista.querySelector('#nombreHotelEmpleados');
    const estadoHotel = vista.querySelector('#estadoEmpleadosHotel');
    const listaHotel = vista.querySelector('#listaEmpleadosHotel');
    const estadoDisponibles = vista.querySelector('#estadoEmpleadosDisponibles');
    const listaDisponibles = vista.querySelector('#listaEmpleadosDisponibles');
    let empleados = [];
    let ultimaCarga = 0;

    listaDisponibles.addEventListener('click', (evento) => {
        const boton = evento.target.closest('[data-accion="asignarEmpleado"]');
        if (boton) asignarEmpleado(Number(boton.dataset.id));
    });

    cargar();
    return vista;

    async function cargar() {
        const numeroCarga = ++ultimaCarga;
        estadoHotel.textContent = 'Cargando empleados…';
        estadoDisponibles.textContent = '';

        try {
            const [hotel, todos] = await Promise.all([
                almacen.obtenerPorId('hoteles', usuarioSesion.hotelId),
                almacen.obtenerTodos('empleados')
            ]);
            if (numeroCarga !== ultimaCarga || !vista.isConnected) return;

            nombreHotel.textContent = hotel.nombre;
            empleados = todos;
            estadoHotel.textContent = '';
            estadoDisponibles.textContent = '';

            ui.renderizarEmpleadosHotel(
                listaHotel,
                empleados.filter((empleado) => empleado.hotelId === usuarioSesion.hotelId)
            );
            ui.renderizarEmpleadosDisponibles(
                listaDisponibles,
                empleados.filter((empleado) => empleado.hotelId === null || empleado.hotelId === undefined)
            );
        } catch (error) {
            if (numeroCarga !== ultimaCarga || !vista.isConnected) return;
            nombreHotel.textContent = 'Hotel no disponible.';
            listaHotel.replaceChildren();
            listaDisponibles.replaceChildren();
            estadoHotel.textContent = `No se pudieron cargar los empleados. ${error.message}`;
        }
    }

    async function asignarEmpleado(id) {
        if (operaciones.enCurso) return;

        const asignado = await operaciones.ejecutar(
            estadoDisponibles,
            'Asignando empleado…',
            'No se pudo asignar el empleado.',
            async () => {
                const empleado = await almacen.obtenerPorId('empleados', id);

                if (empleado.hotelId !== null && empleado.hotelId !== undefined) {
                    throw new Error('Ese empleado ya pertenece a otro hotel.');
                }

                if (Number.isInteger(empleado.usuarioId)) {
                    const usuario = await almacen.obtenerPorId('usuarios', empleado.usuarioId);
                    if (usuario.rol !== 'empleado') {
                        throw new Error('La cuenta vinculada no es de empleado.');
                    }
                }

                await almacen.actualizar('empleados', id, { hotelId: usuarioSesion.hotelId });

                try {
                    if (Number.isInteger(empleado.usuarioId)) {
                        await almacen.actualizar('usuarios', empleado.usuarioId, {
                            hotelId: usuarioSesion.hotelId
                        });
                    }
                } catch (error) {
                    // Si falla la cuenta, se revierte la asignación del empleado.
                    await almacen.actualizar('empleados', id, { hotelId: null }).catch(() => {});
                    throw error;
                }

                sincronizarSesion(empleado.usuarioId, usuarioSesion.hotelId);
            }
        );

        if (!asignado || !vista.isConnected) return;

        await cargar();
        if (vista.isConnected) estadoDisponibles.textContent = 'Empleado asignado al hotel.';
    }
}

function inicializarFormularioTarea(parametros) {
    const esEdicion = Boolean(parametros.id);
    const id = Number(parametros.id);
    const operaciones = crearGestorOperaciones();
    const vista = ui.crearVistaFormularioTarea();
    const estado = vista.querySelector('#estadoFormularioTarea');
    const contenido = vista.querySelector('#formularioTarea');
    let empleados = [];

    if (esEdicion && (!Number.isInteger(id) || id <= 0)) {
        ui.renderizarFormularioTareaNoDisponible(contenido, 'La dirección no corresponde a una tarea válida.');
        return vista;
    }

    cargar();
    return vista;

    async function cargar() {
        estado.textContent = esEdicion ? 'Cargando tarea…' : 'Cargando empleados…';

        try {
            const [empleadosHotel, tarea] = await Promise.all([
                obtenerEmpleadosHotel(),
                esEdicion ? almacen.obtenerPorId('tareas', id) : Promise.resolve(null)
            ]);
            if (!vista.isConnected) return;

            empleados = empleadosHotel;

            if (esEdicion && !empleados.some((empleado) => empleado.id === tarea.empleadoId)) {
                estado.textContent = '';
                ui.renderizarFormularioTareaNoDisponible(
                    contenido,
                    'No tienes permiso para editar esta tarea.'
                );
                return;
            }

            estado.textContent = '';
            ui.renderizarFormularioTarea(contenido, {
                titulo: esEdicion ? 'Editar tarea' : 'Nueva tarea',
                tarea,
                empleados,
                edicion: esEdicion
            });
            prepararFormulario();
        } catch (error) {
            if (!vista.isConnected) return;
            estado.textContent = '';
            ui.renderizarFormularioTareaNoDisponible(
                contenido,
                error.status === 404
                    ? 'La tarea no existe o ha sido borrada.'
                    : `No se pudo cargar el formulario. ${error.message}`
            );
        }
    }

    function prepararFormulario() {
        const formulario = contenido.querySelector('#form-tarea');
        const estadoFormulario = contenido.querySelector('#estadoTarea');
        const validacion = conectarValidacion(formulario, {
            titulo: validar.validarTituloTarea,
            descripcion: validar.validarDescripcionTarea,
            empleadoId: validar.validarEmpleado,
            fecha: validar.validarFechaTarea
        });

        formulario.addEventListener('submit', async (evento) => {
            evento.preventDefault();
            if (operaciones.enCurso || !validacion.validarTodo()) return;

            const datos = ui.leerDatosTarea(formulario);

            if (!empleados.some((empleado) => empleado.id === datos.empleadoId)) {
                estadoFormulario.textContent = 'Selecciona un empleado del hotel.';
                return;
            }

            const guardada = await operaciones.ejecutar(
                estadoFormulario,
                'Guardando tarea…',
                'No se pudo guardar la tarea.',
                async () => {
                    const empleado = await almacen.obtenerPorId('empleados', datos.empleadoId);
                    if (empleado.hotelId !== usuarioSesion.hotelId) {
                        throw new Error('El empleado no pertenece a tu hotel.');
                    }

                    if (esEdicion) {
                        const tareaActual = await almacen.obtenerPorId('tareas', id);
                        if (!empleados.some((item) => item.id === tareaActual.empleadoId)) {
                            throw new Error('La tarea ya no pertenece a tu hotel.');
                        }
                        await almacen.actualizar('tareas', id, datos);
                    } else {
                        await almacen.crear('tareas', { ...datos, completada: false });
                    }
                }
            );

            if (!guardada || !vista.isConnected) return;
            enrutador.navegar('/acciones');
        });
    }
}

function inicializarTareas() {
    const esJefe = usuarioSesion.rol === 'jefe';
    const operaciones = crearGestorOperaciones();
    const vista = ui.crearVistaTareas({
        titulo: esJefe ? 'Tareas del hotel' : 'Mis tareas',
        conFiltroEmpleado: esJefe
    });
    const resumen = vista.querySelector('#resumenTareas');
    const estado = vista.querySelector('#estadoTareas');
    const listaTareas = vista.querySelector('#listaTareas');
    const ayuda = vista.querySelector('#ayudaTareas');
    const buscador = vista.querySelector('#buscarTareas');
    const filtroEmpleado = vista.querySelector('#filtroEmpleado');
    const orden = vista.querySelector('#ordenTareas');
    let empleados = [];
    let ultimaBusqueda = 0;

    async function cargarEmpleados() {
        resumen.textContent = 'Cargando tareas…';

        try {
            empleados = await obtenerEmpleadosPermitidos();
            if (!vista.isConnected) return;

            if (esJefe) ui.rellenarFiltroEmpleados(filtroEmpleado, empleados);

            if (empleados.length === 0) {
                resumen.textContent = '';
                estado.textContent = esJefe
                    ? 'Tu hotel no tiene empleados asignados.'
                    : 'Tu cuenta no tiene una ficha de empleado asignada.';
                return;
            }

            await pintarTareas();
        } catch (error) {
            if (!vista.isConnected) return;
            resumen.textContent = `No se pudieron cargar las tareas. ${error.message}`;
        }
    }

    function idsEmpleadosFiltrados() {
        const seleccionado = esJefe && filtroEmpleado.value ? Number(filtroEmpleado.value) : null;
        const permitidos = empleados.map((empleado) => empleado.id);

        return seleccionado && permitidos.includes(seleccionado) ? [seleccionado] : permitidos;
    }

    function crearParametros(ids, { pendientes = true, conTexto = true } = {}) {
        const parametros = new URLSearchParams();
        const texto = buscador.value.trim();

        if (pendientes) parametros.set('completada', 'false');
        if (conTexto && texto) parametros.set('q', texto);
        ids.forEach((id) => parametros.append('empleadoId', id));
        parametros.set('_sort', 'fecha');
        parametros.set('_order', orden.value);
        return parametros;
    }

    async function pintarTareas() {
        if (empleados.length === 0) return;

        const numeroBusqueda = ++ultimaBusqueda;
        const ids = idsEmpleadosFiltrados();
        // El resumen cuenta todas las tareas del empleado o del hotel, sin la búsqueda.
        const parametrosResumen = crearParametros(ids, { pendientes: false, conTexto: false });

        resumen.textContent = 'Cargando tareas…';

        try {
            const [tareas, tareasResumen] = await Promise.all([
                almacen.obtenerTodos('tareas', crearParametros(ids)),
                almacen.obtenerTodos('tareas', parametrosResumen)
            ]);
            // Si el usuario ha cambiado los filtros o de vista, esta respuesta ya no sirve.
            if (numeroBusqueda !== ultimaBusqueda || !vista.isConnected) return;

            const pendientes = tareasResumen.filter((tarea) => !tarea.completada).length;
            ui.renderizarTareas(listaTareas, tareas, empleados, {
                conBotonCompletar: true,
                mostrarEmpleado: esJefe
            });
            ui.actualizarResumenTareas(resumen, pendientes, tareasResumen.length);
        } catch (error) {
            if (numeroBusqueda !== ultimaBusqueda || !vista.isConnected) return;
            listaTareas.replaceChildren();
            resumen.textContent = `No se pudieron cargar las tareas. ${error.message}`;
        }
    }

    async function completarTarea(id) {
        if (operaciones.enCurso) return;

        const completada = await operaciones.ejecutar(
            estado,
            'Completando tarea…',
            'No se pudo completar la tarea.',
            async () => {
                const tarea = await almacen.obtenerPorId('tareas', id);
                if (!empleados.some((empleado) => empleado.id === tarea.empleadoId)) {
                    throw new Error('No tienes permiso para modificar esta tarea.');
                }
                if (!tarea.completada) {
                    await almacen.actualizar('tareas', id, { completada: true });
                }
            }
        );

        if (!completada || !vista.isConnected) return;

        await pintarTareas();
        if (vista.isConnected) estado.textContent = 'Tarea completada.';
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

    listaTareas.addEventListener('click', (evento) => {
        const boton = evento.target.closest('[data-accion="completarTarea"]');
        if (boton) completarTarea(Number(boton.dataset.id));
    });
    buscador.addEventListener('input', pintarTareas);
    if (filtroEmpleado) filtroEmpleado.addEventListener('change', pintarTareas);
    orden.addEventListener('change', pintarTareas);
    cargarEmpleados();
    cargarAyuda();

    return vista;
}

function inicializarDetalleTarea(parametros) {
    const vista = ui.crearVistaDetalleTarea();
    const estado = vista.querySelector('#estadoDetalleTarea');
    const contenido = vista.querySelector('#detalleTarea');
    const id = Number(parametros.id);

    if (!Number.isInteger(id) || id <= 0) {
        ui.renderizarDetalleNoDisponible(contenido, 'La dirección no corresponde a una tarea válida.');
        return vista;
    }

    cargarDetalle();
    return vista;

    async function cargarDetalle() {
        estado.textContent = 'Cargando tarea…';

        try {
            const [tarea, empleadosPermitidos] = await Promise.all([
                almacen.obtenerPorId('tareas', id),
                obtenerEmpleadosPermitidos()
            ]);
            if (!vista.isConnected) return;

            const empleado = empleadosPermitidos.find((item) => item.id === tarea.empleadoId);
            if (!empleado) {
                estado.textContent = '';
                ui.renderizarDetalleNoDisponible(contenido, 'No tienes permiso para consultar esta tarea.');
                return;
            }

            estado.textContent = '';
            ui.renderizarDetalleTarea(contenido, tarea, empleado);
        } catch (error) {
            if (!vista.isConnected) return;
            estado.textContent = '';
            ui.renderizarDetalleNoDisponible(
                contenido,
                error.status === 404
                    ? 'La tarea no existe o ha sido borrada.'
                    : `No se pudo cargar la tarea. ${error.message}`
            );
        }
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
