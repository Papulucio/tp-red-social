/**
 * Archivo: core/models/auth-response.model.ts
 * Propósito: tipa las respuestas de los endpoints de autenticación.
 * Miembros y comunicación:
 *  - AuthResponse
 *  - AutorizarResponse
 * Se comunica con: auth.service.ts, que usa AuthResponse en login/registro y AutorizarResponse en autorizar.
 */
import { Perfil, User } from './user.model';

// Respuesta de login y registro; usada en auth.service.ts:90 y :62.
export interface AuthResponse { // respuesta con usuario y token
  usuario: User; // usuario autenticado; extra?do de frontend/src/app/core/models/user.model.ts:13 (S1)
  token: string; // token de sesión (S1)
} // cierra la interfaz

// Respuesta de /autorizar; usada en auth.service.ts:125.
export interface AutorizarResponse { // respuesta del endpoint de autorización
  uuid: string; // identificador del usuario (S1)
  correo: string; // correo del usuario (S1)
  nombreUsuario: string; // nombre de usuario (S1)
  rol: Perfil; // rol o perfil; extra?do de frontend/src/app/core/models/user.model.ts:10 (S1)
  usuario: User; // datos del usuario; extra?do de frontend/src/app/core/models/user.model.ts:13 (S1)
} // cierra la interfaz
