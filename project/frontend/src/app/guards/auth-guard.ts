import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  // connecté : on laisse passer, sinon redirection vers /login
  return auth.isLoggedIn() ? true : router.createUrlTree(['/login']);
};
