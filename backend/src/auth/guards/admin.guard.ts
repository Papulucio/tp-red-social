/**
 * Archivo: auth/guards/admin.guard.ts
 * Propósito: guard que restringe el acceso solo a usuarios con perfil administrador.
 * Miembros y comunicación:
 *  - canActivate
 * Se comunica con: users.controller.ts:50, 54, 89 y 97 y stats.controller.ts:29, 21, 27 y 33, que lo usan con @UseGuards(AdminGuard); lee AuthUser y Perfil.
 */
import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import type { Request } from 'express';
import type { AuthUser } from '../interfaces/auth-user.interface.js';
import { Perfil } from '../../users/schemas/user.schema.js';

@Injectable() // @Injectable permite que Nest inyecte esta clase
// Clase guard; usada en users.controller.ts:50, 54, 89 y 97, y en stats.controller.ts:29, 21, 27 y 33.
export class AdminGuard implements CanActivate { // implementa CanActivate para autorizar rutas
  // Método que decide si la request puede continuar; Nest lo invoca en las rutas protegidas.
  canActivate(context: ExecutionContext): boolean { // recibe el contexto de ejecución y devuelve si permite el paso (S4)
    const request = context.switchToHttp().getRequest<Request & { user?: AuthUser }>(); // obtiene el request tipado con un posible user; extra?do de backend/src/auth/interfaces/auth-user.interface.ts:9
    const user = request.user; // lee el usuario adjuntado por JwtAuthGuard

    if (!user || user.perfil !== Perfil.ADMINISTRADOR) { // si no hay usuario o su perfil no es administrador; extra?do de backend/src/users/schemas/user.schema.ts:17
      throw new ForbiddenException( // lanza error 403
        'Acceso restringido a administradores', // mensaje de acceso restringido
      ); // cierra la excepción
    } // cierra el if

    return true; // permite el paso
  } // cierra canActivate
} // cierra la clase
