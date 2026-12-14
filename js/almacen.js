const URL_API = 'http://localhost:3000';

async function pedir(ruta, method, dato) {
    const opciones = { method };

    if (dato !== undefined) {
        opciones.headers = { 'Content-Type': 'application/json' };
        opciones.body = JSON.stringify(dato);
    }

    const respuesta = await fetch(`${URL_API}/${ruta}`, opciones);
    if (!respuesta.ok) {
        const error = new Error(`Error ${respuesta.status} en ${method} /${ruta}`);
        error.status = respuesta.status;
        throw error;
    }

    if (respuesta.status !== 204) return respuesta.json();
}

export async function obtenerTodos(coleccion, parametros) {
    const consulta = new URLSearchParams(parametros).toString();
    const ruta = consulta ? `${coleccion}?${consulta}` : coleccion;
    return pedir(ruta, 'GET');
}

export async function obtenerPorId(coleccion, id) {
    return pedir(`${coleccion}/${id}`, 'GET');
}

export async function crear(coleccion, dato) {
    const datos = { ...dato };
    delete datos.id;
    return pedir(coleccion, 'POST', datos);
}

export async function actualizar(coleccion, id, dato) {
    return pedir(`${coleccion}/${id}`, 'PATCH', dato);
}

export async function borrar(coleccion, id) {
    await pedir(`${coleccion}/${id}`, 'DELETE');
    return true;
}
