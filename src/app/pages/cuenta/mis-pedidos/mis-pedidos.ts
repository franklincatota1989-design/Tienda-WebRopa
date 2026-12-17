import { Component, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { PedidoService } from '../../../services/pedido.service';
import { Pedido } from '../../../models/tienda.models';
import { mensajeError } from '../../../models/mensaje-error';

// "Mis pedidos": solo los pedidos de la cuenta que inició sesión
@Component({
  imports: [RouterLink, CurrencyPipe, DatePipe],
  selector: 'app-mis-pedidos',
  styleUrl: './mis-pedidos.css',
  templateUrl: './mis-pedidos.html',
})
export class MisPedidos {
  protected auth = inject(AuthService);
  private pedidoService = inject(PedidoService);
  private router = inject(Router);

  protected pedidos = signal<Pedido[]>([]);
  protected cargando = signal(true);
  protected error = signal('');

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

  salir(): void {
    this.auth.logout();
    this.router.navigate(['/']);
  }
}
