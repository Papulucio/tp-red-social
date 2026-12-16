/**
 * Archivo: auth/utils/token.util.ts
 * Propósito: utilidades para extraer el token Bearer y normalizar el payload JWT.
 * Miembros y comunicación:
 *  - JwtPayload
 *  - PayloadSinNormalizar
 *  - extraerBearer
 *  - normalizarPayload
 * Se comunica con: auth.service.ts, jwt-auth.guard.ts y auth.controller.ts, que usan estas funciones y tipos.
 */
import { UnauthorizedException } from '@nestjs/common';
import type { Perfil } from '../../users/schemas/user.schema.js';

// Tipo del payload JWT normalizado; usado en auth.service.ts:148.
export interface JwtPayload { // interfaz del payload ya normalizado
  uuid: string; // id del usuario (S3)
  correo: string; // correo (S3)
  nombreUsuario: string; // nombre de usuario (S3)
  rol: Perfil; // rol o perfil; extra?do de backend/src/users/schemas/user.schema.ts:17 (S3)
} // cierra la interfaz

// Tipo del payload JWT sin normalizar; usado en jwt-auth.guard.ts:19 y auth.service.ts:151.
export interface PayloadSinNormalizar { // interfaz del payload tal como viene del token
  uuid?: string; // posible uuid (S3)
  sub?: string; // posible campo sub estándar de JWT (S3)
  correo?: string; // posible correo (S3)
  nombreUsuario?: string; // posible nombre de usuario (S3)
  rol?: string | Perfil; // posible rol; extra?do de backend/src/users/schemas/user.schema.ts:17 (S3)
  perfil?: string | Perfil; // posible perfil alternativo; extra?do de backend/src/users/schemas/user.schema.ts:17 (S3)
} // cierra la interfaz

// Función que extrae el token del header; usada en jwt-auth.guard.ts:32 y auth.controller.ts:57 y :51.
export function extraerBearer(header?: string): string { // función que recibe el header Authorization y devuelve el token
  if (!header || !header.startsWith('Bearer ')) { // si no hay header o no empieza con Bearer
    throw new UnauthorizedException('Token de acceso faltante'); // lanza 401 por token faltante
  } // cierra el if

  const token = header.slice(7).trim(); // quita el prefijo Bearer y los espacios
  if (!token) { // si el token quedó vacío
    throw new UnauthorizedException('Token de acceso faltante'); // lanza 401 por token faltante
  } // cierra el if

  return token; // devuelve el token limpio
} // cierra la función

// Función que normaliza el payload; usada en jwt-auth.guard.ts:35 y auth.service.ts:150. ((S3))
export function normalizarPayload(payload: PayloadSinNormalizar): JwtPayload { // función que convierte el payload crudo en JwtPayload
  const uuid = payload.uuid ?? payload.sub; // toma uuid o su alternativa sub
  const rol = payload.rol ?? payload.perfil; // toma rol o su alternativa perfil

  if (!uuid || !rol || !payload.correo || !payload.nombreUsuario) { // si falta uuid, rol, correo o nombreUsuario
    throw new UnauthorizedException('Token inválido o expirado'); // lanza 401 por token inválido
  } // cierra el if

  return { // construye el payload normalizado
    uuid, // uuid resuelto
    correo: payload.correo, // correo
    nombreUsuario: payload.nombreUsuario, // nombre de usuario
    rol: rol as Perfil, // rol casteado a Perfil; extra?do de backend/src/users/schemas/user.schema.ts:17
  }; // cierra el objeto
} // cierra la función
