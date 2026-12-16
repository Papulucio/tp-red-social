/**
 * Archivo: core/interceptors/auth.interceptor.ts
 * Propósito: agrega el token Bearer a cada petición y, ante un 401, cierra la sesión y vuelve al login. (S3)
 * Miembros y comunicación:
 *  - authInterceptor
 * Se comunica con: app.config.ts:25, que lo registra; AuthService (para token y logout); Router; y todos los servicios HTTP.
 */
import {
  HttpErrorResponse,
  HttpInterceptorFn,
} from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

// Interceptor HTTP de autenticación; registrado en app.config.ts:25. ((S3))
export const authInterceptor: HttpInterceptorFn = (req, next) => { // interceptor funcional de autenticación
  const auth = inject(AuthService); // inyecta AuthService; extra?do de frontend/src/app/core/services/auth.service.ts:46
  const router = inject(Router); // inyecta Router

  const token = auth.getToken(); // obtiene el token guardado
  const esRutaPublica = // detecta rutas públicas
    req.url.includes('/auth/login') || req.url.includes('/auth/registro'); // login y registro no requieren token

  const peticion = token // si hay token clona la petición
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) // agrega el encabezado Authorization
    : req; // si no hay token deja la petición igual

  return next(peticion).pipe( // pasa la petición y escucha errores
    catchError((error: HttpErrorResponse) => { // captura el error HTTP
      if (error.status === 401 && token && !esRutaPublica) { // si es 401 en ruta protegida y con token
        auth.logout(); // cierra la sesión
        if (!auth.inicializando() && router.url !== '/login') { // si ya inicializó y no está en login
          void router.navigate(['/login']); // navega al login
        } // cierra el if
      } // cierra el if externo
      return throwError(() => error); // repropaga el error
    }), // cierra el catchError
  ); // cierra el pipe
}; // cierra el interceptor
