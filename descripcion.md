# Descripción del proyecto Red Social

Este documento describe la estructura del repositorio, qué hace cada carpeta y los archivos más importantes del proyecto. Está ubicado en la raíz, por fuera de las carpetas `backend/` y `frontend/`.

El proyecto es una red social completa con dos aplicaciones separadas:

- `backend/`: API REST construida con **NestJS** que guarda los datos en **MongoDB**.
- `frontend/`: aplicación web construida con **Angular** (PWA) que consume la API.

## Archivos en la raíz

| Archivo | Qué hace |
| --- | --- |
| `README.md` | Documentación general del trabajo práctico: stack, endpoints, permisos, modelos y funcionamiento. |
| `package.json` / `package-lock.json` | Manifiesto de dependencias de la raíz. Contienen solo algunas dependencias residuales (`@nestjs/config`, `@nestjs/mongoose`, `mongoose`); las dependencias reales están en `backend/package.json` y `frontend/package.json`. |
| `.gitignore` | Ignora `node_modules/`, carpetas de compilación y archivos `.env`. |
| `descripcion.md` | Este archivo: explicación general de backend, frontend y dónde está implementada cada funcionalidad. |

---

# 1. Carpeta `backend/`

## ¿Qué es?

Es el **servidor**. Expone una API REST que el frontend llama por HTTP. Se encarga de:

- Registrar y autenticar usuarios con **JWT**.
- Guardar usuarios, publicaciones, likes y comentarios en **MongoDB** usando Mongoose.
- Aplicar reglas de permisos (usuario normal vs. administrador).
- Servir las imágenes subidas.
- Calcular estadísticas con agregaciones de MongoDB.

## Estructura y contenido

### Archivos de configuración de `backend/`

| Archivo / carpeta | Qué hace |
| --- | --- |
| `.env` | Variables de entorno: `MONGO_URI`, `PORT`, `JWT_SECRET`, `JWT_EXPIRES_IN` y datos del administrador (`ADMIN_*`). **Contiene valores privados y está ignorado por Git; no se deben publicar.** |
| `.gitattributes` | Fuerza saltos de línea `LF`. |
| `.gitignore` | Ignora `node_modules/`, `dist/`, `build/`, `uploads/`, `.env`, logs y cachés. |
| `.oxlintrc.json` | Configuración del linter `oxlint`. |
| `.prettierrc` | Configuración de formateo (comillas simples y coma final). |
| `AGENTS.md` | Instrucciones para agentes de desarrollo sobre NestJS, ESM y Vitest. No forma parte de la aplicación. |
| `nest-cli.json` | Configura Nest CLI: código fuente en `src/` y limpieza de `dist/` al compilar. |
| `package.json` / `package-lock.json` | Dependencias y scripts: `start:dev`, `build`, `test`, `test:e2e`, `seed:admin`, `lint`. Incluye NestJS, Mongoose, JWT, bcrypt, class-validator, Multer y ServeStatic. |
| `README.md` | Documentación genérica del proyecto NestJS. |
| `tsconfig.json` / `tsconfig.build.json` | Configuración de TypeScript (ESM/Nodenext, decoradores, modo estricto). El de build excluye tests. |
| `tsconfig.build.tsbuildinfo` | Caché incremental generada por TypeScript. |
| `vitest.config.ts` / `vitest.config.e2e.ts` | Configuración de pruebas unitarias y end-to-end con Vitest. |

### Código fuente: `backend/src/`

| Archivo / carpeta | Qué hace |
| --- | --- |
| `main.ts` | Punto de entrada. Crea la app, habilita CORS, registra un `ValidationPipe` global (whitelist y transformación) y escucha en el puerto `PORT` o 3000. |
| `app.module.ts` | Módulo raíz. Configura variables de entorno, **conecta MongoDB** con `MongooseModule.forRootAsync` leyendo `MONGO_URI`, sirve `/uploads` con `ServeStaticModule` e importa los módulos `Users`, `Auth`, `Posts` y `Stats`. |
| `app.controller.ts` / `app.service.ts` | Endpoint público `GET /` que devuelve `Hello World!`. |
| `app.controller.spec.ts` | Test unitario del endpoint raíz. |
| `auth/` | Registro, login, tokens JWT y permisos. Ver detalle más abajo. |
| `common/` | `multer.config.ts`: configura la subida de imágenes a `uploads/`, nombres `timestamp-random.ext`, formatos permitidos (jpg, jpeg, png, gif, webp) y límite de 5 MB. |
| `posts/` | Publicaciones, likes y comentarios. |
| `scripts/` | `seed-admin.ts`: script (`npm run seed:admin`) que crea o promueve un usuario administrador usando variables `ADMIN_*` y bcrypt. |
| `stats/` | Estadísticas para administradores. |
| `users/` | Usuarios y perfiles. |

#### `backend/src/auth/`

| Archivo | Qué hace |
| --- | --- |
| `auth.controller.ts` | Endpoints `POST /auth/registro`, `POST /auth/login`, `POST /auth/autorizar` y `POST /auth/refrescar`. En registro usa `FileInterceptor('imagenPerfil')` para la foto opcional. |
| `auth.service.ts` | Lógica de registro (verifica duplicados, hashea la contraseña con bcrypt, crea el usuario y devuelve `{ usuario, token }`), login (busca por correo o usuario y compara contraseña), autorización y renovación del token. |
| `auth.module.ts` | Registra `JwtModule` de forma global. Define el secreto desde `JWT_SECRET` y duración de `15m`. |
| `guards/jwt-auth.guard.ts` | Verifica el token `Bearer` en cada ruta protegida y coloca el usuario autenticado en `request.user`. |
| `guards/admin.guard.ts` | Verifica que `request.user.perfil` sea `administrador`; si no, lanza `ForbiddenException`. |
| `decorators/get-user.decorator.ts` | Decorador `@GetUser()` para obtener el usuario autenticado dentro de los controladores. |
| `interfaces/auth-user.interface.ts` | Define la forma del usuario autenticado en el request. |
| `utils/token.util.ts` | Extrae el token del header `Authorization` y normaliza los claims del JWT (acepta formatos actuales y antiguos). |
| `dto/registro.dto.ts` | Reutiliza `CreateUserDto` para validar el registro. |
| `dto/login.dto.ts` | Valida que `identificador` y `password` no estén vacíos. |
| `auth.service.spec.ts` | Pruebas de firma del token, autorización y renovación. |
| `utils/token.util.spec.ts` | Pruebas de extracción y normalización del token. |

#### `backend/src/users/`

| Archivo | Qué hace |
| --- | --- |
| `users.controller.ts` | Controlador `/usuarios`. Lista usuarios (admin), crea usuarios (admin), obtiene uno (JWT), actualiza (`PATCH`, dueño o admin), elimina con baja lógica (admin) y habilita usuarios (admin). |
| `users.service.ts` | Consultas a MongoDB: buscar por correo, usuario o identificador, listar, crear, actualizar y cambiar `activo`. |
| `users.module.ts` | Registra el esquema `User` en Mongoose y expone `UsersService`. |
| `schemas/user.schema.ts` | Esquema de usuario: nombre, apellido, correo único, nombre de usuario único, password, fecha de nacimiento, descripción, imagen de perfil, `perfil` (`usuario` / `administrador`) y `activo`. Al serializar quita la contraseña. |
| `dto/create-user.dto.ts` | Validaciones de registro: correo, usuario de 3 a 20 caracteres, contraseña con 8+ caracteres, mayúscula y número, fecha ISO y descripción opcional. |
| `dto/create-user-admin.dto.ts` | Igual que el anterior pero exige además el campo `perfil`. |
| `dto/update-user.dto.ts` | Campos opcionales para editar el perfil. La imagen se envía como archivo, no en el DTO. |

#### `backend/src/posts/`

| Archivo | Qué hace |
| --- | --- |
| `posts.controller.ts` | Controlador `/publicaciones`. Crea, lista, obtiene detalle, da/ quita like, comenta, edita comentarios y elimina publicaciones. Todas las rutas requieren JWT. |
| `posts.service.ts` | Lógica del feed: crea publicaciones con el autor del token, lista con filtros, orden y paginación, hace `populate` del autor, maneja likes evitando duplicados, administra comentarios embebidos y aplica baja lógica. |
| `posts.module.ts` | Registra el esquema `Post` y expone `PostsService`. |
| `schemas/post.schema.ts` | Esquemas `Comentario` y `Post`: título, mensaje, imagen, autor (referencia al usuario), array de `meGusta`, comentarios, `activo` y fechas. |
| `dto/create-post.dto.ts` | Valida título (≤120) y mensaje (≤2000). |
| `dto/query-posts.dto.ts` | Valida filtros: orden por `fecha` o `likes`, `userId`, `offset` y `limit`. |
| `dto/create-comment.dto.ts` | Valida texto de comentario no vacío y ≤500. |
| `dto/update-comment.dto.ts` | Valida el texto al editar un comentario. |
| `dto/query-comments.dto.ts` | Valida paginación de comentarios. |
| `posts.comments.spec.ts` | Pruebas de orden de comentarios, paginación y permisos de edición. |

#### `backend/src/stats/`

| Archivo | Qué hace |
| --- | --- |
| `stats.controller.ts` | Controlador `/estadisticas` protegido con `JwtAuthGuard` + `AdminGuard`. Expone tres `GET`. |
| `stats.service.ts` | Agregaciones de MongoDB ($match, $group, $lookup, $dateToString) para contar publicaciones por usuario, comentarios por período y comentarios por publicación. |
| `stats.module.ts` | Registra los modelos `Post` y `User` necesarios para las agregaciones. |
| `dto/stats-query.dto.ts` | Valida `fechaInicio` y `fechaFin`. |

### Otros directorios de `backend/`

| Carpeta | Qué hace |
| --- | --- |
| `test/` | `app.e2e-spec.ts`: prueba end-to-end del endpoint raíz con Supertest. |
| `uploads/` | Imágenes subidas por los usuarios (nombres generados automáticamente). El backend las sirve públicamente en `/uploads/<nombre>`. Está ignorada por Git. |

---

# 2. Carpeta `frontend/`

## ¿Qué es?

Es la **interfaz de usuario**: una SPA (Single Page Application) de Angular que se ejecuta en el navegador. Envía peticiones HTTP al backend, muestra el feed, gestiona la sesión y aplica los permisos visualmente. Es una **PWA**: puede instalarse y funciona con service worker en producción.

## Estructura y contenido

### Archivos de configuración de `frontend/`

| Archivo / carpeta | Qué hace |
| --- | --- |
| `.angular/cache/` | Caché generada por Angular/Vitest. No es código fuente y está ignorada. |
| `.editorconfig` / `.prettierrc` | Estilo de código y formateo. |
| `.gitignore` | Ignora `dist/`, `node_modules/`, `.angular/cache/` y cobertura. |
| `.vscode/` | Recomendaciones de extensiones, configuración de depuración y tareas npm para Angular. |
| `angular.json` | Configura el builder de Angular, el entry point `src/main.ts`, assets, estilos, budgets y habilita el service worker en producción. |
| `ngsw-config.json` | Configuración del service worker: precarga del shell de la app y cacheo diferido de imágenes y fuentes. |
| `package.json` / `package-lock.json` | Dependencias: Angular 22 standalone, Angular Material, Chart.js con ng2-charts, `@angular/service-worker`, RxJS, Vitest y Prettier. |
| `README.md` | README por defecto generado por Angular CLI. |
| `tsconfig.json` / `tsconfig.app.json` / `tsconfig.spec.json` | Configuración TypeScript estricta y tipos para pruebas. |
| `vercel.json` | Rewrite SPA: todas las rutas redirigen a `/index.html`. |
| `public/` | Archivos estáticos: `favicon.ico`, `manifest.webmanifest` e iconos PWA de 192x192 y 512x512. |

### Código fuente: `frontend/src/`

| Archivo / carpeta | Qué hace |
| --- | --- |
| `index.html` | HTML raíz con `<app-root>`, meta viewport, theme-color, enlace al manifest y fuentes Roboto/Material Icons. |
| `main.ts` | Inicia la aplicación con `bootstrapApplication(App, appConfig)`. |
| `styles.scss` | Tema de Angular Material, tipografía, colores globales, estilos de snackbars y contenedores. |
| `environments/environment.ts` | URL de la API (`apiUrl`) del backend desplegado. |

#### App shell

| Archivo | Qué hace |
| --- | --- |
| `app/app.ts` | Componente raíz. Inicializa la sesión del usuario, escucha la expiración y permite cerrar sesión. |
| `app/app.html` | Barra de navegación responsive con enlaces (feed, mi perfil, admin), menú de usuario, avatar, botón de logout y pantalla de carga mientras valida la sesión. |
| `app/app.css` | Estilos del toolbar, avatar, menú y adaptación móvil. |
| `app/app.config.ts` | Provee router con restauración de scroll, HttpClient con `authInterceptor`, animaciones, **Chart.js** (`provideCharts`) y **service worker** (`provideServiceWorker`) solo en producción. |
| `app/app.routes.ts` | Define las rutas con carga diferida (lazy loading): `/publicaciones`, `/publicacion/:id`, `/mi-perfil`, `/login`, `/registro`, `/dashboard/usuarios` y `/dashboard/estadisticas`. |
| `app/app.spec.ts` | Test de creación del componente raíz. |

#### `frontend/src/app/core/`

Código reutilizable y lógica de negocio del cliente.

| Archivo / carpeta | Qué hace |
| --- | --- |
| `guards/auth.guard.ts` | Espera a que la sesión se inicialice y redirige a `/login` si no hay usuario. |
| `guards/admin.guard.ts` | Igual, pero exige `perfil === 'administrador'`; si no, redirige al feed. |
| `guards/guest.guard.ts` | Evita que un usuario ya logueado entre a login o registro. |
| `interceptors/auth.interceptor.ts` | Agrega `Authorization: Bearer <token>` a cada petición. Si recibe `401`, cierra la sesión y va a `/login` (excepto durante la inicialización o en login/registro). |
| `models/auth-response.model.ts` | Interfaces de las respuestas de login, registro, autorización y refresh. |
| `models/user.model.ts` | Interfaces `User` y `Perfil`. |
| `models/post.model.ts` | Interfaces `Post`, `Comentario`, `AutorResumen` y respuestas paginadas. |
| `models/stats.model.ts` | Tipos de las tres estadísticas y de los filtros de fecha. |
| `services/auth.service.ts` | Login, registro con `FormData`, autorización, refresh, logout, guardado del token (`rs_token`) y usuario (`rs_usuario`) en localStorage, y signals `currentUser`, `isLoggedIn`, `isAdmin`, `inicializado`. |
| `services/session.service.ts` | Temporizadores de sesión: aviso a los 10 minutos y expiración 5 minutos después. |
| `services/session-expiry.service.ts` | Muestra el diálogo para extender la sesión; si se acepta llama a `auth.refrescar()`, si no se programa el cierre. |
| `services/post.service.ts` | Cliente HTTP del feed: listar, obtener, crear, eliminar, like/unlike y comentarios. |
| `services/user.service.ts` | Cliente HTTP de usuarios: listar, obtener, crear, actualizar perfil, dar de baja y habilitar. |
| `services/stats.service.ts` | Llama a los tres endpoints de estadísticas con parámetros de fecha. |
| `services/notification.service.ts` | Muestra snackbars de éxito, error e información. |
| `utils/asset-url.ts` | Convierte rutas `/uploads/...` en URLs absolutas del backend. |
| `utils/error-message.ts` | Extrae mensajes de error de `HttpErrorResponse` y detecta errores de red. |
| `validators/password.validator.ts` | Validadores reactivos propios: contraseña segura y coincidencia entre contraseñas. |
| `*.spec.ts` | Pruebas unitarias de autenticación, sesión y publicaciones. |

#### `frontend/src/app/features/`

Cada carpeta es una pantalla o un componente de pantalla.

| Archivo / carpeta | Qué hace |
| --- | --- |
| `auth/login/` | **Pantalla de Login.** Formulario de identificador y contraseña, validación, botón para mostrar/ocultar contraseña y enlace a registro. Llama a `AuthService.login`. |
| `auth/registro/` | **Pantalla de Registro.** Formulario completo con foto, nombre, apellido, correo, usuario, contraseña, repetir contraseña, fecha de nacimiento y descripción. Construye `FormData` y llama a `AuthService.registro`. |
| `publicaciones/publicaciones.component.*` | **Feed principal.** Lista publicaciones con orden por recientes o populares, paginación, botón “Nueva publicación” y actualización/eliminación local. |
| `publicaciones/publicacion-card/` | Tarjeta reutilizable de cada publicación: autor, fecha relativa, imagen, like/unlike, comentarios rápidos y botón de borrar si el usuario tiene permiso. |
| `publicaciones/publicacion-form-dialog/` | Diálogo para crear una publicación con título, mensaje e imagen opcional. |
| `publicaciones/publicacion-detalle/` | **Detalle de publicación.** Carga post y comentarios, permite comentar, editar los comentarios propios y paginar “Cargar más”. |
| `mi-perfil/mi-perfil.component.*` | **Pantalla MiPerfil.** Muestra datos del usuario, rol, descripción y sus últimas 3 publicaciones; permite abrir el diálogo de edición. |
| `mi-perfil/perfil-form-dialog/` | Diálogo para editar nombre, apellido, fecha, descripción e imagen de perfil; envía `PATCH` y actualiza la sesión local. |
| `dashboard/usuarios/` | Pantalla de administración de usuarios: alta con perfil elegido, tabla de usuarios y acciones de habilitar/deshabilitar. |
| `dashboard/estadisticas/` | Pantalla de administración de estadísticas: filtro por fechas y tres gráficos. |

#### `frontend/src/app/shared/`

Componentes, pipes y directivas reutilizables.

| Archivo / carpeta | Qué hace |
| --- | --- |
| `splash/` | Pantalla de carga con spinner mientras se valida la sesión. |
| `confirm-dialog/` | Diálogo genérico de confirmación y servicio para abrirlo y obtener un `Observable<boolean>`. |
| `session-expiry-dialog/` | Carpeta vacía: el aviso de expiración reutiliza el diálogo de confirmación genérico. |
| `pipes/` | Pipes propias de Angular (ver sección correspondiente). |
| `directives/` | Directivas propias de Angular (ver sección correspondiente). |

---

# 3. Dónde está implementada cada funcionalidad pedida

| Funcionalidad | Backend | Frontend |
| --- | --- | --- |
| **Registro** | `backend/src/auth/auth.controller.ts` (`POST /auth/registro`), `backend/src/auth/auth.service.ts`, `backend/src/users/dto/create-user.dto.ts`, `backend/src/common/multer.config.ts` | `frontend/src/app/features/auth/registro/registro.component.ts` + `.html` + `.css`, y `frontend/src/app/core/services/auth.service.ts` (`registro(formData)`) |
| **Login** | `backend/src/auth/auth.controller.ts` (`POST /auth/login`) y `backend/src/auth/auth.service.ts` (validación con bcrypt y JWT) | `frontend/src/app/features/auth/login/login.component.ts` + `.html` + `.css`, y `frontend/src/app/core/services/auth.service.ts` (`login()`) |
| **Publicaciones** | `backend/src/posts/posts.controller.ts`, `posts.service.ts`, `schemas/post.schema.ts` y DTOs de `posts/dto/` | `frontend/src/app/features/publicaciones/` (feed, card, formulario y detalle) y `frontend/src/app/core/services/post.service.ts` |
| **MiPerfil** | `backend/src/users/users.controller.ts` (`GET /usuarios/:id` y `PATCH /usuarios/:id`), `users.service.ts` y `schemas/user.schema.ts` | `frontend/src/app/features/mi-perfil/mi-perfil.component.ts` + `.html` + `.css`, `perfil-form-dialog/` y `frontend/src/app/core/services/user.service.ts` |
| **Conexión a MongoDB** | `backend/src/app.module.ts` (`MongooseModule.forRootAsync` con `MONGO_URI`), `backend/src/users/users.module.ts`, `backend/src/posts/posts.module.ts`, `backend/src/stats/stats.module.ts` y los esquemas en `*/schemas/` | No aplica: el frontend solo consume la API HTTP. La URL está en `frontend/src/environments/environment.ts` |
| **POST** | `auth.controller.ts` (`/auth/registro`, `/auth/login`, `/auth/autorizar`, `/auth/refrescar`), `users.controller.ts` (alta de usuarios y habilitar), `posts.controller.ts` (crear post, like y comentar) | `auth.service.ts`, `user.service.ts` y `post.service.ts` |
| **GET** | `app.controller.ts`, `users.controller.ts`, `posts.controller.ts` y `stats.controller.ts` | `user.service.ts`, `post.service.ts` y `stats.service.ts` |
| **PUT** | `backend/src/posts/posts.controller.ts`: `PUT /publicaciones/:pubId/comentarios/:commentId` (editar comentario) | `frontend/src/app/core/services/post.service.ts` (`editarComentario`) y `publicacion-detalle.component.ts` |
| **DELETE** | `backend/src/users/users.controller.ts` (baja lógica de usuarios) y `backend/src/posts/posts.controller.ts` (baja lógica de publicaciones y quitar like) | `user.service.ts` y `post.service.ts` |

### Detalle de los métodos HTTP

> Nota: para actualizar usuarios se usa `PATCH`, no `PUT`. El único `PUT` del proyecto es la edición de comentarios.

| Método | Endpoint | Quién puede usarlo |
| --- | --- | --- |
| `GET` | `/` | Público |
| `POST` | `/auth/registro` | Público |
| `POST` | `/auth/login` | Público |
| `POST` | `/auth/autorizar` | Público, pero requiere header Bearer |
| `POST` | `/auth/refrescar` | Público, pero requiere header Bearer |
| `GET` | `/usuarios` | JWT + Admin |
| `POST` | `/usuarios` | JWT + Admin |
| `GET` | `/usuarios/:id` | JWT |
| `PATCH` | `/usuarios/:id` | JWT, dueño del perfil o admin |
| `DELETE` | `/usuarios/:id` | JWT + Admin (baja lógica) |
| `POST` | `/usuarios/:id/habilitar` | JWT + Admin |
| `POST` | `/publicaciones` | JWT |
| `GET` | `/publicaciones` | JWT (con filtros y paginación) |
| `GET` | `/publicaciones/:id` | JWT |
| `DELETE` | `/publicaciones/:id` | JWT, autor o admin |
| `POST` | `/publicaciones/:id/like` | JWT |
| `DELETE` | `/publicaciones/:id/like` | JWT |
| `POST` | `/publicaciones/:id/comentarios` | JWT |
| `GET` | `/publicaciones/:id/comentarios` | JWT (paginado) |
| `PUT` | `/publicaciones/:pubId/comentarios/:commentId` | JWT, solo autor del comentario |
| `GET` | `/estadisticas/publicaciones-por-usuario` | JWT + Admin |
| `GET` | `/estadisticas/comentarios-por-periodo` | JWT + Admin |
| `GET` | `/estadisticas/comentarios-por-publicacion` | JWT + Admin |
| `GET` | `/uploads/:filename` | Público (archivos servidos estáticamente) |

---

# 4. ¿Qué hace cada pantalla del frontend?

| Pantalla | Ruta | Qué hace |
| --- | --- | --- |
| Login | `/login` | Ingresa con correo o nombre de usuario y contraseña; guarda token y usuario al tener éxito. |
| Registro | `/registro` | Crea una cuenta nueva con foto y datos personales; valida contraseñas coincidentes. |
| Publicaciones (feed) | `/publicaciones` | Muestra el feed con orden por recientes/populares, permite crear publicaciones, dar likes y comentar. |
| Detalle de publicación | `/publicacion/:id` | Muestra una publicación completa y sus comentarios paginados; permite comentar y editar comentarios propios. |
| Mi perfil | `/mi-perfil` | Muestra los datos del usuario logueado y sus últimas publicaciones; permite editar el perfil. |
| Usuarios (admin) | `/dashboard/usuarios` | Alta de usuarios con elección de perfil y habilitación/deshabilitación de cuentas. |
| Estadísticas (admin) | `/dashboard/estadisticas` | Muestra tres gráficos con datos filtrables por fecha. |

Las rutas están definidas en `frontend/src/app/app.routes.ts`. Las de login y registro usan `guestGuard`; las del feed, detalle y perfil usan `authGuard`; las del dashboard usan `authGuard` + `adminGuard`.

---

# 5. Permisos: usuario normal y administrador

## Usuario normal

Puede:

- Registrarse e iniciar sesión.
- Ver el feed de publicaciones y el detalle de cada una.
- Crear publicaciones con texto e imagen.
- Dar y quitar likes.
- Comentar y editar **sus propios** comentarios.
- Ver y editar **su propio** perfil (incluida la imagen).
- Cerrar sesión y extender la sesión antes de que expire.

No puede:

- Ver el dashboard ni las estadísticas.
- Crear usuarios ni cambiar el perfil de otros.
- Habilitar o deshabilitar usuarios.
- Eliminar publicaciones ajenas ni editar comentarios ajenos.

## Administrador

Puede hacer **todo lo del usuario normal**, más:

- Acceder a `/dashboard/usuarios` y `/dashboard/estadisticas`.
- Crear usuarios desde el panel, eligiendo `perfil` (`usuario` o `administrador`).
- Dar de baja y volver a habilitar usuarios.
- Eliminar cualquier publicación.
- Consultar las tres estadísticas y ver sus gráficos.

El control de permisos está en:

- Backend: `backend/src/auth/guards/jwt-auth.guard.ts` y `backend/src/auth/guards/admin.guard.ts`.
- Frontend: `frontend/src/app/core/guards/admin.guard.ts`, `frontend/src/app/app.routes.ts` y la directiva `*appSoloAdmin`.

---

# 6. JWT

JWT es el mecanismo que se usa para mantener la sesión: el backend firma un token cuando el usuario se registra o inicia sesión, y el frontend lo envía en cada petición posterior.

## Backend: qué hace cada archivo donde se implementa JWT

| Archivo | Qué hace con JWT |
| --- | --- |
| `backend/src/auth/auth.module.ts` | Registra `JwtModule.registerAsync` de forma global. Lee el secreto desde `JWT_SECRET` (con valor por defecto) y fija `expiresIn: '15m'`, o sea que los tokens vencen a los 15 minutos. |
| `backend/src/auth/auth.service.ts` | Crea el token con `signToken`, incluyendo `uuid`, `nombreUsuario`, `correo` y `rol`. Lo entrega en el registro y en el login. En `autorizar()` verifica el token recibido, recarga el usuario desde MongoDB y comprueba que siga `activo`. En `refrescar()` vuelve a firmar el mismo payload para extender la sesión. |
| `backend/src/auth/auth.controller.ts` | Expone los cuatro endpoints que manejan el token: `POST /auth/registro` y `POST /auth/login` lo devuelven, mientras que `POST /auth/autorizar` y `POST /auth/refrescar` lo reciben en el header `Authorization` usando `extraerBearer`. |
| `backend/src/auth/utils/token.util.ts` | Define la forma del payload (`JwtPayload`). `extraerBearer()` valida que el header tenga el formato `Bearer <token>`; `normalizarPayload()` acepta los nombres actuales (`uuid`, `rol`) y los antiguos (`sub`, `perfil`), y rechaza tokens incompletos. |
| `backend/src/auth/guards/jwt-auth.guard.ts` | Se coloca en las rutas protegidas. Extrae el token, lo verifica con `JwtService.verify`, normaliza los claims y guarda en `request.user` un objeto con `userId`, `nombreUsuario`, `correo` y `perfil`. Si falla, lanza `UnauthorizedException`. |
| `backend/src/auth/guards/admin.guard.ts` | Se usa después del guard JWT. Revisa que `request.user.perfil` sea `administrador`; si no, lanza `ForbiddenException`. Es el que impide que un usuario normal acceda a estadísticas o administración de usuarios. |
| `backend/src/auth/decorators/get-user.decorator.ts` | Decorador `@GetUser()` que permite a los controladores leer el usuario autenticado que dejó `JwtAuthGuard` en `request.user`, sin volver a decodificar el token. |
| `backend/src/auth/interfaces/auth-user.interface.ts` | Define la interfaz `AuthUser` (`userId`, `nombreUsuario`, `correo`, `perfil`) para que el usuario del token tenga un tipo claro en todo el backend. |
| `backend/src/auth/dto/login.dto.ts` | Valida los datos de entrada del login (`identificador` y `password` no vacíos) antes de intentar emitir un token. |
| `backend/src/auth/dto/registro.dto.ts` | Reutiliza `CreateUserDto` para validar los datos del registro que terminarán generando el token. |
| `backend/src/auth/auth.service.spec.ts` | Prueba que el payload se firme correctamente, que la autorización acepte tokens con claims antiguos, que rechace usuarios inexistentes y que el refresh devuelva un token válido. |
| `backend/src/auth/utils/token.util.spec.ts` | Prueba la extracción del header `Bearer` y la normalización entre claims nuevos y viejos. |

## Frontend: qué hace cada archivo donde se implementa JWT

| Archivo | Qué hace con JWT |
| --- | --- |
| `frontend/src/app/app.config.ts` | Registra `provideHttpClient(withInterceptors([authInterceptor]))`, que es lo que permite que el token se agregue automáticamente a todas las peticiones HTTP. |
| `frontend/src/app/app.ts` | Componente raíz: al iniciar la app llama a `auth.inicializar()` para validar el token guardado antes de mostrar las pantallas. |
| `frontend/src/app/core/services/auth.service.ts` | Es el dueño del token en el cliente. En `login()` y `registro()` guarda el token (`rs_token`) y el usuario (`rs_usuario`) en `localStorage` y actualiza las signals `currentUser`, `isLoggedIn` e `isAdmin`. `inicializar()` llama a `autorizar()` para validar el token al recargar la página; `autorizar()` y `refrescar()` tienen fallback si el backend responde `404`; `getToken()` devuelve el token para el interceptor; `logout()` borra token, usuario y temporizadores. |
| `frontend/src/app/core/interceptors/auth.interceptor.ts` | Toma el token con `auth.getToken()` y clona cada petición agregando el header `Authorization: Bearer <token>`. Si el backend responde `401` y no es login/registro, cierra la sesión y navega a `/login` (salvo que se esté inicializando). |
| `frontend/src/app/core/guards/auth.guard.ts` | Espera a que termine la validación del token y, si no hay usuario autenticado, redirige a `/login`. |
| `frontend/src/app/core/guards/admin.guard.ts` | Usa `auth.isAdmin()` (calculado desde el perfil del usuario del token) para permitir solo rutas de administrador; si no, redirige al feed. |
| `frontend/src/app/core/guards/guest.guard.ts` | Usa `auth.isLoggedIn()` para impedir que un usuario con token válido vuelva a `/login` o `/registro`. |
| `frontend/src/app/shared/directives/solo-admin.directive.ts` | Directiva `*appSoloAdmin`: reacciona a `auth.isAdmin()` y crea o destruye elementos de la UI según el rol que viene del token. |
| `frontend/src/app/core/services/session.service.ts` | Controla los tiempos de la sesión JWT: avisa a los 10 minutos de actividad y, si el usuario no la extiende, marca la expiración 5 minutos después (total 15 minutos, igual al `expiresIn` del backend). |
| `frontend/src/app/core/services/session-expiry.service.ts` | Escucha el aviso de `SessionService`, muestra el diálogo “¿Extender sesión?” y, si se acepta, llama a `auth.refrescar()` para obtener un token nuevo; si se rechaza, deja que la sesión expire. |
| `frontend/src/app/core/models/auth-response.model.ts` | Define las interfaces `AuthResponse` (token + usuario, usadas en login y registro) y `AutorizarResponse` (claims del token + usuario). |
| `frontend/src/app/core/services/auth.service.spec.ts` | Prueba los fallbacks de `autorizar()` y `refrescar()` ante `404` y el cierre de sesión cuando `autorizar()` responde `401`. |
| `frontend/src/app/core/services/session.service.spec.ts` | Prueba con reloj falso los temporizadores de aviso y expiración de la sesión. |

---

# 7. PWA

La funcionalidad PWA está implementada en el **frontend**, en estos archivos:

| Archivo | Qué hace |
| --- | --- |
| `frontend/angular.json` | Habilita el service worker para el build de producción. |
| `frontend/ngsw-config.json` | Define qué se guarda en caché: shell de la app (HTML, JS, CSS, manifest) y recursos diferidos como imágenes y fuentes. |
| `frontend/src/app/app.config.ts` | Registra `provideServiceWorker('ngsw-worker.js', { enabled: !isDevMode(), registrationStrategy: 'registerWhenStable:30000' })`. |
| `frontend/public/manifest.webmanifest` | Define nombre, colores, `display: standalone`, `start_url` e iconos de la app instalable. |
| `frontend/public/icons/icon-192x192.png` y `icon-512x512.png` | Iconos de la PWA. |
| `frontend/src/index.html` | Enlaza el manifest y define `theme-color`. |
| `frontend/vercel.json` | Rewrites para que las rutas SPA funcionen al recargar. |

---

# 8. Pipes propias

Están en la carpeta **`frontend/src/app/shared/pipes/`**. En el backend no hay pipes propias: se usa la `ValidationPipe` estándar de NestJS en `backend/src/main.ts`.

| Archivo | Nombre del pipe | Qué hace |
| --- | --- | --- |
| `truncar-texto.pipe.ts` | `truncarTexto` | Corta un texto a 120 caracteres por defecto y agrega `...` si es más largo. Se usa en las tarjetas de publicaciones. |
| `tiempo-relativo.pipe.ts` | `tiempoRelativo` | Convierte una fecha en texto relativo: “hace un momento”, “hace X min”, “hace X h”, “hace X día/s” o la fecha local si pasó una semana. |
| `estado-usuario.pipe.ts` | `estadoUsuario` | Muestra `Activo` o `Deshabilitado` según el campo `activo` del usuario. Se usa en la tabla de administración. |

---

# 9. Directivas propias

Están en la carpeta **`frontend/src/app/shared/directives/`**.

| Archivo | Selector | Qué hace |
| --- | --- | --- |
| `solo-admin.directive.ts` | `[appSoloAdmin]` | Directiva estructural: crea o destruye el contenido del template según `auth.isAdmin()`. Se usa en la barra de navegación para mostrar enlaces de administrador. |
| `resaltar-estado.directive.ts` | Directiva de atributo para filas | Resalta con un color rojo tenue las filas de usuarios deshabilitados en el dashboard. |
| `imagen-fallback.directive.ts` | Directiva para `<img>` | Si la imagen falla al cargar, la reemplaza por una imagen SVG “Sin imagen”. |

---

# 10. Gráficos de estadísticas (solo admin)

La funcionalidad está integrada entre frontend y backend:

| Parte | Ubicación | Qué hace |
| --- | --- | --- |
| Librería | `frontend/src/app/app.config.ts` | Registra **Chart.js** mediante `provideCharts(withDefaultRegisterables())`. El paquete `ng2-charts` se declara en `frontend/package.json`. |
| Componente de gráficos | `frontend/src/app/features/dashboard/estadisticas/estadisticas.component.ts` + `.html` + `.css` | Usa `BaseChartDirective` con tres `<canvas baseChart>`: **barra** (publicaciones por usuario), **línea** (comentarios por día) y **dona** (comentarios por publicación). Filtra por `fechaInicio`/`fechaFin` y construye los `ChartData`. |
| Cliente HTTP | `frontend/src/app/core/services/stats.service.ts` | Llama a los tres `GET /estadisticas/...` con `HttpParams`. |
| Datos | `backend/src/stats/stats.service.ts` | Realiza las agregaciones en MongoDB. |
| Endpoint | `backend/src/stats/stats.controller.ts` | Protegido con `JwtAuthGuard` + `AdminGuard`. |
| Restricción de acceso | `frontend/src/app/app.routes.ts` y `frontend/src/app/core/guards/admin.guard.ts` | Solo usuarios con perfil `administrador` pueden abrir la pantalla. |

---

# 11. Rutas URL del frontend

Todas las rutas de la aplicación están definidas en `frontend/src/app/app.routes.ts`. Se escriben como rutas relativas (por ejemplo `/publicaciones`); el host depende de dónde se ejecute el frontend. Todas las pantallas se cargan de forma diferida (`loadComponent`), salvo el componente raíz.

| Ruta URL | Guardias / quién puede entrar | Archivo que se carga | Funcionalidad y archivos/endpoints a los que se conecta |
| --- | --- | --- | --- |
| `/` | Sin guardia; es un redirect | No carga componente, redirige a `/publicaciones` (`app.routes.ts`) | Al abrir la raíz, Angular navega automáticamente al feed. |
| `/login` | `guestGuard`: solo usuarios **no** logueados | `frontend/src/app/features/auth/login/login.component.ts` (con `.html` y `.css`) | Formulario de identificador y contraseña. Llama a `AuthService.login()` (`frontend/src/app/core/services/auth.service.ts`) → `POST /auth/login`. Guarda el JWT en `localStorage` y navega a `/publicaciones`. Tiene enlace a `/registro`. Usa `passwordValidator` y `NotificationService`. |
| `/registro` | `guestGuard`: solo usuarios **no** logueados | `frontend/src/app/features/auth/registro/registro.component.ts` (con `.html` y `.css`) | Formulario completo de alta de cuenta con foto opcional. Construye `FormData` y llama a `AuthService.registro()` → `POST /auth/registro`. Valida contraseñas con `passwordValidator` y `passwordsCoinciden`; al éxito navega a `/publicaciones`. |
| `/publicaciones` | `authGuard`: cualquier usuario autenticado | `frontend/src/app/features/publicaciones/publicaciones.component.ts` (con `.html` y `.css`) | **Feed principal.** Llama a `PostService.listar()` → `GET /publicaciones?sort=&offset=&limit=` para ordenar por `fecha`/`likes` y paginar. Abre el diálogo `publicacion-form-dialog/` → `POST /publicaciones`. Cada tarjeta usa `publicacion-card/`: like (`POST /publicaciones/:id/like`), unlike (`DELETE /publicaciones/:id/like`), comentario rápido (`POST /publicaciones/:id/comentarios`) y borrar (`DELETE /publicaciones/:id`, solo autor o admin). Usa `NotificationService`, pipes y directivas propias. |
| `/publicacion/:id` | `authGuard`: cualquier usuario autenticado | `frontend/src/app/features/publicaciones/publicacion-detalle/publicacion-detalle.component.ts` (con `.html` y `.css`) | **Detalle de una publicación.** Lee el parámetro `:id` con `ActivatedRoute` y carga con `forkJoin`: `PostService.obtener()` → `GET /publicaciones/:id` y `PostService.listarComentarios()` → `GET /publicaciones/:id/comentarios`. Permite “Cargar más” comentarios, agregar (`POST`) y editar los propios (`PUT /publicaciones/:pubId/comentarios/:commentId`). El botón “Volver” navega a `/publicaciones`. |
| `/mi-perfil` | `authGuard`: cualquier usuario autenticado | `frontend/src/app/features/mi-perfil/mi-perfil.component.ts` (con `.html` y `.css`) | **Perfil del usuario logueado.** Toma `auth.currentUser`, refresca los datos con `UserService.obtener()` → `GET /usuarios/:id` y lista sus 3 últimas publicaciones con `PostService.listar({ userId, limit: 3 })` → `GET /publicaciones`. Abre `perfil-form-dialog/` → `PATCH /usuarios/:id` con `FormData` (datos e imagen) y actualiza la sesión con `auth.updateCurrentUser()`. |
| `/dashboard/usuarios` | `authGuard` + `adminGuard`: **solo administradores** | `frontend/src/app/features/dashboard/usuarios/usuarios.component.ts` (con `.html` y `.css`) | **Administración de usuarios.** `UserService.listar()` → `GET /usuarios`; alta con perfil elegido e imagen → `POST /usuarios`; baja lógica → `DELETE /usuarios/:id`; reactivación → `POST /usuarios/:id/habilitar`. Usa `ConfirmService`, `passwordValidator`, `passwordsCoinciden`, `EstadoUsuarioPipe`, `ResaltarEstadoDirective`, `ImagenFallbackDirective` y `NotificationService`. |
| `/dashboard/estadisticas` | `authGuard` + `adminGuard`: **solo administradores** | `frontend/src/app/features/dashboard/estadisticas/estadisticas.component.ts` (con `.html` y `.css`) | **Estadísticas con gráficos.** Filtra por `fechaInicio`/`fechaFin` y llama con `forkJoin` a `StatsService`: `GET /estadisticas/publicaciones-por-usuario`, `GET /estadisticas/comentarios-por-periodo` y `GET /estadisticas/comentarios-por-publicacion`. Muestra gráficos de barra, línea y dona con **Chart.js / ng2-charts**. |
| `/**` (comodín) | Sin guardia | No carga componente | Cualquier URL no reconocida redirige a `/publicaciones`. Por eso no existe una ruta `/dashboard` suelta: solo `/dashboard/usuarios` y `/dashboard/estadisticas`. |

El archivo `frontend/src/app/app.routes.ts` es el que decide, para cada URL, qué guardia se aplica y qué componente se importa. Los archivos `app.html` y `app.ts` son los que contienen los enlaces de navegación a `/publicaciones`, `/mi-perfil`, `/dashboard/usuarios`, `/dashboard/estadisticas` y la acción de cerrar sesión.

---

# 12. Observaciones útiles

- Las bajas de usuarios y publicaciones son **lógicas**: cambian `activo` a `false`, no se borran de MongoDB.
- El detalle de una publicación no trae los comentarios incrustados: los carga aparte con paginación.
- `JWT_EXPIRES_IN` aparece en `.env`, pero el módulo de autenticación fija `expiresIn: '15m'`; los tiempos del frontend (10 minutos de aviso + 5 minutos) coinciden con esa duración.
- `backend/.env` contiene credenciales reales. Está ignorado por Git, pero conviene no compartirlo y rotar los valores si estuvieron expuestos.
- `frontend/src/app/shared/session-expiry-dialog/` está vacío: el aviso de sesión usa el diálogo de confirmación genérico de `shared/confirm-dialog/`.

---

# 13. Sprint 5 — Perfiles públicos, scroll infinito y estadísticas

Esta sección documenta la última entrega. **Actualiza lo que decían las secciones 4, 5, 10 y 11**: `/mi-perfil` ahora redirige a `/perfil/:id`, las estadísticas son visibles para cualquier usuario autenticado (dos gráficos siguen siendo de administrador) y los gráficos son otros.

## Qué se hizo

1. **Perfil público con tracking de visitas.** `GET /usuarios/:id` devuelve `{ usuario, publicaciones }` con las **3 últimas publicaciones activas**. Cuando un usuario autenticado consulta el perfil de otro, se guarda una visita con `visitorId`, `visitedUserId` y `timestamp`; las autovisitas no se registran.
2. **Scroll infinito.** El feed reemplazó `<mat-paginator>` por un sentinel observado con `IntersectionObserver` nativo: carga tandas de 10 con `offset`, concatena resultados, muestra spinner mientras carga más y un mensaje cuando no hay más.
3. **Registro de eventos y estadísticas.** Se persiste cada login exitoso, cada like nace con `createdAt` en una colección paralela y existen tres nuevos endpoints de agregación: ingresos por usuario, visitas a mi perfil y likes otorgados por día.
4. **Navegación a perfiles.** Autor, comentaristas y usuarios de la tabla admin son enlaces a `/perfil/:id`. La vista de perfil es única para propio/ajeno: muestra editar solo al dueño y mantiene la baja lógica de publicaciones para administradores.
5. **Dashboard actualizado.** Los tres gráficos anteriores se reemplazaron por: barras de ingresos por usuario, línea de visitas a mi perfil y línea/área de likes por día, con filtro de fechas, loading y estados vacíos.

## Archivos del backend y su nueva funcionalidad

| Archivo | Cambio / nueva funcionalidad |
| --- | --- |
| `backend/src/auth/schemas/ingreso.schema.ts` (**nuevo**) | Esquema `Ingreso` con `usuario` y `createdAt` automático; índice por usuario/fecha. |
| `backend/src/auth/auth.module.ts` | Registra el modelo `Ingreso` con `MongooseModule.forFeature`. |
| `backend/src/auth/auth.service.ts` | Tras un `bcrypt.compare` exitoso en `login()` crea el evento de ingreso. No registra fallos de login, registro, autorización ni refresh. |
| `backend/src/auth/auth.service.spec.ts` | Agrega el mock del modelo de ingresos y pruebas de logging en login correcto e incorrecto. |
| `backend/src/users/schemas/visita.schema.ts` (**nuevo**) | Esquema `Visita` con `visitorId`, `visitedUserId`, `timestamp` e índice por usuario visitado/fecha. |
| `backend/src/users/users.module.ts` | Registra los modelos `Post` y `Visita` además de `User`. |
| `backend/src/users/users.service.ts` | Nuevo `obtenerPerfil(id, currentUserId)`: valida el usuario, registra la visita ajena y consulta hasta 3 publicaciones activas ordenadas por fecha. |
| `backend/src/users/users.service.spec.ts` (**nuevo**) | Prueba registro de visita ajena, ausencia de autovisitas y las 3 publicaciones devueltas. |
| `backend/src/users/users.controller.ts` | `GET /usuarios/:id` pasa `@GetUser()` al servicio y devuelve el perfil completo con publicaciones. |
| `backend/src/posts/schemas/like.schema.ts` (**nuevo**) | Esquema `Like` con `usuario`, `publicacion`, `activo` y `createdAt`; índices por fecha y por usuario/publicación/estado. |
| `backend/src/posts/posts.module.ts` | Registra el modelo `Like`. |
| `backend/src/posts/posts.service.ts` | `findAll()` pagina en base de datos (`countDocuments` + `skip`/`limit`), agrega `hasMore`/`totalPages` y mantiene `activo: true`; el orden por likes usa agregación paginada. `like()` crea el evento con fecha; `unlike()` lo marca `activo: false`. |
| `backend/src/posts/dto/query-posts.dto.ts` | Nuevo parámetro opcional `page` (>= 1) con precedencia sobre `offset`. |
| `backend/src/posts/schemas/post.schema.ts` | Índices `{ activo, createdAt }` y `{ autor, activo, createdAt }`. `meGusta` se conserva sin cambios. |
| `backend/src/posts/posts.comments.spec.ts` | Actualiza los mocks por el modelo `Like` y prueba el registro/desactivación de likes. |
| `backend/src/posts/posts.pagination.spec.ts` (**nuevo**) | Prueba `hasMore`, `totalPages`, `skip`/`limit` y la rama de orden por likes. |
| `backend/src/stats/stats.controller.ts` | Mantiene los 3 endpoints anteriores (admin) y agrega `GET /estadisticas/ingresos-por-usuario`, `/visitas-a-mi-perfil` (solo JWT, filtrado por el usuario logueado) y `/me-gusta-por-dia`. |
| `backend/src/stats/stats.service.ts` | Tres agregaciones nuevas con el helper `rango()`: ingresos agrupados por usuario, visitas agrupadas por día excluyendo autovisitas y likes agrupados por `YYYY-MM-DD`. |
| `backend/src/stats/stats.module.ts` | Registra los modelos `Ingreso`, `Visita` y `Like` además de `Post`/`User`. |
| `backend/src/stats/stats.service.spec.ts` (**nuevo**) | Prueba las tres agregaciones, incluida la exclusión de autovisitas. |

## Archivos del frontend y su nueva funcionalidad

| Archivo | Cambio / nueva funcionalidad |
| --- | --- |
| `frontend/src/app/core/models/perfil.model.ts` (**nuevo**) | Interfaz `PerfilPublicoResponse` (`usuario` + `publicaciones`). |
| `frontend/src/app/core/models/post.model.ts` | `PostListResponse` incorpora `hasMore` y `totalPages` (y `page` opcional). |
| `frontend/src/app/core/models/stats.model.ts` | Nuevas interfaces `IngresosPorUsuarioStat` y `ConteoPorFechaStat`. |
| `frontend/src/app/core/services/user.service.ts` | Método `obtenerPerfil(id)` para el nuevo contrato de perfil; se retiró el antiguo `obtener(id)` que esperaba un `User` suelto. |
| `frontend/src/app/core/services/post.service.ts` | `PostQuery` acepta `page` y `listar()` lo envía como query param. |
| `frontend/src/app/core/services/stats.service.ts` | Tres métodos HTTP nuevos para ingresos, visitas y likes por día. |
| `frontend/src/app/core/guards/mi-perfil-redirect.guard.ts` (**nuevo**) | Redirige `/mi-perfil` a `/perfil/<id del usuario logueado>`. |
| `frontend/src/app/app.routes.ts` | Nueva ruta `perfil/:id` con `authGuard`; `/mi-perfil` usa el guard de redirección; `/dashboard/estadisticas` ya no exige `adminGuard`. |
| `frontend/src/app/app.html` | Enlaces del toolbar y menú apuntan a `/perfil/:id`; “Estadísticas” visible para todos los usuarios autenticados y “Usuarios” solo para admin. |
| `frontend/src/app/features/perfil/perfil.component.ts` + `.html` + `.css` (**nuevos**) | Perfil unificado propio/ajeno: datos públicos, últimas 3 publicaciones con `app-publicacion-card`, botón “Editar perfil” solo si es el dueño, correo visible solo en perfil propio, baja lógica admin sobre publicaciones ajenas, spinner y estado vacío. |
| `frontend/src/app/features/publicaciones/publicaciones.component.ts` + `.html` + `.css` | Sin paginador: `IntersectionObserver`, `cargandoMas`, `hasMore`, concatenación de tandas, spinner al final y mensaje “No hay más publicaciones”. Tras cada tanda vuelve a comprobar si el sentinel sigue visible para seguir cargando. |
| `frontend/src/app/features/mi-perfil/mi-perfil.component.ts` | Aunque la ruta `/mi-perfil` ahora redirige al perfil unificado, se actualizó para usar `obtenerPerfil()` y leer `respuesta.usuario`, evitando que quede un consumidor roto del contrato anterior. |
| `frontend/src/app/features/publicaciones/publicacion-card/publicacion-card.component.ts` + `.html` + `.css` | Avatar y nombre del autor enlazados a `/perfil/:id`; nombre de cada comentarista también enlazado. |
| `frontend/src/app/features/publicaciones/publicacion-detalle/publicacion-detalle.component.ts` + `.html` + `.css` | Importa `RouterLink` y enlaza los nombres de los comentaristas en el detalle. |
| `frontend/src/app/features/dashboard/usuarios/usuarios.component.ts` + `.html` + `.css` | Avatar y nombre de cada fila enlazados al perfil del usuario. |
| `frontend/src/app/features/dashboard/estadisticas/estadisticas.component.ts` + `.html` + `.css` | Tres gráficos nuevos (barras de ingresos, línea de visitas, línea de likes), `forkJoin` para admin y una sola petición para usuarios normales; títulos, escalas, loading y estados vacíos. Las dos métricas globales muestran “Disponible para administradores” a usuarios normales. |
| `frontend/package-lock.json` | Se completó el lockfile con el `vitest` ya declarado en `package.json`, necesario para ejecutar `ng test`. |

## Verificación

- Backend: `npm run build` y `npm run lint` sin errores; `npm test` → 7 archivos y 24 pruebas OK.
- Frontend: `npm run build` OK (solo el aviso de presupuesto de bundle ya existente) y `npm test` → 4 archivos y 11 pruebas OK.

## Decisiones y observaciones del Sprint 5

- Los likes se guardan en una colección `Like` paralela; `Post.meGusta` sigue siendo `ObjectId[]` para no romper el feed ni requerir migración de datos.
- “Me gusta otorgados por día” cuenta todos los likes creados por `createdAt`, incluso los que luego se dieron de baja (`activo: false`).
- No hay migraciones: los índices se declaran en los esquemas de Mongoose y los documentos antiguos no se transforman.
- `GET /estadisticas/visitas-a-mi-perfil` usa `JwtAuthGuard`; los otros dos endpoints nuevos y los tres anteriores siguen con `AdminGuard`.
- `frontend/src/environments/environment.ts` sigue apuntando a la API de producción; para probar en local hay que parametrizar esa URL.
