/**
 * Enrutador de la aplicación basado en el hash de la URL (#/ruta).
 * Escucha los cambios de hash, busca la ruta registrada que coincide y
 * muestra en el contenedor el nodo que devuelve su función de vista.
 */
export class Router {
    /**
     * @param {HTMLElement} contenedor Elemento donde se muestran las vistas.
     * @param {string} rutaInicial Ruta que se usa cuando la URL no tiene hash.
     */
    constructor(contenedor, rutaInicial = '/inicio') {
        this.contenedor = contenedor;
        this.rutaInicial = rutaInicial;
        this.rutas = [];
        this.vistaNoEncontrada = null;
        this.alCambiarHash = () => this.resolver();
    }

    /**
     * Asocia un patrón de ruta con la función que crea su vista.
     * El patrón puede incluir parámetros con dos puntos, por ejemplo '/tareas/:id'.
     * La función de acceso es opcional: devuelve null si se permite la ruta o la
     * ruta a la que hay que redirigir si no se permite.
     */
    registrar(patron, vista, acceso = null) {
        this.rutas.push({ segmentos: this.dividir(patron), vista, acceso });
        return this;
    }

    /** Registra la vista que se muestra cuando ninguna ruta coincide. */
    registrarNoEncontrada(vista) {
        this.vistaNoEncontrada = vista;
        return this;
    }

    /** Empieza a escuchar los cambios de hash y resuelve la ruta actual. */
    iniciar() {
        window.addEventListener('hashchange', this.alCambiarHash);
        this.resolver();
    }

    /** Cambia la ruta desde el código y resuelve su vista. */
    navegar(ruta) {
        const hash = `#${this.normalizar(ruta)}`;

        if (window.location.hash === hash) {
            this.resolver();
            return;
        }

        window.location.hash = hash;
    }

    /** Lee el hash actual, busca su ruta y muestra la vista correspondiente. */
    resolver() {
        const segmentos = this.dividir(this.leerRuta());

        for (const ruta of this.rutas) {
            const parametros = this.comparar(ruta.segmentos, segmentos);
            if (!parametros) continue;

            const redireccion = ruta.acceso ? ruta.acceso(parametros) : null;
            if (redireccion) {
                // Si la redirección apunta a la misma ruta, no se muestra la vista
                // protegida para evitar un bucle de redirecciones.
                if (!this.redirigir(redireccion)) this.mostrar(this.vistaNoEncontrada, {});
                return;
            }

            this.mostrar(ruta.vista, parametros);
            return;
        }

        this.mostrar(this.vistaNoEncontrada, {});
    }

    /**
     * Lleva al usuario a otra ruta sin dejar la ruta rechazada en el historial.
     * Devuelve false si ya está en esa ruta, para no repetir la redirección.
     */
    redirigir(ruta) {
        const hash = `#${this.normalizar(ruta)}`;
        if (window.location.hash === hash) return false;

        window.history.replaceState(null, '', hash);
        this.resolver();
        return true;
    }

    /**
     * Devuelve la ruta del hash. Si no hay hash, usa la ruta inicial y la
     * escribe en la barra de direcciones para que se mantenga al recargar.
     */
    leerRuta() {
        const hash = window.location.hash.slice(1);
        if (hash) return this.normalizar(hash);

        const ruta = this.normalizar(this.rutaInicial);
        window.history.replaceState(null, '', `#${ruta}`);
        return ruta;
    }

    /** Limpia el contenedor y muestra el nodo que devuelve la vista. */
    mostrar(vista, parametros) {
        this.contenedor.replaceChildren();
        if (vista) this.contenedor.append(vista(parametros));
    }

    /** Convierte '/tareas/3/' en '/tareas/3'. */
    normalizar(ruta) {
        const limpia = String(ruta).trim().replace(/^#/, '').replace(/^\/+|\/+$/g, '');
        return limpia ? `/${limpia}` : '/';
    }

    /** Separa una ruta en sus segmentos: '/tareas/3' -> ['tareas', '3']. */
    dividir(ruta) {
        return this.normalizar(ruta).split('/').filter(Boolean);
    }

    /**
     * Decodifica un segmento de la ruta sin romper la navegación si el hash
     * contiene una secuencia de escape mal formada.
     */
    decodificarSegmento(valor) {
        try {
            return decodeURIComponent(valor);
        } catch {
            return valor;
        }
    }

    /**
     * Compara un patrón con los segmentos de la ruta.
     * Devuelve los parámetros encontrados o null si no coincide.
     */
    comparar(patron, segmentos) {
        if (patron.length !== segmentos.length) return null;

        const parametros = {};
        for (let i = 0; i < patron.length; i++) {
            if (patron[i].startsWith(':')) {
                parametros[patron[i].slice(1)] = this.decodificarSegmento(segmentos[i]);
            } else if (patron[i] !== segmentos[i]) {
                return null;
            }
        }
        return parametros;
    }
}
