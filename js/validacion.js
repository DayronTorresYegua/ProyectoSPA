const texto = (valor) => String(valor ?? '').trim();
const obligatorio = (valor, mensaje) => texto(valor) === '' ? mensaje : null;

function fechaISO(fecha) {
    const anio = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');
    return `${anio}-${mes}-${dia}`;
}

function haceAnios(anios) {
    const hoy = new Date();
    return fechaISO(new Date(hoy.getFullYear() - anios, hoy.getMonth(), hoy.getDate()));
}

/** Comprueba que la fecha existe de verdad, no solo que tenga el formato ISO. */
function fechaReal(fecha) {
    const partes = /^(\d{4})-(\d{2})-(\d{2})$/.exec(fecha);
    if (!partes) return false;

    const anio = Number(partes[1]);
    const mes = Number(partes[2]);
    const dia = Number(partes[3]);
    const construida = new Date(anio, mes - 1, dia);

    return construida.getFullYear() === anio
        && construida.getMonth() === mes - 1
        && construida.getDate() === dia;
}

export function validarNombre(valor) {
    return obligatorio(valor, 'Introduce tu nombre.');
}

export function validarEmail(valor) {
    const email = texto(valor);

    return obligatorio(email, 'Introduce tu correo electrónico.')
        || (/^[a-zA-Z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-zA-Z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?\.)+[a-zA-Z]{2,}$/.test(email)
            ? null
            : 'Introduce un correo electrónico válido.');
}

export function validarContrasenia(valor, minimo = 8) {
    const pass = String(valor ?? '');

    return obligatorio(pass, 'Introduce una contraseña.')
        || (pass.length < minimo ? `La contraseña debe tener al menos ${minimo} caracteres.` : null)
        || (!/[A-Z]/.test(pass) ? 'La contraseña debe incluir al menos una mayúscula.' : null)
        || (!/\d/.test(pass) ? 'La contraseña debe incluir al menos un número.' : null);
}

export function validarRepetirContrasenia(valor, contrasenia) {
    const repeticion = texto(valor);

    return obligatorio(repeticion, 'Repite la contraseña.')
        || (repeticion === texto(contrasenia) ? null : 'Las contraseñas no coinciden.');
}

export function validarFechaNacimiento(valor, fechaMaxima = haceAnios(16)) {
    const fecha = texto(valor);

    if (!fecha) {
        return 'Introduce tu fecha de nacimiento.';
    }

    if (!fechaReal(fecha)) {
        return 'Introduce una fecha de nacimiento válida.';
    }

    const nacimiento = new Date(`${fecha}T00:00:00`);

    if (nacimiento > new Date()) {
        return 'La fecha de nacimiento no puede ser futura.';
    }

    return nacimiento > new Date(`${fechaMaxima}T00:00:00`)
        ? 'Debes tener al menos 16 años.'
        : null;
}

export function validarCondiciones(aceptadas) {
    return aceptadas ? null : 'Debes aceptar las condiciones.';
}

export function validarTelefono(valor, obligatorioLlamar = false) {
    const telefono = texto(valor);

    if (!telefono) {
        return obligatorioLlamar ? 'Introduce un teléfono para que podamos llamarte.' : null;
    }

    const normalizado = telefono.replace(/[\s.-]/g, '');

    return /^[67]\d{8}$/.test(normalizado)
        ? null
        : 'Introduce un teléfono válido de 9 dígitos.';
}

export function validarMotivo(valor) {
    return obligatorio(valor, 'Selecciona un motivo.');
}

export function validarMensaje(valor, minimo = 20, maximo = 500) {
    const mensaje = String(valor ?? '');

    return obligatorio(mensaje, 'Escribe tu mensaje.')
        || (mensaje.trim().length < minimo ? `El mensaje debe tener al menos ${minimo} caracteres.` : null)
        || (mensaje.length > maximo ? `El mensaje no puede superar los ${maximo} caracteres.` : null);
}

export function validarNombreHotel(valor) {
    return obligatorio(valor, 'Introduce el nombre del hotel.');
}

export function validarTituloTarea(valor) {
    return obligatorio(valor, 'Introduce el título de la tarea.');
}

export function validarDescripcionTarea(valor) {
    const descripcion = texto(valor);

    return obligatorio(descripcion, 'Escribe una descripción.')
        || (descripcion.length < 10 ? 'La descripción debe tener al menos 10 caracteres.' : null)
        || (descripcion.length > 300 ? 'La descripción no puede superar los 300 caracteres.' : null);
}

export function validarFechaTarea(valor) {
    const fecha = texto(valor);

    if (!fecha) return 'Introduce la fecha de la tarea.';
    return fechaReal(fecha) ? null : 'Introduce una fecha válida.';
}

export function validarEmpleado(valor) {
    return obligatorio(valor, 'Selecciona un empleado.');
}
