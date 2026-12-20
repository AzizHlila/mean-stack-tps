import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const token = localStorage.getItem('token');

  // ajoute le JWT à chaque requête
  const authReq = token
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req;

  return next(authReq).pipe(
    catchError((err: HttpErrorResponse) => {
      // token expiré ou invalide : retour à la connexion
      // (pas sur la route de login : un 401 y signifie "mauvais mot de passe")
      if (err.status === 401 && token && !req.url.includes('/auth/login')) auth.logout();
      return throwError(() => err);
    }),
  );
};
