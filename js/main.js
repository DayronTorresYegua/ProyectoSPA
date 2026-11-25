import { tareas, empleados } from './datos.js';

const COLECCION_USUARIOS = 'usuarios';

document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('listaTareas')) {
        mostrarTareas();
    }

    const contenedorRegistro = document.getElementById('pagina-registro');
    if (contenedorRegistro) {
        inicializarRegistro(contenedorRegistro);
    }
});

function mostrarTareas() {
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

        tarjeta.addEventListener('click', () => mostrarInformacionTarea(tarea));

        boton.addEventListener('click', (e) => {
            e.stopPropagation();
        });

        tarjeta.appendChild(titulo);
        tarjeta.appendChild(descripcion);
        tarjeta.appendChild(boton);

        listaTareas.appendChild(tarjeta);
    });
}

function mostrarInformacionTarea(tarea) {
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

function inicializarRegistro(contenedor) {
    const formulario = crearFormularioRegistro();

    contenedor.appendChild(formulario);

    formulario.addEventListener('submit', manejarEnvioRegistro);
}

function crearFormularioRegistro() {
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

    acciones.appendChild(boton);
    formulario.append(divCondiciones, acciones);

    return formulario;
}

function manejarEnvioRegistro(evento) {
    evento.preventDefault();

    const formulario = evento.currentTarget;
    const nombre = formulario.elements.nombre.value.trim();
    const email = formulario.elements.email.value.trim();
    const fechaNacimiento = formulario.elements.fechaNacimiento.value;

    // La contraseña no se guarda.
    guardarUsuario({ nombre, email, fechaNacimiento });

    formulario.reset();
}

function obtenerUsuarios() {
    try {
        return JSON.parse(localStorage.getItem(COLECCION_USUARIOS)) || [];
    } catch (error) {
        console.error(`No se pudo leer la colección "${COLECCION_USUARIOS}":`, error);
        return [];
    }
}

function guardarUsuario(usuario) {
    const usuarios = obtenerUsuarios();
    const nuevoId = usuarios.length > 0
        ? Math.max(...usuarios.map((u) => u.id)) + 1
        : 1;

    const nuevoUsuario = { ...usuario, id: nuevoId };

    localStorage.setItem(
        COLECCION_USUARIOS,
        JSON.stringify([...usuarios, nuevoUsuario])
    );

    return nuevoUsuario;
}
