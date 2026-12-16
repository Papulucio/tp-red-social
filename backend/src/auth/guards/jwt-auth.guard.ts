/**
 * Archivo: auth/guards/jwt-auth.guard.ts
 * Propósito: guard que valida el token JWT Bearer y adjunta el usuario autenticado al request.
 * Miembros y comunicación:
 *  - canActivate
 *  - jwtService
 * Se comunica con: token.util.ts para extraer y normalizar el payload; users.controller.ts:44 y posts.controller.ts:40 lo usan con @UseGuards(JwtAuthGuard); de su resultado depende GetUser.
 */
import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';
import type { AuthUser } from '../interfaces/auth-user.interface.js';
import {
  type PayloadSinNormalizar,
  extraerBearer,
  normalizarPayload,
} from '../utils/token.util.js';

@Injectable() // @Injectable registra la clase como provider
// Clase guard; aplicada en users.controller.ts:44 y posts.controller.ts:40.
export class JwtAuthGuard implements CanActivate { // implementa CanActivate
  constructor(private readonly jwtService: JwtService) {} // recibe JwtService por inyección de dependencias

  // Método que valida el token y carga el usuario en el request.
  canActivate(context: ExecutionContext): boolean { // recibe el contexto y devuelve si permite el paso (S3)
    const request = context.switchToHttp().getRequest<Request>(); // obtiene el request HTTP de Express
    const token = extraerBearer(request.headers.authorization); // extrae el token del header Authorization usando token.util.ts

    try { // intenta validar el token
      const payload = normalizarPayload( // normaliza el payload verificado
        this.jwtService.verify<PayloadSinNormalizar>(token), // verifica firma y expiración con JwtService
      ); // cierra la llamada a normalizarPayload
      const user: AuthUser = { // construye el usuario autenticado a partir del payload; extra?do de backend/src/auth/interfaces/auth-user.interface.ts:9
        userId: payload.uuid, // id del usuario
        nombreUsuario: payload.nombreUsuario, // nombre de usuario
        correo: payload.correo, // correo
        perfil: payload.rol, // perfil o rol
      }; // cierra el objeto user
      (request as Request & { user: AuthUser }).user = user; // adjunta el usuario al request para que GetUser lo lea; extra?do de backend/src/auth/interfaces/auth-user.interface.ts:9
      return true; // permite el paso
    } catch { // si algo falla
      throw new UnauthorizedException('Token inválido o expirado'); // lanza 401 por token inválido o expirado
    } // cierra el catch
  } // cierra canActivate
} // cierra la clase
