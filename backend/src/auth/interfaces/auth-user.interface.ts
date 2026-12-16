/**
 * Archivo: auth/interfaces/auth-user.interface.ts
 * Propósito: define la forma del usuario autenticado que viaja en el request.
 * Miembros y comunicación:
 *  - AuthUser
 * Se comunica con: get-user.decorator.ts, jwt-auth.guard.ts, admin.guard.ts, users.controller.ts y posts.controller.ts, que tipan el usuario con AuthUser.
 */
// Interfaz del usuario autenticado; usada en get-user.decorator.ts, jwt-auth.guard.ts, admin.guard.ts, users.controller.ts y posts.controller.ts.
export interface AuthUser { // declara la interfaz AuthUser
  userId: string; // id del usuario (S1)
  nombreUsuario: string; // nombre de usuario (S1)
  correo: string; // correo electrónico (S1)
  perfil: string; // perfil o rol del usuario (S1)
} // cierra la interfaz
