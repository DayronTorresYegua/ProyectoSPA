export function crearFormularioRegistro() {
    const formulario = document.createElement('form');
    formulario.id = 'form-registro';
    formulario.className = 'formulario';

    const titulo = document.createElement('h1');
    titulo.textContent = 'Crear cuenta';

    formulario.appendChild(titulo);

    const campos = [
        { id: 'nombre', texto: 'Nombre de usuario', tipo: 'text', autocomplete: 'name' },
        { id: 'email', texto: 'Correo electrónico', tipo: 'email', autocomplete: 'email' },
        { id: 'password', texto: 'Contraseña', tipo: 'password', autocomplete: 'new-password' },
        { id: 'repeatPassword', texto: 'Repetir contraseña', tipo: 'password', autocomplete: 'new-password' },
        { id: 'fechaNacimiento', texto: 'Fecha de nacimiento', tipo: 'date', autocomplete: 'bday' }
    ];

    campos.forEach(({ id, texto, tipo, autocomplete }) => {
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

        contenedor.append(label, input);
        formulario.appendChild(contenedor);
    });

    const divCondiciones = document.createElement('div');
    divCondiciones.className = 'formulario__condiciones';

    const checkCondiciones = document.createElement('input');
    checkCondiciones.id = 'condiciones';
    checkCondiciones.name = 'condiciones';
    checkCondiciones.type = 'checkbox';
    checkCondiciones.required = true;

    const labelCondiciones = document.createElement('label');
    labelCondiciones.setAttribute('for', 'condiciones');
    labelCondiciones.textContent = 'Acepto las condiciones';

    divCondiciones.append(checkCondiciones, labelCondiciones);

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
