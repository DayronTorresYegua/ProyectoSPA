# AGENTS.md · ProyectoSPA

ProyectoSPA es una aplicación web de gestión hotelera que permite a los empleados consultar y completar tareas y a los jefes gestionar hoteles, empleados y tareas. Es un proyecto individual de Desarrollo Web en Entorno Cliente de 2º DAW.

## Proyecto y estructura

Utiliza HTML, CSS, JavaScript vanilla con módulos ES y JSON Server como API simulada.

| Archivo | Responsabilidad |
| --- | --- |
| `index.html` | Punto de entrada de la aplicación. |
| `js/main.js` | Estado, eventos y lógica de la aplicación. |
| `js/ui.js` | Creación y actualización del DOM. |
| `js/almacen.js` | Comunicación con la API. |
| `js/validacion.js` | Validación de formularios. |
| `css/style.css` | Estilos de la aplicación. |
| `db.json` | Datos de la API simulada. |
| `README.md` | Documentación, backlog e hitos. |

Mantén la separación de responsabilidades y reutiliza el código existente.

## Comandos y comprobaciones

Ejecuta los comandos desde la raíz del repositorio.

| Acción | Comando |
| --- | --- |
| Instalar dependencias | `npm install` |
| Arrancar API | `npm run api` |

También se puede utilizar Live Server. Comprueba que los scripts existen antes de ejecutarlos.

Antes de entregar un cambio, ejecuta el linter cuando esté disponible y comprueba tanto el caso correcto como los posibles errores. No inventes resultados de pruebas.

## Estilo y código

- Utiliza JavaScript vanilla con `import` y `export`.
- Escribe las variables, funciones y documentación en español y los mensajes de commit en inglés.
- Utiliza código sencillo, legible y apropiado para un alumno de 2º DAW.
- Evita dependencias, abstracciones y patrones de diseño innecesarios.
- Respeta los estilos y convenciones existentes.
- No dupliques código ni responsabilidades.
- Conserva las funcionalidades de los hitos anteriores.

## Datos y seguridad

- Centraliza las peticiones a la API en `almacen.js`.
- Valida las entradas del usuario y gestiona los errores de las peticiones.
- Comprueba la sesión y los permisos antes de acceder a vistas o realizar operaciones restringidas.
- Recuerda que JSON Server y la sesión del cliente son simulaciones, no mecanismos de seguridad reales.
- No guardes contraseñas ni publiques credenciales o datos personales.
- Utiliza datos ficticios en las pruebas y demostraciones.

## Forma de trabajo y Git

- Revisa el README, el código existente y el estado de Git antes de modificar archivos.
- Trabaja por fases y realiza únicamente los cambios solicitados.
- Si existe una decisión técnica importante sin resolver, utiliza `[PREGUNTA]` y espera mi respuesta.
- Pide permiso antes de añadir dependencias, modificar el modelo de datos, eliminar archivos o cambiar este documento, salvo que la tarea ya lo autorice.
- No realices commits, pushes ni crees etiquetas sin autorización.
- No desactives reglas de ESLint para ocultar errores.
- Registra el trabajo con el agente mediante Langfuse.

Al finalizar cada fase, indica los archivos afectados, los cambios realizados, las decisiones tomadas y las comprobaciones realizadas y pendientes. Explica el código añadido y espera mi aprobación antes de continuar.

El objetivo no es únicamente que la aplicación funcione, sino que pueda entender y defender todo el código incorporado.

## Skills

Carga y aplica las siguientes skills cuando estén disponibles y sean relevantes para la tarea:

- `security-best-practices`: validación, sesión, permisos y datos.
- `web-design-guidelines`: interfaz, formularios y accesibilidad.
- `webapp-testing`: comprobaciones funcionales en el navegador.

Si una skill necesaria no está disponible, comunícalo antes de continuar.