# Decisiones técnicas · ProyectoSPA

Este documento recoge las decisiones del Hito 4 y la forma de trabajar con el agente. Está escrito a partir de la conversación y del código del repositorio. No se han inventado aportaciones personales: el apartado final queda pendiente de que el desarrollador lo complete.

## Fase 1 · Convertir la web en una SPA

**Qué se solicitó**

Cambiar la aplicación para que funcionara como una SPA, con un router basado en el hash, una cabecera común, un contenedor principal y una página de inicio y otra de error.

**Qué propuso el agente**

- Crear la clase `Router` en `js/router.js`.
- Dejar en `index.html` la cabecera y `<main id="app">`.
- Registrar las rutas `/inicio` y una vista de página no encontrada.
- Reconstruir la vista cada vez que cambia el hash.

**Decisión adoptada**

Se aceptó el router hash y la reconstrucción de vistas. Es la opción más sencilla para un proyecto con Live Server, sin servidor de aplicaciones ni dependencias de enrutado.

**Justificación**

No hace falta configurar el servidor para que devuelva `index.html` en todas las rutas. El hash funciona al recargar y al abrir una dirección directamente. Reconstruir la vista evita acumular eventos de pantallas anteriores.

## Fase 2 · Migrar las pantallas a la SPA

**Qué se solicitó**

Pasar Inicio, Acceso, Registro, Contacto y Tareas a vistas creadas desde JavaScript, eliminar las páginas HTML sueltas y mantener los formularios y estilos existentes.

**Qué propuso el agente**

- Crear cada vista en `js/ui.js`.
- Gestionar los eventos y las peticiones en `js/main.js`.
- Registrar todas las rutas en `main.js`.
- Reutilizar las validaciones y los estilos de los hitos anteriores.

**Decisión adoptada**

Se mantuvo la separación `ui.js` / `main.js` y se eliminaron las páginas independientes. Las vistas se construyen con funciones y no con plantillas nuevas.

**Justificación**

Así se conserva el código que ya funcionaba y se evita duplicar formularios. La separación deja claro qué parte pinta el DOM y qué parte decide y guarda los datos.

## Fase 3 · Sesión, roles y permisos

**Qué se solicitó**

Diferenciar empleado y jefe, guardar la sesión, mostrar una cabecera distinta, proteger las rutas y adaptar el inicio al rol y al hotel.

**Qué propuso el agente**

- Guardar en `sessionStorage` un objeto con `id`, `nombre`, `email`, `rol` y `hotelId`.
- Validar la forma de la sesión al leerla y descartar sesiones incorrectas.
- Crear guardas en el router: `permitirInicio`, `permitirTareas`, `permitirJefeConHotel` y `permitirJefeSinHotel`.
- Actualizar la cabecera y el inicio según el rol.

**Decisión adoptada**

Se aceptó `sessionStorage` y las guardas en el cliente. La sesión se guarda al iniciar sesión y se borra al cerrar sesión.

**Justificación**

Es una sesión simulada y no se guardan contraseñas. `sessionStorage` es suficiente para el ejercicio y se borra al cerrar la pestaña. Las guardas evitan que un usuario normal llegue a una pantalla que no le corresponde, aunque JSON Server no sea una seguridad real.

## Fase 4 · Gestión de tareas

**Qué se solicitó**

Listar las tareas de un empleado y las de los empleados de un hotel, buscar, filtrar, ordenar, consultar el detalle y marcar una tarea como completada, comprobando permisos y errores.

**Qué propuso el agente**

- Crear `obtenerEmpleadosPermitidos()` para separar la consulta del empleado y la del jefe.
- Usar `URLSearchParams` para enviar búsqueda, filtro, orden y estado a la API.
- Añadir el detalle en `#/tareas/:id`.
- Comprobar el permiso antes de completar y enviar `PATCH /tareas/:id`.
- Usar `crearGestorOperaciones()` para evitar peticiones duplicadas.
- Ignorar respuestas antiguas con `isConnected` y un contador de búsqueda.

**Decisión adoptada**

Se aceptó el listado con búsqueda, filtro y orden, el detalle y el `PATCH` para completar. El resumen cuenta las tareas pendientes sobre el total sin aplicar la búsqueda.

**Justificación**

La API puede filtrar y ordenar sin traer todas las tareas al navegador. El contador evita que una respuesta lenta cambie una lista que ya no corresponde a los filtros actuales. El gestor de operaciones evita que un doble clic cree dos peticiones.

## Fase 5 · Hoteles, empleados y tareas

**Qué se solicitó**

Permitir que un jefe sin hotel cree uno y quede vinculado, añadir la pantalla de acciones, crear y editar tareas, consultar y asignar empleados, actualizar la sesión, mantener la coherencia entre cuentas y fichas e impedir operaciones sobre recursos de otro hotel.

**Qué propuso el agente**

- Crear el hotel con `POST /hoteles` y después vincular al jefe con `PATCH /usuarios/:id`.
- Si falla la vinculación, borrar el hotel recién creado para no dejar datos huérfanos.
- Añadir `#/acciones`, `#/empleados`, `#/tareas/nueva` y `#/tareas/:id/editar`.
- Asignar un empleado solo si sigue sin hotel, actualizar su ficha y su cuenta, y revertir la ficha si falla la cuenta.
- Compartir el formulario de nueva tarea y edición, limitar el desplegable a los empleados del hotel y no cambiar `completada` al editar.
- Comprobar los permisos otra vez antes de escribir, no solo al entrar en la pantalla.

**Decisión adoptada**

Se aprobó el plan de la fase 5. Se mantuvo el modelo de datos existente y no se añadió un `jefeId` dentro de `hoteles`.

**Justificación**

La relación jefe-hotel ya está en `usuarios.hotelId`. Añadir otro campo crearía dos fuentes de verdad que podrían contradecirse. Las comprobaciones antes de escribir protegen aunque alguien cambie el formulario o llegue a la ruta por otra vía.

## Fase 6 · Revisión técnica y documentación

**Qué se solicitó**

Auditar el proyecto, corregir errores, revisar el backlog y documentar el Hito 4. Se pidió configurar ESLint, pero el desarrollador indicó que no se añadiera porque ya usa Error Lens.

**Qué propuso el agente**

- Revisar rutas, sesiones, roles, eventos, peticiones asíncronas, validaciones, CRUD, errores y estados vacíos.
- Corregir el router para que un hash mal formado no rompa la aplicación.
- Quitar el enlace vacío del icono de la luna.
- Rechazar fechas imposibles.
- Desvincular las fichas de empleado antes de borrar un usuario.
- Eliminar variables sin usar y actualizar la documentación.

**Decisión adoptada**

Se aplicaron las correcciones de código y la documentación. No se instaló ESLint ni se añadió `npm run lint`; se usa Error Lens en el editor.

**Justificación**

Error Lens ya muestra los errores de JavaScript en el editor y no hacía falta añadir dependencias al proyecto. Las correcciones se comprobaron con `node --check` y con pruebas en el navegador.

## Decisiones comunes a todo el Hito 4

- **JavaScript vanilla con módulos ES.** No se añadieron frameworks ni librerías de interfaz porque el proyecto es pequeño y el objetivo es entender el código.
- **Separación de responsabilidades.** `main.js` coordina, `ui.js` pinta, `almacen.js` habla con la API, `validacion.js` valida y `router.js` resuelve rutas.
- **Un modelo de datos sin duplicar relaciones.** `usuarios.hotelId` indica el hotel de la cuenta; `empleados.hotelId` el de la ficha; `empleados.usuarioId` une ficha y cuenta; `tareas.empleadoId` asigna la tarea.
- **La sesión es una simulación.** Se guarda en el cliente y las guardas también. JSON Server no comprueba permisos. En una aplicación real el servidor tendría que validar la sesión y los permisos en cada petición.
- **Las peticiones se centralizan en `almacen.js`.** Así no se repite la URL de la API ni la comprobación de errores de `fetch`.
- **Los formularios conservan los datos si falla la API.** El usuario puede corregir y volver a intentar sin escribirlo todo otra vez.
- **Las rutas se reconstruyen al navegar.** Es más sencillo que actualizar partes de la pantalla y evita listeners duplicados.
- **Registro y Contacto siguen siendo públicos.** Es una funcionalidad de hitos anteriores y no se ha cambiado en esta fase. Se documenta como limitación de la simulación.

## Modificaciones personales del desarrollador

**Pendiente de completar.**

En la conversación no consta qué archivos, estilos, datos o textos modificó el desarrollador por su cuenta, ni los motivos. Para completar este apartado hay que indicar:

- Fecha.
- Archivo o pantalla modificada.
- Cambio realizado.
- Motivo.
- Si se comprobó en el navegador.

No se añaden aportaciones inventadas.
