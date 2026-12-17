import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Categoria } from '../models/tienda.models';

@Service()
export class CategoriaService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/categorias`;

  listar(): Observable<Categoria[]> {
    return this.http.get<Categoria[]>(this.url);
  }

  crear(nombre: string): Observable<Categoria> {
    return this.http.post<Categoria>(this.url, { nombre });
  }

  actualizar(id: number, nombre: string): Observable<Categoria> {
    return this.http.put<Categoria>(`${this.url}/${id}`, { nombre });
  }

    // DELETE en la API = desactivar (UPDATE activo = false), no borra la fila
  desactivar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
