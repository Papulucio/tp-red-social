# Especificaciones de Desarrollo: Nuevas Funcionalidades (Front & Back)

Actúa como un desarrollador Full Stack Senior. Tu objetivo es implementar las siguientes mejoras y nuevas funcionalidades en este repositorio, respetando la arquitectura actual, las convenciones de código, los estilos y las librerías ya instaladas en el proyecto.

Antes de escribir código, analiza la estructura del proyecto (modelos/esquemas de base de datos, rutas del backend, componentes del frontend y manejo de estado/autenticación) para integrar los cambios de manera nativa y sin romper funcionalidades existentes.

---

## 1. Requisitos de Backend (API & Base de Datos)

Realiza las modificaciones necesarias en los modelos, controladores y rutas para soportar las siguientes operaciones:

### A. Perfil Público de Usuario
- **Endpoint:** Crear o actualizar el endpoint para obtener el perfil de un usuario específico por su ID (ej. `GET /api/users/:id` o similar según la convención del proyecto).
- **Datos a devolver:** Información pública del usuario (nombre, foto de perfil, biografía/datos relevantes) y sus **últimas 3 publicaciones** activas (ordenadas de más reciente a más antigua).
- **Tracking de visitas:** Cada vez que un usuario autenticado consulte el perfil de **otro usuario** (es decir, `req.user.id !== targetUser.id`), se debe registrar una visita en la base de datos (asegúrate de crear el modelo/tabla o campo necesario con `visitorId`, `visitedUserId` y `timestamp`). **No** registrar visita si el usuario está viendo su propio perfil.

### B. Scroll Infinito (Paginación basada en cursor o página)
- **Endpoint de publicaciones:** Asegurar que el endpoint que lista las publicaciones soporte paginación eficiente (ej. `?page=1&limit=10` o mediante cursores) y devuelva metadatos claros para el frontend (como `hasMore` o `totalPages`) para saber cuándo detener las peticiones.
- Filtrar para que no se muestren publicaciones con baja lógica (soft-delete), a menos que el rol del usuario requiera verlas en contextos específicos.

### C. Registro de Eventos para Estadísticas
- **Ingresos (Logins):** Modificar el controlador de inicio de sesión (`login`) para registrar cada ingreso exitoso vinculado al usuario y la fecha/hora exacta.
- **Me gusta (Likes):** Asegurar que la entidad/tabla de "Me gusta" almacene la fecha de creación (`createdAt`) para poder agruparlos por día.

### D. Endpoints de Estadísticas (Dashboard)
Crear los endpoints necesarios (protegidos por autenticación) para alimentar los gráficos del dashboard:
1. **Ingresos por usuario:** Cantidad total de inicios de sesión agrupados por usuario.
2. **Visitas a mi perfil:** Cantidad de visitas recibidas en el perfil del usuario autenticado (excluyendo autovisitas), idealmente agrupadas por fecha o totalizadas según convenga para el gráfico.
3. **Me gusta otorgados por día:** Cantidad de "me gusta" realizados (o recibidos, verificar contexto de la app; priorizar los otorgados por día agrupados por fecha `YYYY-MM-DD`).

---

## 2. Requisitos de Frontend (UI & UX)

### A. Pantalla de Perfil (`/profile/:id` o similar)
- **Navegación interactiva:** En el feed de publicaciones, comentarios o listas de usuarios, haz que el **nombre** y la **foto de perfil** de cualquier usuario sean clickeables y redirijan a su vista de perfil (`/profile/:userId`).
- **Vista de Perfil Ajeno:**
  - Mostrar los datos del usuario seleccionado.
  - Renderizar únicamente sus **últimas 3 publicaciones**.
  - Ocultar botones de edición de perfil si el perfil no pertenece al usuario logueado.
- **Permisos de Administrador:** Mantener visible y funcional la opción de **baja lógica de publicaciones** (soft-delete) cuando el usuario autenticado tenga rol de `admin`, permitiéndole dar de baja publicaciones directamente desde el perfil de cualquier usuario.

### B. Pantalla de Publicaciones (Scroll Infinito)
- **Eliminar paginación tradicional:** Quitar los botones de "Anterior / Siguiente" o números de página.
- **Implementar Scroll Infinito:** Utilizar `IntersectionObserver` (o una librería ya presente en el `package.json`) para detectar cuando el usuario llega al final de la lista de publicaciones.
- Al llegar al final, disparar automáticamente la carga de la siguiente tanda de publicaciones y concatenarlas a la lista actual.
- Mostrar un indicador de carga (spinner/skeleton) mientras se obtienen nuevos datos y un mensaje sutil cuando no haya más publicaciones por cargar.

### C. Página Dashboard / Estadísticas (`/dashboard` o `/estadisticas`)
- Si ya existe una librería de gráficos en el proyecto (ej. `Chart.js`, `Recharts`, `ApexCharts`), utilízala. Si no existe ninguna, instala una ligera y compatible (como `recharts` o `chart.js` + `react-chartjs-2`).
- Implementar 3 gráficos claros, responsivos y con etiquetas legibles:
  1. **Gráfico de Barras:** Cantidad de ingresos (logins) por usuario.
  2. **Gráfico de Líneas o Barras:** Cantidad de visitas a mi perfil (excluyendo visitas propias).
  3. **Gráfico de Líneas o Área:** Cantidad de "me gusta" otorgados por día.
- Manejar estados de carga (loading) y estados vacíos (cuando aún no hay datos suficientes para graficar).

---

## 3. Instrucciones de Ejecución y Validación

1. **Inspección inicial:** Revisa `package.json`, la configuración de la base de datos/ORM y la estructura de carpetas antes de comenzar.
2. **Migraciones / Modelos:** Si usas un ORM (Prisma, Sequelize, Mongoose, TypeORM, etc.), actualiza los esquemas y ejecuta las migraciones correspondientes sin borrar datos existentes si es posible.
3. **Código limpio:** Mantén el tipado (si es TypeScript), maneja errores con `try/catch` y códigos de estado HTTP adecuados (`200`, `201`, `403`, `404`, `500`).
4. **Verificación:** Al finalizar, asegúrate de que tanto el servidor backend como el cliente frontend compilen e inicien sin errores de sintaxis ni de dependencias.