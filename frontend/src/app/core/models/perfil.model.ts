/**
 * Archivo: core/models/perfil.model.ts
 * Propósito: tipa la respuesta del perfil público de un usuario con sus publicaciones.
 * Miembros y comunicación:
 *  - PerfilPublicoResponse
 * Se comunica con: user.service.ts:43 (obtenerPerfil) y perfil.component.ts, que lo consume.
 */
import { Post } from './post.model';
import { User } from './user.model';

// Respuesta del perfil público; usada en user.service.ts:43.
export interface PerfilPublicoResponse { // perfil público con usuario y publicaciones
  usuario: User; // usuario del perfil (S5)
  publicaciones: Post[]; // publicaciones del usuario (S5)
} // cierra la interfaz
