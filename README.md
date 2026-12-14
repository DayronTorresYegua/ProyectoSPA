# ProyectoSPA

## Cómo arrancar el proyecto

1. Abre una terminal en la carpeta del proyecto y ejecuta `npm install`.
2. Ejecuta `npm run api` y deja esa terminal abierta. La API se abre en `http://localhost:3000` y usa los datos de `db.json`.
3. Abre `index.html` con Live Server desde VS Code. Si prefieres usar Python, abre otra terminal en la carpeta del proyecto, ejecuta `python3 -m http.server 5500` y entra en `http://localhost:5500`.
4. Para probar el acceso, pulsa «Iniciar sesión» y usa el nombre `ana.demo` y el correo `ana.demo@example.com`. También puedes crear una cuenta desde esa pantalla.

# Parte 1 · Planificación

## 1. Backlog

| Prioridad | Funcionalidad | Estado |
| --- | --- | --- |
| Alta | Inicio con hotel asignado y botón «Acceder» | Terminada |
| Alta | Inicio sin hotel («No hay hoteles asignados») | Pendiente |
| Alta | Listado de tareas del empleado | Terminada |
| Alta | Carga y guardado de datos con la API | Terminada |
| Media | Búsqueda, filtro y ordenación en Mis tareas | Terminada |
| Media | Marcar tarea como completada | Terminada |
| Media | Registro de cuenta | Terminada |
| Media | Inicio de sesión simulado | Terminada |
| Media | Borrado de mensajes con sesión iniciada | Terminada |
| Media | Acciones del jefe | Pendiente |
| Media | Crear hotel | Pendiente |
| Baja | Crear y editar tareas desde Acciones | Pendiente |
| Baja | Asignar hoteles y empleados | Pendiente |

## 2. Mapa de pantallas

### Perfiles

| Perfil | Pantallas que ve |
| --- | --- |
| Todos | Iniciar sesion |
| Todos | Registro |
| Empleado con hotel | Inicio + Mis tareas |
| Empleado sin hotel | Inicio con aviso |
| Jefe con hotel | Inicio + Tareas del hotel |
| Jefe sin hotel | Inicio con aviso |

### Pantallas

Todas las pantallas se muestran dentro de `index.html`. La columna «Ruta» indica el hash que resuelve `js/router.js`.

| Pantalla | Ruta | Acceso | Datos que muestra | Estado |
| --- | --- | --- | --- | --- |
| Registro de cuenta | `#/registro` | Sin sesión | Nombre, correo, contraseña, repetir, fecha y condiciones | Implementada |
| Inicio de sesión | `#/acceso` | Todos | Nombre de usuario, correo y estado de la sesión | Implementada |
| Inicio con hotel | `#/inicio` | Usuario con sesión | Bienvenida, hotel asignado y botón «Acceder» | Implementada |
| Inicio sin hotel | `#/inicio` | Usuario con sesión | Bienvenida y aviso «No hay hoteles asignados» | Pendiente |
| Mis tareas | `#/tareas` | Empleado con hotel | Tareas pendientes propias con búsqueda y ordenación | Implementada |
| Tareas del hotel | `#/tareas` | Jefe con hotel | Tareas pendientes de los empleados del hotel, con búsqueda, filtro y ordenación | Implementada |
| Detalle de tarea | `#/tareas/:id` | Empleado o jefe con hotel | Título, descripción, estado, empleado y fecha | Implementada |
| Formulario de contacto | `#/contacto` | Todos | Nombre, correo, teléfono, motivo y mensaje | Implementada |
| Mensajes enviados | `#/contacto` | Todos | Mensajes guardados con borrado disponible al iniciar sesión | Implementada |
| Acciones | — | Jefe con hotel | Botones de gestión del hotel | Pendiente |
| Crear hotel | — | Jefe sin hotel | Creacion del hotel | Pendiente |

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

## Qué he hecho

- Creado `almacen.js` con `obtenerTodos`, `obtenerPorId`, `crear`, `actualizar` y `borrar` sobre `localStorage`.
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

## Gestión de tareas

- `db.json` relaciona cada empleado con su hotel (`hotelId`) y con su cuenta de usuario (`usuarioId`).
- Un empleado consulta y completa solo sus tareas. Un jefe consulta y completa las tareas de los empleados de su hotel, y puede filtrar por empleado.
- El listado conserva la búsqueda, el filtro por empleado y la ordenación por fecha. El resumen indica cuántas tareas pendientes hay sobre el total.
- Al pulsar «Marcar como completada» se comprueba que la tarea pertenece al usuario, se envía `PATCH /tareas/:id` con `{ "completada": true }` y se vuelve a cargar el listado.
- Un gestor de operaciones evita lanzar dos peticiones mientras una está en curso.
- El título de cada tarea abre `#/tareas/:id`. Si la tarea no existe o no pertenece al usuario, se muestra un aviso en lugar del detalle.
