/**
 * Archivo: environments/environment.ts
 * Propósito: centraliza la configuración de entorno, en especial la URL base del backend. (S1)
 * Miembros y comunicación:
 *  - environment
 * Se comunica con: todos los servicios de core que construyen sus URLs (auth, user, post, stats) y la utilidad asset-url.
 */
// Objeto de entorno; importado por los servicios de core y asset-url.ts.
export const environment = { // configuración del entorno de producción
  production: true, // marca la compilación como producción (S1)
  apiUrl: 'https://tp-red-social.onrender.com', // URL base del backend desplegado (S1)
}; // cierra el objeto
