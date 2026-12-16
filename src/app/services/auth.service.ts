import { HttpClient } from '@angular/common/http';
import { computed, inject, Service, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { RespuestaLogin } from '../models/tienda.models';

const CLAVE = 'kuyay-sesion';

interface Sesion {
  token: string;
  nombre: string;
  rol: string;
}

// Inicio de sesión del administrador con JWT
@Service()
export class AuthService {
  private http = inject(HttpClient);
  private readonly sesion = signal<Sesion | null>(this.leer());

  readonly nombre = computed(() => this.sesion()?.nombre ?? '');
  readonly esAdmin = computed(() => {
    const s = this.sesion();
    return !!s && s.rol === 'admin' && !this.expirado(s.token);
  });

  get token(): string | null {
    return this.sesion()?.token ?? null;
  }

  login(email: string, password: string): Observable<RespuestaLogin> {
    return this.http.post<RespuestaLogin>(`${environment.apiUrl}/auth/login`, { email, password }).pipe(
      tap(r => {
        const s: Sesion = { token: r.token, nombre: r.usuario.nombre, rol: r.usuario.rol };
        this.sesion.set(s);
        try { localStorage.setItem(CLAVE, JSON.stringify(s)); } catch { /* sin almacenamiento */ }
      }),
    );
  }

  logout(): void {
    this.sesion.set(null);
    try { localStorage.removeItem(CLAVE); } catch { /* sin almacenamiento */ }
  }

  // El token JWT trae la fecha de expiración (exp) en su parte central
  private expirado(token: string): boolean {
    try {
      const datos = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
      return Date.now() >= datos.exp * 1000;
    } catch {
      return true;
    }
  }

  private leer(): Sesion | null {
    try {
      const s = JSON.parse(localStorage.getItem(CLAVE) ?? 'null');
      return s?.token ? s : null;
    } catch {
      return null;
    }
  }
}
