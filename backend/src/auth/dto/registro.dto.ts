/**
 * Archivo: auth/dto/registro.dto.ts
 * Propósito: DTO de registro que reutiliza todas las validaciones de CreateUserDto. (S1)
 * Miembros y comunicación:
 *  - RegistroDto
 * Se comunica con: users/dto/create-user.dto.ts del que hereda; auth.controller.ts:39 que lo recibe; y auth.service.ts:44 que lo consume.
 */
import { CreateUserDto } from '../../users/dto/create-user.dto.js';

// Extiende CreateUserDto; usado en auth.controller.ts:39 y auth.service.ts:44.
export class RegistroDto extends CreateUserDto {} // hereda validaciones y campos de CreateUserDto sin agregar nada; extra?do de backend/src/users/dto/create-user.dto.ts:25 (S1)
