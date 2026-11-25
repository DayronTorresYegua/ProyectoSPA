function fechaISO(fecha) {
    const anio = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');

    return `${anio}-${mes}-${dia}`;
}

function fechaHaceAnios(anios) {
    const hoy = new Date();

    return fechaISO(new Date(hoy.getFullYear() - anios, hoy.getMonth(), hoy.getDate()));
}

export function validarNombre(valor) {
    return String(valor ?? '').trim() === ''
        ? 'Introduce tu nombre.'
        : null;
}

export function validarEmail(valor) {
    const email = String(valor ?? '').trim();

    if (email === '') {
        return 'Introduce tu correo electrónico.';
    }

    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
        ? null
        : 'Introduce un correo electrónico válido.';
}

export function validarContrasenia(valor, minimo = 8) {
    const contrasenia = String(valor ?? '');

    if (contrasenia === '') {
        return 'Introduce una contraseña.';
    }

    if (contrasenia.length < minimo) {
        return `La contraseña debe tener al menos ${minimo} caracteres.`;
    }

    if (!/[A-Z]/.test(contrasenia)) {
        return 'La contraseña debe incluir al menos una mayúscula.';
    }

    if (!/\d/.test(contrasenia)) {
        return 'La contraseña debe incluir al menos un número.';
    }

    return null;
}

export function validarRepetirContrasenia(valor, contrasenia) {
    const repeticion = String(valor ?? '');

    if (repeticion === '') {
        return 'Repite la contraseña.';
    }

    return repeticion === String(contrasenia ?? '')
        ? null
        : 'Las contraseñas no coinciden.';
}

export function validarFechaNacimiento(valor, fechaMaxima = fechaHaceAnios(16)) {
    const fecha = String(valor ?? '');

    if (fecha === '') {
        return 'Introduce tu fecha de nacimiento.';
    }

    if (fecha > fechaISO(new Date())) {
        return 'La fecha de nacimiento no puede ser futura.';
    }

    if (fecha > fechaMaxima) {
        return 'Debes tener al menos 16 años.';
    }

    return null;
}

export function validarCondiciones(aceptadas) {
    return aceptadas
        ? null
        : 'Debes aceptar las condiciones.';
}

export function validarTelefono(valor, obligatorio = false) {
    const telefono = String(valor ?? '').trim();

    if (telefono === '') {
        return obligatorio ? 'Introduce un teléfono para que podamos llamarte.' : null;
    }

    const normalizado = telefono.replace(/[\s.-]/g, '');

    return /^(\+34)?[6789]\d{8}$/.test(normalizado)
        ? null
        : 'Introduce un teléfono válido de 9 dígitos.';
}

export function validarMotivo(valor) {
    return String(valor ?? '').trim() === ''
        ? 'Selecciona un motivo.'
        : null;
}

export function validarMensaje(valor, minimo = 20, maximo = 500) {
    const mensaje = String(valor ?? '');

    if (mensaje.trim() === '') {
        return 'Escribe tu mensaje.';
    }

    if (mensaje.trim().length < minimo) {
        return `El mensaje debe tener al menos ${minimo} caracteres.`;
    }

    if (mensaje.length > maximo) {
        return `El mensaje no puede superar los ${maximo} caracteres.`;
    }

    return null;
}
