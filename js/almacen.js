const URL_API = 'http://localhost:3000';

async function pedir(coleccion, method, id, dato) {
    const ruta = id === undefined ? coleccion : `${coleccion}/${id}`;
    const opciones = { method };

    if (dato !== undefined) {
        opciones.headers = { 'Content-Type': 'application/json' };
        opciones.body = JSON.stringify(dato);
    }

    const respuesta = await fetch(`${URL_API}/${ruta}`, opciones);
    if (!respuesta.ok) {
        throw new Error(`Error ${respuesta.status} en ${method} /${ruta}`);
    }

    if (respuesta.status !== 204) return respuesta.json();
}

export async function obtenerTodos(coleccion) {
    return pedir(coleccion, 'GET');
}

export async function obtenerPorId(coleccion, id) {
    return pedir(coleccion, 'GET', id);
}

export async function crear(coleccion, dato) {
    const { id, ...datos } = dato;
    return pedir(coleccion, 'POST', undefined, datos);
}

export async function actualizar(coleccion, id, dato) {
    return pedir(coleccion, 'PATCH', id, dato);
}

export async function borrar(coleccion, id) {
    await pedir(coleccion, 'DELETE', id);
    return true;
}
