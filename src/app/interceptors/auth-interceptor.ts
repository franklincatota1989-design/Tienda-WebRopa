import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthService } from '../services/auth.service';

// Agrega "Authorization: Bearer <token>" a las peticiones hacia nuestra API.
// Si la API responde 401 (token vencido), cierra la sesión y lleva al login
// que corresponde: el del panel o el de la tienda.
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const token = auth.token;

  const peticion = token && req.url.startsWith(environment.apiUrl)
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req;

  return next(peticion).pipe(
    catchError((err: HttpErrorResponse) => {
      const esLogin = req.url.endsWith('/auth/login') || req.url.endsWith('/auth/registro');
      if (err.status === 401 && token && !esLogin) {
        const eraAdmin = auth.esAdmin() || router.url.startsWith('/admin');
        auth.logout();
        router.navigate(eraAdmin ? ['/admin/login'] : ['/ingresar']);
      }
      return throwError(() => err);
    }),
  );
};
