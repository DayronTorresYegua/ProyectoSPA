const colecciones = new Map();

export function obtenerTodos(coleccion) {
    return colecciones.get(coleccion) || [];
}

export function obtenerPorId(coleccion, id) {
    return obtenerTodos(coleccion).find((dato) => dato.id === Number(id)) || null;
}

export function crear(coleccion, dato) {
    const datos = obtenerTodos(coleccion);
    const nuevo = { ...dato, id: Math.max(0, ...datos.map((d) => d.id)) + 1 };
    colecciones.set(coleccion, [...datos, nuevo]);
    return nuevo;
}

export function actualizar(coleccion, id, dato) {
    const datos = obtenerTodos(coleccion);
    const indice = datos.findIndex((d) => d.id === Number(id));
    if (indice === -1) return null;

    datos[indice] = { ...datos[indice], ...dato, id: Number(id) };
    return datos[indice];
}

export function borrar(coleccion, id) {
    const datos = obtenerTodos(coleccion);
    const restantes = datos.filter((d) => d.id !== Number(id));
    if (restantes.length === datos.length) return false;

    colecciones.set(coleccion, restantes);
    return true;
}
