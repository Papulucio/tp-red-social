/**
 * Archivo: core/guards/admin.guard.ts
 * Propósito: permite el acceso solo a usuarios autenticados con perfil administrador. (S4)
 * Miembros y comunicación:
 *  - adminGuard
 * Se comunica con: app.routes.ts:83 (dashboard/usuarios) y con AuthService para leer el usuario actual.
 */
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs';
import { AuthService } from '../services/auth.service';

// Guard funcional de administrador; usado en app.routes.ts:83. ((S4))
export const adminGuard: CanActivateFn = () => { // guard que exige perfil administrador
  const auth = inject(AuthService); // inyecta AuthService; extra?do de frontend/src/app/core/services/auth.service.ts:46
  const router = inject(Router); // inyecta Router

  return auth.cuandoInicializado$.pipe( // espera a que la sesión esté inicializada
    map(() => { // evalúa el usuario
      const usuario = auth.currentUser(); // lee el usuario actual
      if (!usuario) { // si no hay usuario
        return router.createUrlTree(['/login']); // redirige al login
      } // cierra el if
      return usuario.perfil === 'administrador' // si el perfil es administrador permite
        ? true // si no, vuelve a publicaciones
        : router.createUrlTree(['/publicaciones']); // cierra la condición
    }), // cierra el map
  ); // cierra el pipe
}; // cierra el guard
