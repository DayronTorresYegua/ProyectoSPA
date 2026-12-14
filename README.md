# ProyectoSPA

## Cómo arrancar el proyecto

1. Abre una terminal en la carpeta del proyecto y ejecuta `npm install`.
2. Ejecuta `npm run api` y deja esa terminal abierta. La API se abre en `http://localhost:3000` y usa los datos de `db.json`. El script arranca json-server con `--foreignKeySuffix _id`: así se desactiva el borrado en cascada, que falla cuando una clave foránea vale `null`, y la aplicación controla la coherencia de los datos.
3. Abre `index.html` con Live Server desde VS Code. Si prefieres usar Python, abre otra terminal en la carpeta del proyecto, ejecuta `python3 -m http.server 5500` y entra en `http://localhost:5500`.
4. Para probar el acceso, pulsa «Iniciar sesión» y usa el nombre `ana.demo` y el correo `ana.demo@example.com`. También puedes crear una cuenta desde esa pantalla.

### Usuarios ficticios

El acceso pide nombre y correo; no hay contraseña.

| Perfil | Nombre | Correo | Hotel | Para probar |
| --- | --- | --- | --- | --- |
| Empleado con hotel | `ana.demo` | `ana.demo@example.com` | Hotel 1 | Mis tareas y detalle de tarea |
| Empleado con otro hotel | `empleado.demo` | `empleado.demo@example.com` | Hotel 2 | Que un empleado no vea tareas de otro hotel |
| Empleado sin hotel | `empleado.nuevo` | `empleado.nuevo@example.com` | Sin hotel | Aviso de inicio y asignación a un hotel |
| Jefe con hotel | `jefe.demo` | `jefe.demo@example.com` | Hotel 1 | Acciones, empleados y tareas del hotel |
| Jefe sin hotel | `jefe.nuevo` | `jefe.nuevo@example.com` | Sin hotel | Crear un hotel y quedar vinculado |
| Empleado adicional | `yo` | `prueba@prueba.com` | Hotel 1 | Segunda cuenta de empleado |

`empleado.nuevo` está vinculado a la ficha 11 (Carla Méndez). Si un jefe le asigna un hotel, se actualizan tanto la ficha como su cuenta.

# Parte 1 · Planificación

## 1. Backlog

| Prioridad | Funcionalidad | Estado |
| --- | --- | --- |
| Alta | Inicio con hotel asignado y botón «Acceder» | Terminada |
| Alta | Inicio sin hotel («No hay hoteles asignados») | Terminada |
| Alta | Listado de tareas del empleado | Terminada |
| Alta | Carga y guardado de datos con la API | Terminada |
| Media | Búsqueda, filtro y ordenación en Mis tareas | Terminada |
| Media | Marcar tarea como completada | Terminada |
| Media | Registro de cuenta | Terminada |
| Media | Inicio de sesión simulado | Terminada |
| Media | Borrado de mensajes con sesión iniciada | Terminada |
| Media | Acciones del jefe | Terminada |
| Media | Crear hotel | Terminada |
| Baja | Crear y editar tareas desde Acciones | Terminada |
| Baja | Asignar hoteles y empleados | Terminada |
| Baja | Revisión técnica y documentación final | Terminada |

## 2. Mapa de pantallas

### Perfiles

| Perfil | Pantallas que ve |
| --- | --- |
| Todos | Iniciar sesion |
| Todos | Registro |
| Empleado con hotel | Inicio + Mis tareas |
| Empleado sin hotel | Inicio con aviso |
| Jefe con hotel | Inicio + Tareas del hotel + Acciones + Empleados + Crear y editar tareas |
| Jefe sin hotel | Inicio con aviso + Crear hotel |

### Pantallas

Todas las pantallas se muestran dentro de `index.html`. La columna «Ruta» indica el hash que resuelve `js/router.js`.

| Pantalla | Ruta | Acceso | Datos que muestra | Estado |
| --- | --- | --- | --- | --- |
| Registro de cuenta | `#/registro` | Sin sesión | Nombre, correo, contraseña, repetir, fecha y condiciones | Implementada |
| Inicio de sesión | `#/acceso` | Todos | Nombre de usuario, correo y estado de la sesión | Implementada |
| Inicio con hotel | `#/inicio` | Usuario con sesión | Bienvenida, hotel asignado y botones para ver tareas o gestionar el hotel | Implementada |
| Inicio sin hotel | `#/inicio` | Usuario con sesión | Bienvenida, aviso «No hay hoteles asignados» y acceso a crear hotel para un jefe | Implementada |
| Mis tareas | `#/tareas` | Empleado con hotel | Tareas pendientes propias con búsqueda y ordenación | Implementada |
| Tareas del hotel | `#/tareas` | Jefe con hotel | Tareas pendientes de los empleados del hotel, con búsqueda, filtro y ordenación | Implementada |
| Detalle de tarea | `#/tareas/:id` | Empleado o jefe con hotel | Título, descripción, estado, empleado y fecha | Implementada |
| Formulario de contacto | `#/contacto` | Todos | Nombre, correo, teléfono, motivo y mensaje | Implementada |
| Mensajes enviados | `#/contacto` | Todos | Mensajes guardados con borrado disponible al iniciar sesión | Implementada |
| Acciones | `#/acciones` | Jefe con hotel | Nombre del hotel, enlaces de gestión y tareas del hotel | Implementada |
| Crear hotel | `#/hotel/nuevo` | Jefe sin hotel | Nombre del hotel y aviso de vinculación | Implementada |
| Empleados del hotel | `#/empleados` | Jefe con hotel | Empleados del hotel y empleados sin hotel con botón «Asignar» | Implementada |
| Nueva tarea | `#/tareas/nueva` | Jefe con hotel | Título, descripción, empleado del hotel y fecha | Implementada |
| Editar tarea | `#/tareas/:id/editar` | Jefe con hotel | Los mismos campos de la tarea, sin cambiar su estado | Implementada |
| Página no encontrada | Cualquier ruta no registrada | Todos | Aviso de dirección inexistente y enlace al inicio | Implementada |

### Restricciones de acceso

- **Sin sesión:** `#/inicio`, `#/tareas`, `#/tareas/:id`, `#/acciones`, `#/empleados`, `#/hotel/nuevo` y los formularios de tarea redirigen a `#/acceso`.
- **Empleado sin hotel:** puede entrar en `#/inicio` y `#/contacto`. `#/tareas` y las rutas de jefe lo devuelven a `#/inicio`.
- **Empleado con hotel:** puede entrar en `#/inicio`, `#/tareas`, `#/tareas/:id` y `#/contacto`. Las rutas de jefe lo devuelven a `#/inicio`.
- **Jefe sin hotel:** puede entrar en `#/inicio`, `#/hotel/nuevo` y `#/contacto`. `#/tareas` lo devuelve a `#/inicio`; `#/acciones`, `#/empleados` y los formularios de tarea lo devuelven a `#/hotel/nuevo`.
- **Jefe con hotel:** puede entrar en `#/inicio`, `#/tareas`, `#/tareas/:id`, `#/acciones`, `#/empleados`, `#/tareas/nueva`, `#/tareas/:id/editar` y `#/contacto`. `#/hotel/nuevo` lo devuelve a `#/acciones`.
- **Rutas públicas:** `#/acceso`, `#/registro`, `#/contacto` y la página 404. `#/registro` conserva la gestión de usuarios de hitos anteriores y no está protegida por sesión.

# Hito 2

## Mapa de validación

| Formulario | Campo | Regla | Mensaje de error |
| --- | --- | --- | --- |
| Registro | `nombre` | Obligatorio | «Introduce tu nombre.» |
| Registro | `email` | Obligatorio y formato válido (regex) | «Introduce tu correo electrónico.» / «Introduce un correo electrónico válido.» |
| Registro | `password` | Obligatorio, mínimo 8 caracteres, una mayúscula y un número | «Introduce una contraseña.» / «La contraseña debe tener al menos 8 caracteres.» / «La contraseña debe incluir al menos una mayúscula.» / «La contraseña debe incluir al menos un número.» |
| Registro | `repeatPassword` | Obligatorio e igual a la contraseña | «Repite la contraseña.» / «Las contraseñas no coinciden.» |
| Registro | `fechaNacimiento` | Obligatoria, no futura y edad mínima de 16 años | «Introduce tu fecha de nacimiento.» / «Introduce una fecha de nacimiento válida.» / «La fecha de nacimiento no puede ser futura.» / «Debes tener al menos 16 años.» |
| Registro | `condiciones` | Obligatoria | «Debes aceptar las condiciones.» |
| Contacto | `nombre` | Obligatorio | «Introduce tu nombre.» |
| Contacto | `email` | Obligatorio y formato válido (regex) | «Introduce tu correo electrónico.» / «Introduce un correo electrónico válido.» |
| Contacto | `telefono` | Opcional; regex si se rellena; obligatorio si se marca «Prefiero que me llaméis» | «Introduce un teléfono para que podamos llamarte.» / «Introduce un teléfono válido de 9 dígitos.» |
| Contacto | `motivo` | Obligatorio | «Selecciona un motivo.» |
| Contacto | `mensaje` | Obligatorio, entre 20 y 500 caracteres | «Escribe tu mensaje.» / «El mensaje debe tener al menos 20 caracteres.» / «El mensaje no puede superar los 500 caracteres.» |
| Crear hotel | `nombre` | Obligatorio | «Introduce el nombre del hotel.» |
| Nueva o editar tarea | `titulo` | Obligatorio | «Introduce el título de la tarea.» |
| Nueva o editar tarea | `descripcion` | Obligatoria, entre 10 y 300 caracteres | «Escribe una descripción.» / «La descripción debe tener al menos 10 caracteres.» / «La descripción no puede superar los 300 caracteres.» |
| Nueva o editar tarea | `empleadoId` | Obligatorio y empleado del hotel | «Selecciona un empleado.» |
| Nueva o editar tarea | `fecha` | Obligatoria y con formato válido | «Introduce la fecha de la tarea.» / «Introduce una fecha válida.» |

## Qué he hecho

- Creado `almacen.js` con `obtenerTodos`, `obtenerPorId`, `crear`, `actualizar` y `borrar`. En el Hito 2 usaba `localStorage`; desde el Hito 3 usa JSON Server mediante `fetch`.
- Creado `validacion.js` con funciones que reciben el valor y devuelven el mensaje de error o `null`.
- Separado `ui.js` (creación del DOM) de `main.js` (estado, eventos y persistencia).
- Añadido `novalidate` a los dos formularios: valida solo JavaScript.
- Cada campo se valida en `blur` y, si ya se tocó, en `input`/`change`.
- Los errores aparecen junto al campo, con `aria-invalid` y `aria-describedby`, sin `alert`.
- Al enviar se muestran todos los errores y el foco va al primero; no se guarda nada si hay errores.
- Registro: alta, edición y borrado; el mismo formulario crea y edita; la contraseña nunca se guarda.
- Contacto: motivos propios del hotel, contador de caracteres, teléfono condicional y Mensajes enviados con borrado.
- Parte 4: la casilla se guarda como booleano, la fecha como ISO (`AAAA-MM-DD`) y se convierte a `Date` para calcular la edad.
- Parte 4: tras guardar, el formulario se vacía y la vista se actualiza sin recargar; borrado con `confirm()`.
- Parte 4: editar y borrar usan delegación de eventos; no hay `onclick` en el HTML.
- Los datos siguen disponibles al recargar la página.

## Qué me ha costado más

Lo que más me costó fue separar `main.js` en dos archivos: `ui.js` crea y actualiza el DOM, y `main.js` guarda el estado, conecta los eventos y persiste los datos.

# Hito 3

## Preparación de la API

- Los empleados y las tareas están en `db.json`, junto con las colecciones de usuarios y mensajes.
- El formulario de contacto recuerda el nombre y el correo durante 30 días con una cookie.

## Parte 1 · Asincronía

- Las tareas, los usuarios y los mensajes se leen desde la API. Cuando guardo o borro algo, el cambio se queda en `db.json`.
- Uso `async/await` para esperar a que el servidor responda. Mientras tanto se ve un aviso y, si falla el guardado, el formulario conserva lo que he escrito.
- En Mis tareas se puede abrir la ayuda. La cargo con `fetch` y leo el fichero con `response.text()`. Los datos de la API se leen con `response.json()`.

Antes los datos de las tareas estaban en el código y se podían leer al momento. Con la API, los cambios se guardan en `db.json` y se recuperan al recargar la web. A cambio, hay que contar con la espera de la petición y con que el servidor puede fallar. Por eso añadí `await`, avisos de carga y mensajes de error.

Elegí `fetch` porque devuelve una promesa y me permite comprobar el estado de la respuesta en el mismo sitio. Con `XMLHttpRequest` tendría que preparar la petición y escuchar sus eventos. Con `.then()` también podría usar `fetch`, pero con `async/await` puedo leer el código en el orden en que pasan las cosas y usar `try/catch` para manejar los fallos. Por ejemplo, en el acceso espero a que la API encuentre al usuario antes de guardar la sesión:

```js
const [usuario] = await almacen.obtenerTodos('usuarios', parametros);
if (usuario) guardarSesion(usuario);
```

## Parte 2 · Búsqueda, filtro y ordenación

- En Mis tareas puedo buscar mientras escribo, filtrar por empleado y ordenar las tareas por fecha. Puedo usar las tres opciones a la vez.
- Uso `URLSearchParams` para mandar todos los criterios a la API. Por ejemplo, `GET /tareas?completada=false&q=camas&empleadoId=3&_sort=fecha&_order=desc` pide las tareas pendientes de Marta que coinciden con «camas», de la más reciente a la más antigua.
- Si cambio la búsqueda antes de que llegue la respuesta, solo se muestra el resultado de la última petición.

## Parte 3 · Inicio de sesión simulado

- Valido el nombre y el correo al salir del campo y mientras se corrige. Después busco en la API la cuenta que coincide con los dos datos. El formulario de acceso pide nombre y correo, y la edición de una cuenta sigue sin pedir contraseña.
- Guardo el identificador y el nombre del usuario en `sessionStorage`. Al entrar, su nombre y el botón «Cerrar sesión» aparecen en la cabecera sin recargar. Se pueden enviar mensajes desde Contacto y hace falta iniciar sesión para borrarlos.
- La sesión solo controla lo que puede hacer la persona desde esta web. Cualquiera puede mandar un `DELETE` a `json-server` directamente. En una aplicación real el servidor comprobaría la contraseña con un hash y verificaría la sesión y los permisos en cada petición.

Al enviar el formulario de contacto, hago un `POST /mensajes`. La URL lleva el nombre de la colección y el cuerpo lleva los datos del formulario y la fecha en JSON. La API devuelve el mensaje guardado en JSON, con su identificador. Para la ayuda hago `GET /ayuda.txt` sin cuerpo y la respuesta es texto plano, que leo con `response.text()`.

# Hito 4

## Descripción del Hito 4

El Hito 4 amplía ProyectoSPA para que un jefe pueda crear su hotel, consultar y asignar empleados y crear o editar tareas. Un empleado sigue viendo solo sus tareas y un jefe ve las de los empleados de su hotel. La aplicación mantiene la separación entre `ui.js`, que construye el DOM, y `main.js`, que gestiona el estado, la sesión, los eventos y las peticiones.

## Funcionalidades implementadas

- Inicio distinto para empleado y jefe, con hotel asignado o con aviso si no tiene hotel.
- Listado de tareas por empleado o por hotel, con búsqueda, filtro por empleado, ordenación por fecha y resumen de pendientes.
- Detalle de tarea y marcado como completada con comprobación de permisos.
- Creación de un hotel por parte de un jefe sin hotel, con vinculación a su cuenta.
- Pantalla de acciones del jefe con enlaces a empleados, tareas y creación de tareas.
- Consulta de empleados del hotel y de empleados sin hotel, con asignación.
- Creación y edición de tareas con un formulario compartido y empleados limitados al hotel.
- Actualización de la sesión y de la cabecera cuando cambia el hotel del usuario.
- Prevención de operaciones duplicadas, conservación de datos si falla una petición y estados vacíos.

## Arquitectura de la SPA

`index.html` solo contiene la cabecera y el contenedor `<main id="app">`. La dirección hash decide qué vista se construye y se inserta en ese contenedor.

| Archivo | Responsabilidad |
| --- | --- |
| `js/main.js` | Estado de la aplicación, sesión, eventos, permisos y coordinación de peticiones. |
| `js/router.js` | Clase `Router`: registra rutas, lee el hash y muestra la vista correspondiente. |
| `js/ui.js` | Crea y actualiza el DOM de cada pantalla. |
| `js/almacen.js` | Centraliza las peticiones a JSON Server con `fetch`. |
| `js/validacion.js` | Funciones puras que devuelven el mensaje de error o `null`. |

El recorrido habitual es: cambia el hash → `Router.resolver()` busca la ruta → llama a la función de `main.js` → `ui.js` crea la vista → `main.js` pide los datos a `almacen.js` → `ui.js` los pinta. Al cambiar de vista se reconstruye el contenido, así que no se acumulan eventos de pantallas anteriores.

## Conceptos de orientación a objetos

- **Clase y objeto:** `js/router.js` define la clase `Router`. Cada aplicación crea un objeto `enrutador = new Router(...)` con sus propias rutas y su contenedor.
- **Propiedades y métodos:** el router guarda `contenedor`, `rutas` y `rutaInicial`, y ofrece métodos como `registrar`, `resolver`, `navegar`, `comparar` o `redirigir`.
- **Encapsulación:** cada módulo esconde sus detalles. `main.js` no sabe cómo se construye el DOM y `ui.js` no sabe cómo se guardan los datos. `crearGestorOperaciones` devuelve un objeto con un getter `enCurso` y el método `ejecutar`, que controla su estado interno.
- **Abstracción:** `almacen.js` ofrece operaciones sencillas (`obtenerTodos`, `crear`, `actualizar`, `borrar`) y oculta los detalles de `fetch` y de la URL de la API.
- **Objetos de datos:** la sesión (`usuarioSesion`) y las respuestas de la API son objetos con propiedades como `id`, `rol`, `hotelId` o `empleadoId`.
- **Herencia:** no se usa porque no hay una jerarquía de clases que la necesite. Añadirla complicaría el proyecto sin mejorar ninguna pantalla.

## Revisión técnica de la fase 6

- Corregido el router para que un hash con una secuencia de escape mal formada no lance `URIError`; el segmento se deja tal cual y la ruta sigue funcionando.
- Eliminado el enlace vacío del icono de la luna, que recargaba la página sin cambiar el tema. La imagen queda como elemento decorativo.
- Los validadores de fecha comprueban que la fecha existe de verdad, no solo que tenga el formato `AAAA-MM-DD`.
- Al borrar un usuario se desvinculan antes sus fichas de empleado (`usuarioId: null`) para no dejar referencias a una cuenta que ya no existe.
- Corregido el borrado en la API: json-server 0.17.4 devolvía un error 500 al borrar cualquier registro si existía una clave foránea con valor `null`. El script `npm run api` usa `--foreignKeySuffix _id` para no ejecutar el borrado en cascada. La aplicación ya desvincula y comprueba los datos que dependen de cada registro.
- Eliminadas dos variables que no se usaban y corregido el caso de borrar la propia cuenta desde Registro.
- No se instala ESLint: el desarrollador ya utiliza Error Lens en el editor. La sintaxis se comprueba con `node --check`.
- Las decisiones técnicas del Hito 4 se explican en `DECISIONES.md`.

## Gestión de tareas

- `db.json` relaciona cada empleado con su hotel (`hotelId`) y con su cuenta de usuario (`usuarioId`).
- Un empleado consulta y completa solo sus tareas. Un jefe consulta y completa las tareas de los empleados de su hotel, y puede filtrar por empleado.
- El listado conserva la búsqueda, el filtro por empleado y la ordenación por fecha. El resumen indica cuántas tareas pendientes hay sobre el total.
- Al pulsar «Marcar como completada» se comprueba que la tarea pertenece al usuario, se envía `PATCH /tareas/:id` con `{ "completada": true }` y se vuelve a cargar el listado.
- Un gestor de operaciones evita lanzar dos peticiones mientras una está en curso.
- El título de cada tarea abre `#/tareas/:id`. Si la tarea no existe o no pertenece al usuario, se muestra un aviso en lugar del detalle.

## Gestión de hoteles, empleados y tareas

- Un jefe sin hotel entra en `#/hotel/nuevo`. Al crear el hotel se hace `POST /hoteles` y después `PATCH /usuarios/:id` para guardar su `hotelId`. Si falla la vinculación, se borra el hotel recién creado para no dejar datos huérfanos. Después se actualiza la sesión y la cabecera.
- `#/acciones` muestra el hotel del jefe, enlaces de gestión y todas sus tareas con enlace de detalle y de edición.
- `#/empleados` separa los empleados del hotel de los que no tienen hotel. Al asignar uno se comprueba que sigue sin hotel, se actualiza `empleados.hotelId` y, si tiene cuenta, `usuarios.hotelId`. Si falla la cuenta, se revierte el empleado.
- `#/tareas/nueva` y `#/tareas/:id/editar` comparten formulario. El desplegable solo contiene empleados del hotel y la edición no cambia el estado de la tarea.
- Antes de escribir se comprueba el permiso: no se puede asignar un empleado de otro hotel, ni editar una tarea que no pertenece al hotel.
- Las guardas del router y las comprobaciones de las operaciones se hacen en el cliente. JSON Server no comprueba permisos, así que esto sigue siendo una simulación.
- La relación entre los datos queda así: `usuarios.hotelId` indica el hotel del jefe y de la cuenta del empleado; `empleados.hotelId` indica el hotel de la ficha; `empleados.usuarioId` une la ficha con su cuenta; y `tareas.empleadoId` asigna la tarea a un empleado. No se guarda el jefe dentro del hotel para no tener dos fuentes de verdad.
