function el(tag, clase, texto) {
    const nodo = document.createElement(tag);
    if (clase) nodo.className = clase;
    if (texto !== undefined) nodo.textContent = texto;
    return nodo;
}

function errorHtml(id) {
    return `<small id="error-${id}" class="formulario__error-campo" data-error-para="${id}" role="alert"></small>`;
}

function campoHtml(id, etiqueta, tipo, extra = '', obligatorio = true) {
    return `<div class="formulario__campo">
        <label for="${id}">${etiqueta}</label>
        <input id="${id}" name="${id}" type="${tipo}" ${obligatorio ? 'required' : ''} aria-describedby="error-${id}" aria-invalid="false" ${extra}>
        ${errorHtml(id)}
    </div>`;
}

function fechaISO(fecha) {
    const anio = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');
    return `${anio}-${mes}-${dia}`;
}

function aFechaISO(valor) {
    return /^\d{4}-\d{2}-\d{2}$/.test(valor)
        ? new Date(`${valor}T00:00:00Z`).toISOString().slice(0, 10)
        : '';
}

export function mostrarErrorCampo(campo, mensaje) {
    const formulario = campo.closest('form');
    formulario.querySelector(`#error-${campo.id}`).textContent = mensaje || '';
    campo.setAttribute('aria-invalid', mensaje ? 'true' : 'false');
    campo.classList.toggle('formulario__campo--error', Boolean(mensaje));
}

export function limpiarErrores(formulario) {
    formulario.querySelectorAll('[data-error-para]').forEach((error) => {
        error.textContent = '';
    });
    formulario.querySelectorAll('[aria-invalid="true"]').forEach((campo) => {
        campo.setAttribute('aria-invalid', 'false');
        campo.classList.remove('formulario__campo--error');
    });
}

function enlace(texto, href) {
    const elemento = el('a', null, texto);
    elemento.href = href;
    return elemento;
}

/** Dibuja en la cabecera los enlaces de navegación que recibe del llamador. */
export function pintarNavegacion(enlaces) {
    const contenedor = document.getElementById('cabeceraNavegacion');
    if (!contenedor) return;

    contenedor.replaceChildren();
    enlaces.forEach(({ texto, href }) => contenedor.append(enlace(texto, href)));
}

function textoBienvenida(usuario) {
    return `Bienvenido, ${usuario?.nombre ?? 'Usuario'}`;
}

export function pintarCabeceraSesion(usuario, alCerrarSesion) {
    const cabecera = document.getElementById('cabeceraSesion');
    const bienvenida = document.getElementById('bienvenida');
    if (bienvenida) bienvenida.textContent = textoBienvenida(usuario);

    cabecera.replaceChildren();
    if (usuario) {
        const cerrar = el('button', 'formulario__boton', 'Cerrar sesión');
        cerrar.type = 'button';
        cerrar.addEventListener('click', alCerrarSesion);
        cabecera.append(el('span', null, usuario.nombre), cerrar);
        return;
    }

    const acceso = el('a', null, 'Iniciar sesión');
    acceso.href = '#/acceso';
    cabecera.append(acceso);
}

export function crearVistaInicio(usuario) {
    const seccion = el('section');
    const bienvenida = el('h1', null, textoBienvenida(usuario));
    bienvenida.id = 'bienvenida';

    if (!usuario) {
        seccion.append(bienvenida);
        return seccion;
    }

    const esJefe = usuario.rol === 'jefe';
    seccion.append(bienvenida, el('h2', null, esJefe ? 'Mi hotel' : 'Mis hoteles'));

    if (!Number.isInteger(usuario.hotelId)) {
        seccion.append(crearAvisoSinHotel(esJefe));
        return seccion;
    }

    const cajaHotel = el('article', 'caja-hotel');
    cajaHotel.append(el('p', 'caja-hotel__etiqueta', 'Hotel asignado'));

    const nombreHotel = el('h3', 'caja-hotel__titulo', 'Cargando hotel…');
    nombreHotel.id = 'nombreHotel';
    cajaHotel.append(nombreHotel);

    if (esJefe) {
        cajaHotel.append(el('p', null, 'Panel de jefe: consulta y completa las tareas del hotel.'));
        const acciones = el('div', 'caja-hotel__acciones');
        const tareas = el('a', 'caja-hotel__boton', 'Ver tareas del hotel');
        tareas.href = '#/tareas';
        const gestion = el('a', 'caja-hotel__boton', 'Acciones del hotel');
        gestion.href = '#/acciones';
        acciones.append(tareas, gestion);
        cajaHotel.append(acciones);
    } else {
        const acceder = el('a', 'caja-hotel__boton', 'Acceder');
        acceder.href = '#/tareas';
        cajaHotel.append(acceder);
    }

    seccion.append(cajaHotel);
    return seccion;
}

function crearAvisoSinHotel(esJefe) {
    const aviso = el('p', null, 'No hay hoteles asignados.');

    if (!esJefe) {
        aviso.classList.add('caja-hotel__aviso');
        return aviso;
    }

    const cajaHotel = el('article', 'caja-hotel');
    const crear = el('a', 'caja-hotel__boton', 'Crear hotel');
    crear.href = '#/hotel/nuevo';
    cajaHotel.append(
        aviso,
        el('p', null, 'Crea tu hotel para empezar a gestionar empleados y tareas.'),
        crear
    );
    return cajaHotel;
}

export function crearVistaNoEncontrada() {
    const seccion = el('section');
    const enlace = el('a', null, 'Volver al inicio');
    enlace.href = '#/inicio';

    seccion.append(
        el('h1', null, 'Página no encontrada'),
        el('p', null, 'La dirección que has escrito no existe.'),
        enlace
    );
    return seccion;
}

export function crearVistaAcceso() {
    const seccion = el('section');
    seccion.id = 'pagina-acceso';
    seccion.append(crearFormularioAcceso(), crearEstado('estadoSesion'));
    return seccion;
}

export function crearVistaRegistro(acciones) {
    const seccion = el('section');
    seccion.id = 'pagina-registro';
    seccion.append(crearFormularioRegistro(), crearSeccionUsuarios(acciones));
    return seccion;
}

export function crearVistaContacto(acciones) {
    const seccion = el('section');
    seccion.id = 'pagina-contacto';
    seccion.append(crearFormularioContacto(), crearSeccionMensajes(acciones));
    return seccion;
}

export function crearVistaTareas({ titulo = 'Mis tareas', conFiltroEmpleado = false } = {}) {
    const seccion = el('section', 'tareas');

    const resumen = el('p');
    resumen.id = 'resumenTareas';
    resumen.setAttribute('role', 'status');

    const estado = crearEstado('estadoTareas');

    const lista = el('div', 'tareas__lista');
    lista.id = 'listaTareas';

    const ayuda = el('p');
    ayuda.id = 'ayudaTareas';
    ayuda.setAttribute('role', 'status');

    const detalles = el('details');
    detalles.append(el('summary', null, 'Ayuda sobre las tareas'), ayuda);

    seccion.append(
        el('h1', null, titulo),
        crearFiltrosTareas(conFiltroEmpleado),
        resumen,
        estado,
        lista,
        detalles
    );
    return seccion;
}

export function crearVistaDetalleTarea() {
    const seccion = el('section');
    seccion.id = 'pagina-detalle-tarea';

    const estado = crearEstado('estadoDetalleTarea');
    const contenido = el('div', 'detalle-tarea');
    contenido.id = 'detalleTarea';

    seccion.append(enlace('Volver a las tareas', '#/tareas'), estado, contenido);
    return seccion;
}

export function renderizarDetalleTarea(contenido, tarea, empleado) {
    contenido.replaceChildren(
        el('h1', 'detalle-tarea__titulo', tarea.titulo),
        el('p', 'detalle-tarea__descripcion', tarea.descripcion),
        el('p', 'detalle-tarea__dato', 'Estado: ' + (tarea.completada ? 'Completada' : 'Pendiente')),
        el('p', 'detalle-tarea__dato', 'Asignada a: ' + (empleado ? empleado.nombre : 'Sin asignar')),
        el('p', 'detalle-tarea__dato', 'Fecha: ' + formatearFecha(tarea.fecha))
    );
}

export function renderizarDetalleNoDisponible(contenido, mensaje) {
    contenido.replaceChildren(
        el('h1', null, 'Tarea no disponible'),
        el('p', null, mensaje)
    );
}

export function crearVistaAcciones() {
    const seccion = el('section');
    seccion.id = 'pagina-acciones';

    const nombreHotel = el('p', 'acciones__hotel', 'Cargando hotel…');
    nombreHotel.id = 'nombreHotelAcciones';

    const enlaces = el('div', 'acciones__enlaces');
    enlaces.append(
        enlace('Crear tarea', '#/tareas/nueva'),
        enlace('Gestionar empleados', '#/empleados'),
        enlace('Ver tareas del hotel', '#/tareas')
    );

    const estado = crearEstado('estadoAcciones');
    const lista = el('div', 'tareas__lista');
    lista.id = 'listaTareasAcciones';

    seccion.append(
        el('h1', null, 'Acciones del jefe'),
        nombreHotel,
        enlaces,
        el('h2', null, 'Tareas del hotel'),
        estado,
        lista,
        enlace('Volver al inicio', '#/inicio')
    );
    return seccion;
}

export function crearVistaCrearHotel() {
    const seccion = el('section');
    seccion.id = 'pagina-crear-hotel';

    const formulario = el('form', 'formulario');
    formulario.id = 'form-hotel';
    formulario.noValidate = true;

    const nombre = el('input');
    nombre.type = 'text';
    nombre.name = 'nombre';
    nombre.required = true;

    const enviar = el('button', 'formulario__boton', 'Crear hotel');
    enviar.type = 'submit';
    const acciones = el('div', 'formulario__acciones');
    acciones.append(enviar);

    formulario.append(
        el('h1', null, 'Crear hotel'),
        crearCampoConError(nombre, 'nombreHotel', 'Nombre del hotel'),
        el('p', 'formulario__aviso', 'Al crear el hotel quedarás vinculado a él como jefe.'),
        acciones,
        crearEstado('estadoHotel'),
        enlace('Volver al inicio', '#/inicio')
    );

    seccion.append(formulario);
    return seccion;
}

export function leerDatosHotel(formulario) {
    return { nombre: formulario.elements.nombre.value.trim() };
}

export function crearVistaEmpleados() {
    const seccion = el('section');
    seccion.id = 'pagina-empleados';

    const nombreHotel = el('p', 'acciones__hotel', 'Cargando hotel…');
    nombreHotel.id = 'nombreHotelEmpleados';

    const estadoHotel = crearEstado('estadoEmpleadosHotel');
    const listaHotel = el('div', 'empleados__lista');
    listaHotel.id = 'listaEmpleadosHotel';

    const estadoDisponibles = crearEstado('estadoEmpleadosDisponibles');
    const listaDisponibles = el('div', 'empleados__lista');
    listaDisponibles.id = 'listaEmpleadosDisponibles';

    seccion.append(
        el('h1', null, 'Empleados del hotel'),
        nombreHotel,
        el('h2', null, 'En el hotel'),
        estadoHotel,
        listaHotel,
        el('h2', null, 'Sin hotel'),
        estadoDisponibles,
        listaDisponibles,
        enlace('Volver a acciones', '#/acciones')
    );
    return seccion;
}

export function renderizarEmpleadosHotel(lista, empleados) {
    lista.replaceChildren();

    if (empleados.length === 0) {
        lista.append(el('p', 'empleados__vacio', 'Todavía no hay empleados asignados a este hotel.'));
        return;
    }

    empleados.forEach((empleado) => lista.append(crearTarjetaEmpleado(empleado, false)));
}

export function renderizarEmpleadosDisponibles(lista, empleados) {
    lista.replaceChildren();

    if (empleados.length === 0) {
        lista.append(el('p', 'empleados__vacio', 'No hay empleados sin hotel para asignar.'));
        return;
    }

    empleados.forEach((empleado) => lista.append(crearTarjetaEmpleado(empleado, true)));
}

function crearTarjetaEmpleado(empleado, conBoton) {
    const tarjeta = el('article', 'empleado');
    tarjeta.append(
        el('h3', 'empleado__nombre', empleado.nombre),
        el('p', 'empleado__dato', empleado.email),
        el('p', 'empleado__cuenta', Number.isInteger(empleado.usuarioId)
            ? 'Cuenta de usuario vinculada'
            : 'Sin cuenta de usuario')
    );

    if (conBoton) {
        tarjeta.append(boton('Asignar al hotel', 'empleado__boton', 'asignarEmpleado', empleado.id, empleado.nombre));
    }

    return tarjeta;
}

export function crearVistaFormularioTarea() {
    const seccion = el('section');
    seccion.id = 'pagina-formulario-tarea';

    const estado = crearEstado('estadoFormularioTarea');
    const contenido = el('div');
    contenido.id = 'formularioTarea';

    seccion.append(estado, contenido);
    return seccion;
}

export function renderizarFormularioTarea(contenido, { titulo, tarea, empleados, edicion }) {
    const formulario = el('form', 'formulario');
    formulario.id = 'form-tarea';
    formulario.noValidate = true;

    const campoTitulo = el('input');
    campoTitulo.type = 'text';
    campoTitulo.name = 'titulo';
    campoTitulo.required = true;

    const campoDescripcion = el('textarea');
    campoDescripcion.name = 'descripcion';
    campoDescripcion.rows = 4;
    campoDescripcion.required = true;

    const campoEmpleado = el('select');
    campoEmpleado.name = 'empleadoId';
    campoEmpleado.required = true;
    campoEmpleado.append(crearOpcion('', 'Selecciona un empleado'));
    empleados.forEach((empleado) => campoEmpleado.append(crearOpcion(empleado.id, empleado.nombre)));

    const campoFecha = el('input');
    campoFecha.type = 'date';
    campoFecha.name = 'fecha';
    campoFecha.required = true;

    const enviar = el('button', 'formulario__boton', edicion ? 'Guardar cambios' : 'Crear tarea');
    enviar.type = 'submit';

    const acciones = el('div', 'formulario__acciones');
    acciones.append(enviar);

    const aviso = empleados.length === 0
        ? el('p', 'formulario__aviso', 'No hay empleados asignados al hotel. Asigna uno antes de crear tareas.')
        : null;
    if (aviso) enviar.disabled = true;

    formulario.append(
        el('h1', null, titulo),
        crearCampoConError(campoTitulo, 'tituloTarea', 'Título'),
        crearCampoConError(campoDescripcion, 'descripcionTarea', 'Descripción'),
        crearCampoConError(campoEmpleado, 'empleadoTarea', 'Empleado'),
        crearCampoConError(campoFecha, 'fechaTarea', 'Fecha'),
        ...(aviso ? [aviso] : []),
        acciones,
        crearEstado('estadoTarea'),
        enlace('Volver a acciones', '#/acciones')
    );

    if (tarea) {
        campoTitulo.value = tarea.titulo;
        campoDescripcion.value = tarea.descripcion;
        campoEmpleado.value = String(tarea.empleadoId);
        campoFecha.value = tarea.fecha;
    }

    contenido.replaceChildren(formulario);
}

export function renderizarFormularioTareaNoDisponible(contenido, mensaje) {
    contenido.replaceChildren(
        el('h1', null, 'Tarea no disponible'),
        el('p', null, mensaje),
        enlace('Volver a acciones', '#/acciones')
    );
}

export function leerDatosTarea(formulario) {
    const campos = formulario.elements;

    return {
        titulo: campos.titulo.value.trim(),
        descripcion: campos.descripcion.value.trim(),
        empleadoId: campos.empleadoId.value ? Number(campos.empleadoId.value) : null,
        fecha: campos.fecha.value
    };
}

function crearCampoAcceso(nombre, etiqueta, tipo, autocomplete) {
    const id = `acceso-${nombre}`;
    const control = el('input');
    control.name = nombre;
    control.type = tipo;
    control.autocomplete = autocomplete;
    control.required = true;

    return crearCampoConError(control, id, etiqueta);
}

export function crearFormularioAcceso() {
    const formulario = el('form', 'formulario');
    formulario.id = 'form-acceso';
    formulario.noValidate = true;

    const enviar = el('button', 'formulario__boton', 'Entrar');
    enviar.type = 'submit';
    const acciones = el('div', 'formulario__acciones');
    acciones.append(enviar);

    const registro = el('a', null, 'Crear cuenta');
    registro.href = '#/registro';
    formulario.append(
        el('h1', null, 'Iniciar sesión'),
        crearCampoAcceso('nombre', 'Nombre de usuario', 'text', 'username'),
        crearCampoAcceso('email', 'Correo electrónico', 'email', 'email'),
        acciones,
        crearEstado('estadoAcceso'),
        registro
    );
    return formulario;
}

export function crearEstado(id) {
    const estado = el('p');
    estado.id = id;
    estado.setAttribute('role', 'status');
    return estado;
}

export function crearFormularioRegistro() {
    const formulario = el('form', 'formulario');
    formulario.id = 'form-registro';
    formulario.noValidate = true;

    const hoy = new Date();
    const max = fechaISO(new Date(hoy.getFullYear() - 16, hoy.getMonth(), hoy.getDate()));

    formulario.innerHTML = `
        <h1>Crear cuenta</h1>
        ${campoHtml('nombre', 'Nombre de usuario', 'text', 'autocomplete="name"')}
        ${campoHtml('email', 'Correo electrónico', 'email', 'autocomplete="email"')}
        ${campoHtml('password', 'Contraseña', 'password', 'autocomplete="new-password" minlength="8"')}
        ${campoHtml('repeatPassword', 'Repetir contraseña', 'password', 'autocomplete="new-password" minlength="8"')}
        ${campoHtml('fechaNacimiento', 'Fecha de nacimiento', 'date', `min="1900-01-01" max="${max}" autocomplete="bday"`)}
        <div class="formulario__condiciones">
            <input id="condiciones" name="condiciones" type="checkbox" required aria-describedby="error-condiciones" aria-invalid="false">
            <label for="condiciones">Acepto las condiciones</label>
            ${errorHtml('condiciones')}
        </div>
        <div class="formulario__acciones">
            <button type="submit" class="formulario__boton">Registrar</button>
            <button type="button" id="cancelar-edicion" class="formulario__boton formulario__boton--secundario" hidden>Cancelar edición</button>
        </div>
        <p id="estadoRegistro" role="status"></p>`;

    return formulario;
}

export function crearFormularioContacto() {
    const formulario = el('form', 'formulario');
    formulario.id = 'form-contacto';
    formulario.noValidate = true;

    const motivos = ['Reservar habitación', 'Incidencia con la reserva', 'Proponer una actividad', 'Otro'];
    const opciones = motivos.map((motivo) => `<option value="${motivo}">${motivo}</option>`).join('');

    formulario.innerHTML = `
        <h1>Contacto</h1>
        ${campoHtml('nombre', 'Nombre', 'text', 'autocomplete="name"')}
        ${campoHtml('email', 'Correo electrónico', 'email', 'autocomplete="email"')}
        ${campoHtml('telefono', 'Teléfono (opcional)', 'tel', 'autocomplete="tel"', false)}
        <div class="formulario__condiciones">
            <input id="prefiereLlamada" name="prefiereLlamada" type="checkbox">
            <label for="prefiereLlamada">Prefiero que me llaméis</label>
        </div>
        <div class="formulario__campo">
            <label for="motivo">Motivo</label>
            <select id="motivo" name="motivo" required aria-describedby="error-motivo" aria-invalid="false">
                <option value="">Selecciona un motivo</option>
                ${opciones}
            </select>
            ${errorHtml('motivo')}
        </div>
        <div class="formulario__campo">
            <label for="mensaje">Mensaje</label>
            <textarea id="mensaje" name="mensaje" rows="5" required minlength="20" maxlength="500"
                aria-describedby="contador-mensaje error-mensaje" aria-invalid="false"></textarea>
            <p id="contador-mensaje" class="formulario__contador"></p>
            ${errorHtml('mensaje')}
        </div>
        <div class="formulario__acciones">
            <button type="submit" class="formulario__boton">Enviar</button>
        </div>
        <p id="estadoContacto" role="status"></p>`;

    return formulario;
}

function crearSeccion(titulo, idLista, clase, acciones) {
    const seccion = el('section', clase);
    const lista = el('div', `${clase}__lista`);
    lista.id = idLista;
    const estado = el('p');
    estado.id = `${idLista}Estado`;
    estado.setAttribute('role', 'status');
    seccion.append(el('h2', null, titulo), estado, lista);

    lista.addEventListener('click', (evento) => {
        const boton = evento.target.closest('button[data-accion]');
        if (boton && acciones[boton.dataset.accion]) {
            acciones[boton.dataset.accion](Number(boton.dataset.id), boton.dataset.nombre);
        }
    });

    return seccion;
}

export const crearSeccionUsuarios = (acciones) => crearSeccion('Usuarios', 'listaUsuarios', 'usuarios', acciones);
export const crearSeccionMensajes = (acciones) => crearSeccion('Mensajes enviados', 'listaMensajes', 'mensajes', acciones);

function boton(texto, clase, accion, id, nombre) {
    const elemento = el('button', clase, texto);
    elemento.type = 'button';
    elemento.dataset.accion = accion;
    elemento.dataset.id = id;
    if (nombre) elemento.dataset.nombre = nombre;
    return elemento;
}

export function renderizarUsuarios(lista, usuarios) {
    lista.replaceChildren();

    if (!usuarios.length) {
        lista.append(el('p', 'usuarios__vacio', 'Todavía no hay usuarios registrados.'));
        return;
    }

    usuarios.forEach((usuario) => {
        const botones = el('div', 'usuario__acciones');
        botones.append(
            boton('Editar', 'usuario__boton', 'editarUsuario', usuario.id),
            boton('Borrar', 'usuario__boton usuario__boton--peligro', 'borrarUsuario', usuario.id, usuario.nombre)
        );

        const tarjeta = el('article', 'usuario');
        tarjeta.append(
            el('h3', 'usuario__nombre', usuario.nombre),
            el('p', 'usuario__dato', usuario.email),
            el('p', 'usuario__dato', 'Nacimiento: ' + formatearFecha(usuario.fechaNacimiento)),
            botones
        );
        lista.append(tarjeta);
    });
}

export function renderizarMensajes(lista, mensajes) {
    lista.replaceChildren();

    if (!mensajes.length) {
        lista.append(el('p', 'mensajes__vacio', 'Todavía no hay mensajes enviados.'));
        return;
    }

    mensajes.forEach((mensaje) => {
        const cabecera = el('div', 'mensaje__cabecera');
        cabecera.append(
            el('h3', 'mensaje__nombre', mensaje.nombre),
            el('span', 'mensaje__fecha', formatearFechaHora(mensaje.fecha))
        );

        const tarjeta = el('article', 'mensaje');
        tarjeta.append(
            cabecera,
            el('p', 'mensaje__motivo', mensaje.motivo),
            el('p', 'mensaje__texto', mensaje.mensaje),
            boton('Borrar', 'mensaje__boton mensaje__boton--peligro', 'borrarMensaje', mensaje.id)
        );
        lista.append(tarjeta);
    });
}

export function actualizarBotonesMensajes(habilitados, raiz = document) {
    raiz.querySelectorAll('#listaMensajes .mensaje__boton--peligro').forEach((boton) => {
        boton.disabled = !habilitados;
        boton.title = habilitados ? '' : 'Inicia sesión para borrar mensajes';
    });
}

export function leerDatosFormulario(formulario) {
    const campos = formulario.elements;
    return {
        nombre: campos.nombre.value.trim(),
        email: campos.email.value.trim(),
        fechaNacimiento: aFechaISO(campos.fechaNacimiento.value),
        condiciones: campos.condiciones.checked
    };
}

export function rellenarFormulario(formulario, usuario) {
    const campos = formulario.elements;
    campos.nombre.value = usuario.nombre;
    campos.email.value = usuario.email;
    campos.fechaNacimiento.value = usuario.fechaNacimiento;
    campos.condiciones.checked = true;
    campos.password.value = '';
    campos.repeatPassword.value = '';
}

export function limpiarFormulario(formulario) {
    formulario.reset();
}

export function ponerModoEdicion(formulario, activo) {
    formulario.querySelector('button[type="submit"]').textContent = activo
        ? 'Guardar cambios'
        : 'Registrar';
    formulario.querySelector('#cancelar-edicion').hidden = !activo;
}

export function mostrarCamposContrasenia(formulario, visibles) {
    ['password', 'repeatPassword'].forEach((id) => {
        const campo = formulario.elements[id];
        campo.required = visibles;
        campo.closest('.formulario__campo').hidden = !visibles;
    });
}

export function enfocarFormulario(formulario) {
    formulario.scrollIntoView({ behavior: 'smooth', block: 'start' });
    formulario.elements.nombre.focus();
}

export function leerDatosContacto(formulario) {
    const campos = formulario.elements;
    return {
        nombre: campos.nombre.value.trim(),
        email: campos.email.value.trim(),
        telefono: campos.telefono.value.trim(),
        motivo: campos.motivo.value,
        mensaje: campos.mensaje.value.trim(),
        prefiereLlamada: campos.prefiereLlamada.checked
    };
}

export function rellenarContacto(formulario, { nombre, email, telefono }) {
    const campos = formulario.elements;
    campos.nombre.value = nombre || '';
    campos.email.value = email || '';
    campos.telefono.value = telefono || '';
}

export function limpiarFormularioContacto(formulario) {
    formulario.reset();
    actualizarContadorMensaje(formulario);
    actualizarTelefonoObligatorio(formulario);
}

export function actualizarContadorMensaje(formulario) {
    const area = formulario.elements.mensaje;
    if (area) formulario.querySelector('#contador-mensaje').textContent = `${area.value.length}/${area.maxLength}`;
}

export function actualizarTelefonoObligatorio(formulario) {
    const campos = formulario.elements;
    campos.telefono.required = campos.prefiereLlamada.checked;
}

function formatearFecha(valor) {
    if (!valor) return 'Sin fecha';
    const [anio, mes, dia] = valor.split('-');
    return `${dia}/${mes}/${anio}`;
}

function formatearFechaHora(valor) {
    return valor
        ? new Date(valor).toLocaleString('es-ES', { dateStyle: 'short', timeStyle: 'short' })
        : '';
}

function crearCampo(control, id, texto) {
    const campo = el('div', 'formulario__campo');
    const etiqueta = el('label', null, texto);
    etiqueta.htmlFor = id;
    control.id = id;
    campo.append(etiqueta, control);
    return campo;
}

function crearCampoConError(control, id, etiqueta) {
    const campo = crearCampo(control, id, etiqueta);
    const error = el('small', 'formulario__error-campo');
    error.id = `error-${id}`;
    error.dataset.errorPara = id;
    error.setAttribute('role', 'alert');
    control.setAttribute('aria-describedby', `error-${id}`);
    control.setAttribute('aria-invalid', 'false');
    campo.append(error);
    return campo;
}

function crearOpcion(valor, texto) {
    const opcion = el('option', null, texto);
    opcion.value = valor;
    return opcion;
}

export function crearFiltrosTareas(conFiltroEmpleado = false) {
    const buscador = el('input');
    buscador.type = 'search';

    const orden = el('select');
    orden.append(
        crearOpcion('asc', 'De más antigua a más reciente'),
        crearOpcion('desc', 'De más reciente a más antigua')
    );

    const filtros = el('div', 'tareas__filtros');
    filtros.append(crearCampo(buscador, 'buscarTareas', 'Buscar tareas'));

    if (conFiltroEmpleado) {
        const empleado = el('select');
        empleado.append(crearOpcion('', 'Todos los empleados'));
        filtros.append(crearCampo(empleado, 'filtroEmpleado', 'Empleado'));
    }

    filtros.append(crearCampo(orden, 'ordenTareas', 'Orden por fecha'));
    return filtros;
}

export function actualizarResumenTareas(resumen, pendientes, total) {
    const textoPendientes = pendientes === 1 ? '1 tarea pendiente' : `${pendientes} tareas pendientes`;
    resumen.textContent = `${textoPendientes} de ${total}.`;
}

export function rellenarFiltroEmpleados(filtro, empleados) {
    empleados.forEach((empleado) => {
        filtro.append(crearOpcion(empleado.id, empleado.nombre));
    });
}

export function renderizarTareas(lista, tareas, empleados, opciones = {}) {
    const {
        conBotonCompletar = false,
        mostrarEmpleado = false,
        mostrarEstado = false,
        conEnlaceEditar = false
    } = opciones;
    lista.replaceChildren();

    if (tareas.length === 0) {
        lista.append(el('p', '', 'No hay tareas para mostrar.'));
        return;
    }

    tareas.forEach((tarea) => {
        const empleado = empleados.find((empleado) => empleado.id === tarea.empleadoId);
        lista.append(crearTarea(tarea, empleado, {
            conBotonCompletar,
            mostrarEmpleado,
            mostrarEstado,
            conEnlaceEditar
        }));
    });
}

function crearTarea(tarea, empleado, opciones) {
    const titulo = el('h2', 'tarea__titulo');
    titulo.append(enlace(tarea.titulo, `#/tareas/${tarea.id}`));

    const tarjeta = el('article', 'tarea');
    tarjeta.dataset.id = tarea.id;
    tarjeta.append(titulo, el('p', 'tarea__descripcion', tarea.descripcion));

    if (opciones.mostrarEmpleado) {
        tarjeta.append(
            el('p', 'tarea__empleado', 'Asignada a: ' + (empleado ? empleado.nombre : 'Sin asignar'))
        );
    }

    if (opciones.mostrarEstado) {
        tarjeta.append(
            el('p', 'tarea__estado', tarea.completada ? 'Completada' : 'Pendiente')
        );
    }

    if (opciones.conBotonCompletar && !tarea.completada) {
        const botonTarea = el('button', 'tarea__boton', 'Marcar como completada');
        botonTarea.type = 'button';
        botonTarea.dataset.accion = 'completarTarea';
        botonTarea.dataset.id = tarea.id;
        tarjeta.append(botonTarea);
    }

    if (opciones.conEnlaceEditar) {
        const editar = enlace('Editar', `#/tareas/${tarea.id}/editar`);
        editar.classList.add('tarea__editar');
        tarjeta.append(editar);
    }

    return tarjeta;
}

