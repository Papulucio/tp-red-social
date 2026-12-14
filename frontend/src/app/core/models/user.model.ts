/**
 * Archivo: core/models/user.model.ts
 * Propósito: define el tipo de perfil y la forma de un usuario de la red social.
 * Miembros y comunicación:
 *  - Perfil
 *  - User
 * Se comunica con: auth.service.ts, user.service.ts y todos los componentes que muestran o editan usuarios.
 */
// Tipo de perfil posible; usado en User y en AuthService.
export type Perfil = 'usuario' | 'administrador'; // perfiles válidos

// Usuario de la red social; usado por los servicios y componentes.
export interface User { // usuario de la red social
  _id: string; // identificador
  nombre: string; // nombre
  apellido: string; // apellido
  correo: string; // correo
  nombreUsuario: string; // nombre de usuario
  fechaNacimiento: string; // fecha de nacimiento
  descripcion: string; // descripción
  imagenPerfil: string; // imagen de perfil
  perfil: Perfil; // perfil o rol
  activo?: boolean; // si la cuenta está activa
  createdAt?: string; // fecha de creación
  updatedAt?: string; // fecha de actualización
} // cierra la interfaz
