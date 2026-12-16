/**
 * Archivo: core/guards/auth.guard.ts
 * Propósito: permite el acceso solo a usuarios con sesión iniciada. (S3)
 * Miembros y comunicación:
 *  - authGuard
 * Se comunica con: app.routes.ts en varias rutas protegidas y con AuthService para conocer el estado de sesión.
 */
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs';
import { AuthService } from '../services/auth.service';

// Guard funcional de sesión; usado en las rutas protegidas de app.routes.ts. ((S3))
export const authGuard: CanActivateFn = () => { // guard que exige sesión iniciada
  const auth = inject(AuthService); // inyecta AuthService; extra?do de frontend/src/app/core/services/auth.service.ts:46
  const router = inject(Router); // inyecta Router

  return auth.cuandoInicializado$.pipe( // espera a que la sesión esté inicializada
    map(() => (auth.isLoggedIn() ? true : router.createUrlTree(['/login']))), // si hay sesión permite, si no redirige al login
  ); // cierra el pipe
}; // cierra el guard
