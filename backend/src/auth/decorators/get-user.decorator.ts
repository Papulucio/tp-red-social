/**
 * Archivo: auth/decorators/get-user.decorator.ts
 * Propósito: decorador de parámetro que extrae el usuario autenticado del request HTTP. (S1)
 * Miembros y comunicación:
 *  - GetUser
 * Se comunica con: users.controller.ts, posts.controller.ts y stats.controller.ts, que lo usan como @GetUser().
 */
import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { AuthUser } from '../interfaces/auth-user.interface.js';

// Decorador exportado; usado en users.controller.ts:60 y :107, en posts.controller.ts:63, 46, 51, 58, 72, 80, 88, 94, 100, 106, 112, 118, 126 y 136, y en stats.controller.ts:60.
export const GetUser = createParamDecorator( // crea un decorador de parámetro de NestJS (S1)
  (_data: unknown, ctx: ExecutionContext): AuthUser => { // recibe datos no usados y el contexto de ejecución; tipa el retorno como AuthUser; extra?do de backend/src/auth/interfaces/auth-user.interface.ts:9
    const request = ctx.switchToHttp().getRequest(); // obtiene el request HTTP de Express desde el contexto
    return request.user as AuthUser; // devuelve el usuario que JwtAuthGuard adjuntó al request; extra?do de backend/src/auth/interfaces/auth-user.interface.ts:9
  }, // cierra la función del decorador
); // cierra createParamDecorator
