import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const redirectMiPerfilGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const id = auth.currentUser()?._id;

  return id ? router.createUrlTree(['/perfil', id]) : true;
};
