import { Component, inject, OnInit, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PedidoService } from '../../../services/pedido.service';
import { ESTADOS, EstadoPedido, Pedido } from '../../../models/tienda.models';
import { mensajeError } from '../../../models/mensaje-error';

@Component({
  imports: [CurrencyPipe, DatePipe, FormsModule],
  selector: 'app-admin-pedidos',
  styleUrl: './admin-pedidos.css',
  templateUrl: './admin-pedidos.html',
})
export class AdminPedidos implements OnInit {
  private servicio = inject(PedidoService);

  protected readonly estados = ESTADOS;
  protected filtro = signal<EstadoPedido | ''>('');
  protected pedidos = signal<Pedido[]>([]);
  protected abierto = signal<Pedido | null>(null);   // pedido con el detalle desplegado
  protected cargando = signal(true);
  protected mensaje = signal('');
  protected error = signal('');

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    this.servicio.listar(this.filtro()).subscribe({
      next: p => { this.pedidos.set(p); this.cargando.set(false); },
      error: err => { this.error.set(mensajeError(err)); this.cargando.set(false); },
    });
  }

  filtrar(estado: EstadoPedido | ''): void {
    this.filtro.set(estado);
    this.abierto.set(null);
    this.cargar();
  }

  verDetalle(p: Pedido): void {
    if (this.abierto()?.id === p.id) {
      this.abierto.set(null);
      return;
    }
    this.servicio.obtener(p.id).subscribe({
      next: completo => this.abierto.set(completo),
      error: err => this.error.set(mensajeError(err)),
    });
  }

  cambiarEstado(p: Pedido, estado: EstadoPedido): void {
    this.error.set('');
        // Cancelar devuelve el stock y no se puede deshacer: pedir confirmación
    if (estado === 'cancelado' && !confirm(`¿Cancelar el pedido #${p.id}? Las prendas vuelven al stock y no se puede deshacer.`)) {
      this.cargar();   // el select vuelve a mostrar el estado anterior
      return;
    }
    this.servicio.cambiarEstado(p.id, estado).subscribe({
      next: actualizado => {
        this.mensaje.set(`Pedido #${p.id} marcado como "${actualizado.estado}".`);
        this.pedidos.update(lista => lista.map(x => x.id === p.id ? { ...x, estado: actualizado.estado } : x));
        const abierto = this.abierto();
        if (abierto?.id === p.id) this.abierto.set({ ...abierto, estado: actualizado.estado });
      },
            error: err => {
        this.error.set(mensajeError(err));
        this.cargar();   // si la API no lo permitió, el select vuelve al estado real
      },
    });
  }
}
