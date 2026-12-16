/**
 * Archivo: core/models/user.model.ts
 * Propósito: define el tipo de perfil y la forma de un usuario de la red social. (S1)
 * Miembros y comunicación:
 *  - Perfil
 *  - User
 * Se comunica con: auth.service.ts, user.service.ts y todos los componentes que muestran o editan usuarios.
 */
// Tipo de perfil posible; usado en User y en AuthService.
export type Perfil = 'usuario' | 'administrador'; // perfiles válidos

// Usuario de la red social; usado por los servicios y componentes.
export interface User { // usuario de la red social
  _id: string; // identificador (S1)
  nombre: string; // nombre (S1)
  apellido: string; // apellido (S1)
  correo: string; // correo (S1)
  nombreUsuario: string; // nombre de usuario (S1)
  fechaNacimiento: string; // fecha de nacimiento (S1)
  descripcion: string; // descripción (S1)
  imagenPerfil: string; // imagen de perfil (S1)
  perfil: Perfil; // perfil o rol (S1)
  activo?: boolean; // si la cuenta está activa (S1)
  createdAt?: string; // fecha de creación (S1)
  updatedAt?: string; // fecha de actualización (S1)
} // cierra la interfaz
