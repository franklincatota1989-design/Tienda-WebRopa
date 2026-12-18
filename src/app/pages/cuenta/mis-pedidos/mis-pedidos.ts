import { Component, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { PedidoService } from '../../../services/pedido.service';
import { Pedido } from '../../../models/tienda.models';
import { QrPedido } from '../../../components/qr-pedido/qr-pedido';
import { mensajeError } from '../../../models/mensaje-error';

// "Mis pedidos": solo los pedidos de la cuenta que inició sesión
@Component({
  imports: [RouterLink, CurrencyPipe, DatePipe, QrPedido],
  selector: 'app-mis-pedidos',
  styleUrl: './mis-pedidos.css',
  templateUrl: './mis-pedidos.html',
})
export class MisPedidos {
  protected auth = inject(AuthService);
  private pedidoService = inject(PedidoService);

  protected pedidos = signal<Pedido[]>([]);
  protected cargando = signal(true);
  protected error = signal('');
  protected qrAbierto = signal<number | null>(null);   // id del pedido con el QR visible

  constructor() {
    this.pedidoService.misPedidos().subscribe({
      next: lista => {
        this.pedidos.set(lista);
        this.cargando.set(false);
      },
      error: err => {
        this.error.set(mensajeError(err));
        this.cargando.set(false);
      },
    });
  }
}