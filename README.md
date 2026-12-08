# ProyectoSPA

## Cómo arrancar el proyecto

1. Abre una terminal en la carpeta del proyecto y ejecuta `npm install`.
2. Ejecuta `npm run api` y deja esa terminal abierta. La API se abre en `http://localhost:3000` y usa los datos de `db.json`.
3. Abre `index.html` con Live Server desde VS Code. Si prefieres usar Python, abre otra terminal en la carpeta del proyecto, ejecuta `python3 -m http.server 5500` y entra en `http://localhost:5500`.

# Parte 1 · Planificación

## 1. Backlog

| Prioridad | Funcionalidad | Estado |
| --- | --- | --- |
| Alta | Inicio con hotel asignado y botón «Acceder» | Terminada |
| Alta | Inicio sin hotel («No hay hoteles asignados») | Pendiente |
| Alta | Listado de tareas del empleado | Terminada |
| Media | Marcar tarea como completada | Pendiente |
| Media | Registro de cuenta | Terminada |
| Media | Inicio de sesión | Pendiente |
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
| Jefe con hotel | Inicio + Acciones |
| Jefe sin hotel | Inicio con aviso + accion |

### Pantallas

| Pantalla | Archivo | Acceso | Datos que muestra | Estado |
| --- | --- | --- | --- | --- |
| Registro de cuenta | `pages/formularioRegistro.html` | Sin sesión | Nombre, correo, contraseña, repetir, fecha y condiciones | Implementada |
| Inicio de sesión | `pages/login.html` | Sin sesión | Correo y contraseña | Pendiente |
| Inicio con hotel | `index.html` | Usuario con sesión | Bienvenida, hotel asignado y botón «Acceder» | Implementada |
| Inicio sin hotel | `index.html` | Usuario con sesión | Bienvenida y aviso «No hay hoteles asignados» | Pendiente |
| Mis tareas | `pages/tareasEmpleado.html` | Empleado con hotel | Tareas con su estado y botón para completarlas | Implementada |
| Formulario de contacto | `pages/formularioContacto.html` | Todos | Nombre, correo, teléfono, motivo y mensaje | Implementada |
| Mensajes enviados | `pages/formularioContacto.html` | Todos | Mensajes guardados con borrado | Implementada |
| Acciones | `pages/acciones.html` | Jefe con hotel | Botones de gestión del hotel | Pendiente |
| Crear hotel | `pages/crearHotel.html` | Jefe sin hotel | Creacion del hotel | Pendiente |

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

## Parte 2 · Búsqueda, filtro y ordenación

- En Mis tareas puedo buscar mientras escribo, filtrar por empleado y ordenar las tareas por fecha. Puedo usar las tres opciones a la vez.
- Uso `URLSearchParams` para mandar todos los criterios a la API. Por ejemplo, `GET /tareas?completada=false&q=camas&empleadoId=3&_sort=fecha&_order=desc` pide las tareas pendientes de Marta que coinciden con «camas», de la más reciente a la más antigua.
- Si cambio la búsqueda antes de que llegue la respuesta, solo se muestra el resultado de la última petición.
