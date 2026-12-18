import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { EstadoPedido, NuevoPedido, Pedido, PedidoVerificado, RespuestaQR } from '../models/tienda.models';

@Service()
export class PedidoService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/pedidos`;

  // Tienda (cliente con sesión): registrar el pedido y ver sus pedidos
  crear(pedido: NuevoPedido): Observable<Pedido> {
    return this.http.post<Pedido>(this.url, pedido);
  }

  misPedidos(): Observable<Pedido[]> {
    return this.http.get<Pedido[]>(`${this.url}/mios`);
  }

  // Código QR del pedido (solo el dueño)
  qr(id: number): Observable<RespuestaQR> {
    return this.http.get<RespuestaQR>(`${this.url}/${id}/qr`);
  }

  // Lo que abre el QR (libre) y marcar como entregado (admin)
  verificar(codigo: string): Observable<PedidoVerificado> {
    return this.http.get<PedidoVerificado>(`${this.url}/verificar/${codigo}`);
  }

  entregar(codigo: string): Observable<{ mensaje: string }> {
    return this.http.patch<{ mensaje: string }>(`${this.url}/verificar/${codigo}/entregar`, {});
  }

  // Panel: listar (opcionalmente por estado), ver uno y cambiar su estado
  listar(estado: EstadoPedido | '' = ''): Observable<Pedido[]> {
    const params = estado ? new HttpParams().set('estado', estado) : undefined;
    return this.http.get<Pedido[]>(this.url, { params });
  }

  obtener(id: number): Observable<Pedido> {
    return this.http.get<Pedido>(`${this.url}/${id}`);
  }

  cambiarEstado(id: number, estado: EstadoPedido): Observable<Pedido> {
    return this.http.patch<Pedido>(`${this.url}/${id}/estado`, { estado });
  }
}