import { HttpClient } from '@angular/common/http';
import { computed, inject, Service, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { DatosRegistro, Perfil, RespuestaLogin } from '../models/tienda.models';

const CLAVE = 'kuyay-sesion';

interface Sesion {
  token: string;
  nombre: string;
  rol: string;
}

// Sesión con JWT para clientes y para el administrador
@Service()
export class AuthService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/auth`;
  private readonly sesion = signal<Sesion | null>(this.leer());

  readonly nombre = computed(() => this.sesion()?.nombre ?? '');
  // ¿Hay una sesión válida (cualquier rol)?
  readonly haySesion = computed(() => {
    const s = this.sesion();
    return !!s && !this.expirado(s.token);
  });
  readonly esAdmin = computed(() => this.haySesion() && this.sesion()?.rol === 'admin');
  readonly esCliente = computed(() => this.haySesion() && this.sesion()?.rol === 'cliente');

  get token(): string | null {
    return this.sesion()?.token ?? null;
  }

  login(email: string, password: string): Observable<RespuestaLogin> {
    return this.http.post<RespuestaLogin>(`${this.url}/login`, { email, password })
      .pipe(tap(r => this.guardar(r)));
  }

  // Crea la cuenta (siempre como cliente) y deja la sesión iniciada
  registro(datos: DatosRegistro): Observable<RespuestaLogin> {
    return this.http.post<RespuestaLogin>(`${this.url}/registro`, datos)
      .pipe(tap(r => this.guardar(r)));
  }

  // Datos de la cuenta (para llenar el formulario de compra)
  perfil(): Observable<Perfil> {
    return this.http.get<Perfil>(`${this.url}/perfil`);
  }

  // Mi cuenta: editar datos y cambiar la clave
  actualizarPerfil(datos: Pick<Perfil, 'nombre' | 'telefono' | 'direccion'>): Observable<Perfil> {
    return this.http.put<Perfil>(`${this.url}/perfil`, datos).pipe(
      // El saludo del encabezado usa el nombre guardado en la sesión
      tap(p => {
        const s = this.sesion();
        if (s) this.guardarSesion({ ...s, nombre: p.nombre });
      }),
    );
  }

  cambiarClave(actual: string, nueva: string): Observable<{ mensaje: string }> {
    return this.http.put<{ mensaje: string }>(`${this.url}/clave`, { actual, nueva });
  }

  // Recuperar la clave olvidada (sin sesión)
  olvideClave(email: string): Observable<{ mensaje: string }> {
    return this.http.post<{ mensaje: string }>(`${this.url}/olvide`, { email });
  }

  restablecerClave(codigo: string, password: string): Observable<{ mensaje: string }> {
    return this.http.post<{ mensaje: string }>(`${this.url}/restablecer`, { codigo, password });
  }

  logout(): void {
    this.sesion.set(null);
    try { localStorage.removeItem(CLAVE); } catch { /* sin almacenamiento */ }
  }

  private guardar(r: RespuestaLogin): void {
    this.guardarSesion({ token: r.token, nombre: r.usuario.nombre, rol: r.usuario.rol });
  }

  private guardarSesion(s: Sesion): void {
    this.sesion.set(s);
    try { localStorage.setItem(CLAVE, JSON.stringify(s)); } catch { /* sin almacenamiento */ }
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
