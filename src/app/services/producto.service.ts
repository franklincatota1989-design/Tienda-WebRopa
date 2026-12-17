import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Producto, ProductoForm } from '../models/tienda.models';

@Service()
export class ProductoService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/productos`;

  // GET /api/productos?buscar=...&categoria=...
  listar(buscar = '', categoria: number | null = null): Observable<Producto[]> {
    let params = new HttpParams();
    if (buscar.trim()) params = params.set('buscar', buscar.trim());
    if (categoria) params = params.set('categoria', categoria);
    return this.http.get<Producto[]>(this.url, { params });
  }

  obtener(id: number): Observable<Producto> {
    return this.http.get<Producto>(`${this.url}/${id}`);
  }

  crear(datos: ProductoForm): Observable<Producto> {
    return this.http.post<Producto>(this.url, datos);
  }

  actualizar(id: number, datos: ProductoForm): Observable<Producto> {
    return this.http.put<Producto>(`${this.url}/${id}`, datos);
  }

    // DELETE en la API = desactivar (UPDATE activo = false), no borra la fila
  desactivar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
