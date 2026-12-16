/**
 * Archivo: core/guards/guest.guard.ts
 * Propósito: restringe el login y el registro a usuarios sin sesión, enviando a publicaciones a quienes ya la tienen. (S1)
 * Miembros y comunicación:
 *  - guestGuard
 * Se comunica con: app.routes.ts:19 y :19 (login y registro) y con AuthService para conocer el estado de sesión.
 */
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs';
import { AuthService } from '../services/auth.service';

// Guard funcional de invitado; usado en app.routes.ts:19 y :19.
export const guestGuard: CanActivateFn = () => { // guard que exige no tener sesión (S1)
  const auth = inject(AuthService); // inyecta AuthService; extra?do de frontend/src/app/core/services/auth.service.ts:46
  const router = inject(Router); // inyecta Router

  return auth.cuandoInicializado$.pipe( // espera a que la sesión esté inicializada
    map(() => // evalúa el estado
      auth.isLoggedIn() ? router.createUrlTree(['/publicaciones']) : true, // si hay sesión va a publicaciones, si no permite
    ), // cierra el map
  ); // cierra el pipe
}; // cierra el guard
