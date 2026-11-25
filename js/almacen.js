export function obtenerTodos(coleccion) {
    try {
        return JSON.parse(localStorage.getItem(coleccion)) || [];
    } catch (error) {
        console.error(`No se pudo leer la colección "${coleccion}":`, error);
        return [];
    }
}

export function obtenerPorId(coleccion, id) {
    return obtenerTodos(coleccion).find((dato) => dato.id === Number(id)) || null;
}

export function crear(coleccion, dato) {
    const datos = obtenerTodos(coleccion);
    const nuevoId = datos.length > 0
        ? Math.max(...datos.map((elemento) => elemento.id)) + 1
        : 1;

    const nuevoDato = { ...dato, id: nuevoId };

    localStorage.setItem(coleccion, JSON.stringify([...datos, nuevoDato]));

    return nuevoDato;
}

export function actualizar(coleccion, id, dato) {
    const datos = obtenerTodos(coleccion);
    const indice = datos.findIndex((elemento) => elemento.id === Number(id));

    if (indice === -1) {
        return null;
    }

    datos[indice] = { ...datos[indice], ...dato, id: Number(id) };

    localStorage.setItem(coleccion, JSON.stringify(datos));

    return datos[indice];
}

export function borrar(coleccion, id) {
    const datos = obtenerTodos(coleccion);
    const filtrados = datos.filter((dato) => dato.id !== Number(id));

    if (filtrados.length === datos.length) {
        return false;
    }

    localStorage.setItem(coleccion, JSON.stringify(filtrados));
    return true;
}
