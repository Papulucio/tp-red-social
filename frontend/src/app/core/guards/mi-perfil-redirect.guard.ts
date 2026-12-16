/**
 * Archivo: core/guards/mi-perfil-redirect.guard.ts
 * Propósito: redirige /mi-perfil a la ruta /perfil con el id del usuario actual. (S5)
 * Miembros y comunicación:
 *  - redirectMiPerfilGuard
 * Se comunica con: app.routes.ts:75 (ruta mi-perfil) y con AuthService para obtener el id del usuario.
 */
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

// Guard que redirige a /perfil/:id; usado en app.routes.ts:75.
export const redirectMiPerfilGuard: CanActivateFn = () => { // guard de redirección a mi perfil (S5)
  const auth = inject(AuthService); // inyecta AuthService; extra?do de frontend/src/app/core/services/auth.service.ts:46
  const router = inject(Router); // inyecta Router
  const id = auth.currentUser()?._id; // obtiene el id del usuario actual

  return id ? router.createUrlTree(['/perfil', id]) : true; // si hay id redirige a /perfil/:id, si no permite
}; // cierra el guard
