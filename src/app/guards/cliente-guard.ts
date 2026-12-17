import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

// Protege la compra y "Mis pedidos": sin sesión de cliente, va a /ingresar
// y guarda a dónde quería ir (?volver=/checkout) para regresar después.
export const clienteGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);
  return auth.esCliente()
    ? true
    : inject(Router).createUrlTree(['/ingresar'], { queryParams: { volver: state.url } });
};
