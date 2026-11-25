function crearError(id) {
    const error = document.createElement('small');
    error.id = `error-${id}`;
    error.className = 'formulario__error-campo';
    error.dataset.errorPara = id;
    error.setAttribute('role', 'alert');

    return error;
}

function fechaISO(fecha) {
    const anio = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');

    return `${anio}-${mes}-${dia}`;
}

export function mostrarErrorCampo(campo, mensaje) {
    const error = document.getElementById(`error-${campo.id}`);

    campo.setAttribute('aria-invalid', mensaje ? 'true' : 'false');
    campo.classList.toggle('formulario__campo--error', Boolean(mensaje));

    if (error) {
        error.textContent = mensaje || '';
    }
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

export function crearFormularioRegistro() {
    const formulario = document.createElement('form');
    formulario.id = 'form-registro';
    formulario.className = 'formulario';
    formulario.noValidate = true;

    const titulo = document.createElement('h1');
    titulo.textContent = 'Crear cuenta';

    formulario.appendChild(titulo);

    const hoy = new Date();
    const campos = [
        { id: 'nombre', texto: 'Nombre de usuario', tipo: 'text', autocomplete: 'name' },
        { id: 'email', texto: 'Correo electrónico', tipo: 'email', autocomplete: 'email' },
        { id: 'password', texto: 'Contraseña', tipo: 'password', autocomplete: 'new-password', minLength: 8 },
        {
            id: 'repeatPassword',
            texto: 'Repetir contraseña',
            tipo: 'password',
            autocomplete: 'new-password',
            minLength: 8
        },
        {
            id: 'fechaNacimiento',
            texto: 'Fecha de nacimiento',
            tipo: 'date',
            autocomplete: 'bday',
            min: '1900-01-01',
            max: fechaISO(new Date(hoy.getFullYear() - 16, hoy.getMonth(), hoy.getDate()))
        }
    ];

    campos.forEach(({ id, texto, tipo, autocomplete, minLength, min, max }) => {
        const contenedor = document.createElement('div');
        contenedor.className = 'formulario__campo';

        const label = document.createElement('label');
        label.setAttribute('for', id);
        label.textContent = texto;

        const input = document.createElement('input');
        input.id = id;
        input.name = id;
        input.type = tipo;
        input.required = true;
        input.autocomplete = autocomplete;

        if (minLength) {
            input.minLength = minLength;
        }

        if (min) {
            input.min = min;
        }

        if (max) {
            input.max = max;
        }

        input.setAttribute('aria-describedby', `error-${id}`);
        input.setAttribute('aria-invalid', 'false');

        contenedor.append(label, input, crearError(id));
        formulario.appendChild(contenedor);
    });

    const divCondiciones = document.createElement('div');
    divCondiciones.className = 'formulario__condiciones';

    const checkCondiciones = document.createElement('input');
    checkCondiciones.id = 'condiciones';
    checkCondiciones.name = 'condiciones';
    checkCondiciones.type = 'checkbox';
    checkCondiciones.required = true;
    checkCondiciones.setAttribute('aria-describedby', 'error-condiciones');
    checkCondiciones.setAttribute('aria-invalid', 'false');

    const labelCondiciones = document.createElement('label');
    labelCondiciones.setAttribute('for', 'condiciones');
    labelCondiciones.textContent = 'Acepto las condiciones';

    divCondiciones.append(checkCondiciones, labelCondiciones, crearError('condiciones'));

    const acciones = document.createElement('div');
    acciones.className = 'formulario__acciones';

    const boton = document.createElement('button');
    boton.type = 'submit';
    boton.className = 'formulario__boton';
    boton.textContent = 'Registrar';

    const botonCancelar = document.createElement('button');
    botonCancelar.type = 'button';
    botonCancelar.id = 'cancelar-edicion';
    botonCancelar.className = 'formulario__boton formulario__boton--secundario';
    botonCancelar.textContent = 'Cancelar edición';
    botonCancelar.hidden = true;

    acciones.append(boton, botonCancelar);
    formulario.append(divCondiciones, acciones);

    return formulario;
}

export function crearSeccionUsuarios() {
    const seccion = document.createElement('section');
    seccion.className = 'usuarios';

    const titulo = document.createElement('h2');
    titulo.textContent = 'Usuarios';

    const lista = document.createElement('div');
    lista.id = 'listaUsuarios';
    lista.className = 'usuarios__lista';

    seccion.append(titulo, lista);

    return seccion;
}

export function renderizarUsuarios(usuarios, { alEditar, alBorrar }) {
    const lista = document.getElementById('listaUsuarios');

    if (!lista) {
        return;
    }

    lista.innerHTML = '';

    if (usuarios.length === 0) {
        const vacio = document.createElement('p');
        vacio.className = 'usuarios__vacio';
        vacio.textContent = 'Todavía no hay usuarios registrados.';
        lista.appendChild(vacio);
        return;
    }

    usuarios.forEach((usuario) => {
        const tarjeta = document.createElement('article');
        tarjeta.className = 'usuario';

        const nombre = document.createElement('h3');
        nombre.className = 'usuario__nombre';
        nombre.textContent = usuario.nombre;

        const email = document.createElement('p');
        email.className = 'usuario__dato';
        email.textContent = usuario.email;

        const fecha = document.createElement('p');
        fecha.className = 'usuario__dato';
        fecha.textContent = 'Nacimiento: ' + formatearFecha(usuario.fechaNacimiento);

        const acciones = document.createElement('div');
        acciones.className = 'usuario__acciones';

        const botonEditar = document.createElement('button');
        botonEditar.type = 'button';
        botonEditar.className = 'usuario__boton';
        botonEditar.textContent = 'Editar';
        botonEditar.addEventListener('click', () => alEditar(usuario.id));

        const botonBorrar = document.createElement('button');
        botonBorrar.type = 'button';
        botonBorrar.className = 'usuario__boton usuario__boton--peligro';
        botonBorrar.textContent = 'Borrar';
        botonBorrar.addEventListener('click', () => alBorrar(usuario.id, usuario.nombre));

        acciones.append(botonEditar, botonBorrar);
        tarjeta.append(nombre, email, fecha, acciones);
        lista.appendChild(tarjeta);
    });
}

export function leerDatosFormulario() {
    const formulario = document.getElementById('form-registro');

    return {
        nombre: formulario.elements.nombre.value.trim(),
        email: formulario.elements.email.value.trim(),
        fechaNacimiento: formulario.elements.fechaNacimiento.value
    };
}

export function rellenarFormulario(usuario) {
    const formulario = document.getElementById('form-registro');

    formulario.elements.nombre.value = usuario.nombre;
    formulario.elements.email.value = usuario.email;
    formulario.elements.fechaNacimiento.value = usuario.fechaNacimiento;
    formulario.elements.condiciones.checked = true;

    formulario.elements.password.value = '';
    formulario.elements.repeatPassword.value = '';
}

export function limpiarFormulario() {
    const formulario = document.getElementById('form-registro');

    formulario.reset();
}

export function ponerModoEdicion(activo) {
    const formulario = document.getElementById('form-registro');

    formulario.querySelector('button[type="submit"]').textContent = activo
        ? 'Guardar cambios'
        : 'Registrar';
    formulario.querySelector('#cancelar-edicion').hidden = !activo;
}

export function mostrarCamposContrasenia(visibles) {
    const formulario = document.getElementById('form-registro');

    ['password', 'repeatPassword'].forEach((id) => {
        const campo = formulario.elements[id];

        campo.required = visibles;
        campo.closest('.formulario__campo').hidden = !visibles;
    });
}

export function enfocarFormulario() {
    const formulario = document.getElementById('form-registro');

    formulario.scrollIntoView({ behavior: 'smooth', block: 'start' });
    formulario.elements.nombre.focus();
}

export function renderizarTareas(tareas, empleados) {
    const listaTareas = document.getElementById('listaTareas');

    tareas.forEach((tarea) => {
        const tarjeta = document.createElement('article');
        tarjeta.className = 'tarea';

        const titulo = document.createElement('h2');
        titulo.className = 'tarea__titulo';
        titulo.textContent = tarea.titulo;

        const descripcion = document.createElement('p');
        descripcion.className = 'tarea__descripcion';
        descripcion.textContent = tarea.descripcion;

        const boton = document.createElement('button');
        boton.className = 'tarea__boton';
        boton.type = 'button';
        boton.textContent = 'Marcar como completada';

        tarjeta.addEventListener('click', () => mostrarFichaTarea(tarea, empleados));

        boton.addEventListener('click', (e) => {
            e.stopPropagation();
        });

        tarjeta.appendChild(titulo);
        tarjeta.appendChild(descripcion);
        tarjeta.appendChild(boton);

        listaTareas.appendChild(tarjeta);
    });
}

function mostrarFichaTarea(tarea, empleados) {
    const empleado = empleados.find((e) => e.id === tarea.empleadoId);

    const ficha = document.createElement('div');
    ficha.className = 'ficha';

    const contenido = document.createElement('div');
    contenido.className = 'ficha__contenido';

    const titulo = document.createElement('h2');
    titulo.className = 'ficha__titulo';
    titulo.textContent = tarea.titulo;

    const descripcion = document.createElement('p');
    descripcion.className = 'ficha__descripcion';
    descripcion.textContent = tarea.descripcion;

    const estado = document.createElement('p');
    estado.className = 'ficha__dato';
    estado.textContent = 'Estado: ' + (tarea.completada ? 'Completada' : 'Pendiente');

    const persona = document.createElement('p');
    persona.className = 'ficha__dato';
    persona.textContent = 'Asignada a: ' + (empleado ? empleado.nombre : 'Sin asignar');

    const botonCerrar = document.createElement('button');
    botonCerrar.className = 'ficha__boton';
    botonCerrar.type = 'button';
    botonCerrar.textContent = 'Cerrar';
    botonCerrar.addEventListener('click', () => ficha.remove());

    ficha.addEventListener('click', (e) => {
        if (e.target === ficha) {
            ficha.remove();
        }
    });

    contenido.appendChild(titulo);
    contenido.appendChild(descripcion);
    contenido.appendChild(estado);
    contenido.appendChild(persona);
    contenido.appendChild(botonCerrar);

    ficha.appendChild(contenido);

    document.body.appendChild(ficha);
    ficha.classList.add('ficha--abierta');
}

function formatearFecha(valor) {
    if (!valor) {
        return 'Sin fecha';
    }

    const [anio, mes, dia] = valor.split('-');
    return `${dia}/${mes}/${anio}`;
}

export function crearFormularioContacto() {
    const formulario = document.createElement('form');
    formulario.id = 'form-contacto';
    formulario.className = 'formulario';
    formulario.noValidate = true;

    const titulo = document.createElement('h1');
    titulo.textContent = 'Contacto';

    formulario.appendChild(titulo);
    formulario.append(
        crearCampo('nombre', 'Nombre', 'text', 'name'),
        crearCampo('email', 'Correo electrónico', 'email', 'email'),
        crearCampo('telefono', 'Teléfono (opcional)', 'tel', 'tel', false)
    );

    formulario.appendChild(crearPreferenciaLlamada());
    formulario.appendChild(crearCampoMotivo());
    formulario.appendChild(crearCampoMensaje());

    const acciones = document.createElement('div');
    acciones.className = 'formulario__acciones';

    const boton = document.createElement('button');
    boton.type = 'submit';
    boton.className = 'formulario__boton';
    boton.textContent = 'Enviar';

    acciones.appendChild(boton);
    formulario.appendChild(acciones);

    return formulario;
}

export function crearSeccionMensajes() {
    const seccion = document.createElement('section');
    seccion.className = 'mensajes';

    const titulo = document.createElement('h2');
    titulo.textContent = 'Mensajes enviados';

    const lista = document.createElement('div');
    lista.id = 'listaMensajes';
    lista.className = 'mensajes__lista';

    seccion.append(titulo, lista);

    return seccion;
}

export function renderizarMensajes(mensajes, { alBorrar }) {
    const lista = document.getElementById('listaMensajes');

    if (!lista) {
        return;
    }

    lista.innerHTML = '';

    if (mensajes.length === 0) {
        const vacio = document.createElement('p');
        vacio.className = 'mensajes__vacio';
        vacio.textContent = 'Todavía no hay mensajes enviados.';
        lista.appendChild(vacio);
        return;
    }

    mensajes.forEach((mensaje) => {
        const tarjeta = document.createElement('article');
        tarjeta.className = 'mensaje';

        const cabecera = document.createElement('div');
        cabecera.className = 'mensaje__cabecera';

        const nombre = document.createElement('h3');
        nombre.className = 'mensaje__nombre';
        nombre.textContent = mensaje.nombre;

        const fecha = document.createElement('span');
        fecha.className = 'mensaje__fecha';
        fecha.textContent = formatearFechaHora(mensaje.fecha);

        cabecera.append(nombre, fecha);

        const motivo = document.createElement('p');
        motivo.className = 'mensaje__motivo';
        motivo.textContent = mensaje.motivo;

        const texto = document.createElement('p');
        texto.className = 'mensaje__texto';
        texto.textContent = mensaje.mensaje;

        const acciones = document.createElement('div');
        acciones.className = 'mensaje__acciones';

        const botonBorrar = document.createElement('button');
        botonBorrar.type = 'button';
        botonBorrar.className = 'mensaje__boton mensaje__boton--peligro';
        botonBorrar.textContent = 'Borrar';
        botonBorrar.addEventListener('click', () => alBorrar(mensaje.id));

        acciones.appendChild(botonBorrar);
        tarjeta.append(cabecera, motivo, texto, acciones);
        lista.appendChild(tarjeta);
    });
}

export function leerDatosContacto() {
    const formulario = document.getElementById('form-contacto');

    return {
        nombre: formulario.elements.nombre.value.trim(),
        email: formulario.elements.email.value.trim(),
        telefono: formulario.elements.telefono.value.trim(),
        motivo: formulario.elements.motivo.value,
        mensaje: formulario.elements.mensaje.value.trim()
    };
}

export function rellenarContacto({ nombre, email }) {
    const formulario = document.getElementById('form-contacto');

    formulario.elements.nombre.value = nombre || '';
    formulario.elements.email.value = email || '';
}

export function limpiarFormularioContacto() {
    const formulario = document.getElementById('form-contacto');

    formulario.reset();

    actualizarContadorMensaje();
    actualizarTelefonoObligatorio();
}

export function actualizarContadorMensaje() {
    const formulario = document.getElementById('form-contacto');
    const contador = document.getElementById('contador-mensaje');

    if (!formulario || !contador) {
        return;
    }

    const textarea = formulario.elements.mensaje;

    contador.textContent = `${textarea.value.length}/${textarea.maxLength}`;
}

export function actualizarTelefonoObligatorio() {
    const formulario = document.getElementById('form-contacto');

    if (!formulario) {
        return;
    }

    const prefiereLlamada = formulario.elements.prefiereLlamada.checked;

    formulario.elements.telefono.required = prefiereLlamada;
}

function crearCampo(id, texto, tipo, autocomplete, required = true) {
    const contenedor = document.createElement('div');
    contenedor.className = 'formulario__campo';

    const label = document.createElement('label');
    label.setAttribute('for', id);
    label.textContent = texto;

    const input = document.createElement('input');
    input.id = id;
    input.name = id;
    input.type = tipo;
    input.required = required;
    input.autocomplete = autocomplete;
    input.setAttribute('aria-describedby', `error-${id}`);
    input.setAttribute('aria-invalid', 'false');

    contenedor.append(label, input, crearError(id));

    return contenedor;
}

function crearPreferenciaLlamada() {
    const contenedor = document.createElement('div');
    contenedor.className = 'formulario__condiciones';

    const check = document.createElement('input');
    check.id = 'prefiereLlamada';
    check.name = 'prefiereLlamada';
    check.type = 'checkbox';

    const label = document.createElement('label');
    label.setAttribute('for', 'prefiereLlamada');
    label.textContent = 'Prefiero que me llaméis';

    contenedor.append(check, label);

    return contenedor;
}

function crearCampoMotivo() {
    const contenedor = document.createElement('div');
    contenedor.className = 'formulario__campo';

    const label = document.createElement('label');
    label.setAttribute('for', 'motivo');
    label.textContent = 'Motivo';

    const select = document.createElement('select');
    select.id = 'motivo';
    select.name = 'motivo';
    select.required = true;
    select.setAttribute('aria-describedby', 'error-motivo');
    select.setAttribute('aria-invalid', 'false');

    const opciones = [
        { valor: '', texto: 'Selecciona un motivo' },
        { valor: 'Reservar habitación', texto: 'Reservar habitación' },
        { valor: 'Incidencia con la reserva', texto: 'Incidencia con la reserva' },
        { valor: 'Proponer una actividad', texto: 'Proponer una actividad' },
        { valor: 'Otro', texto: 'Otro' }
    ];

    opciones.forEach(({ valor, texto }) => {
        const opcion = document.createElement('option');
        opcion.value = valor;
        opcion.textContent = texto;
        select.appendChild(opcion);
    });

    contenedor.append(label, select, crearError('motivo'));

    return contenedor;
}

function crearCampoMensaje() {
    const contenedor = document.createElement('div');
    contenedor.className = 'formulario__campo';

    const label = document.createElement('label');
    label.setAttribute('for', 'mensaje');
    label.textContent = 'Mensaje';

    const textarea = document.createElement('textarea');
    textarea.id = 'mensaje';
    textarea.name = 'mensaje';
    textarea.rows = 5;
    textarea.required = true;
    textarea.minLength = 20;
    textarea.maxLength = 500;
    textarea.setAttribute('aria-describedby', 'contador-mensaje error-mensaje');
    textarea.setAttribute('aria-invalid', 'false');

    const contador = document.createElement('p');
    contador.id = 'contador-mensaje';
    contador.className = 'formulario__contador';
    contador.textContent = '0/500';

    contenedor.append(label, textarea, contador, crearError('mensaje'));

    return contenedor;
}

function formatearFechaHora(valor) {
    if (!valor) {
        return '';
    }

    return new Date(valor).toLocaleString('es-ES', {
        dateStyle: 'short',
        timeStyle: 'short'
    });
}
