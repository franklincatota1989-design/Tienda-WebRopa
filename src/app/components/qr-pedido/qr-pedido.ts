import { Component, inject, input, OnInit, signal } from '@angular/core';
import { PedidoService } from '../../services/pedido.service';
import { RespuestaQR } from '../../models/tienda.models';
import { mensajeError } from '../../models/mensaje-error';

// Muestra el código QR de un pedido (lo genera la API).
// Se usa en "Mis pedidos" y en la confirmación de compra.
@Component({
  selector: 'app-qr-pedido',
  styleUrl: './qr-pedido.css',
  templateUrl: './qr-pedido.html',
})
export class QrPedido implements OnInit {
  private pedidos = inject(PedidoService);
  readonly pedidoId = input.required<number>();

  protected qr = signal<RespuestaQR | null>(null);
  protected error = signal('');

  ngOnInit(): void {
    this.pedidos.qr(this.pedidoId()).subscribe({
      next: r => this.qr.set(r),
      error: err => this.error.set(mensajeError(err)),
    });
  }
}
