import { Component, inject, input, OnInit, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PedidoService } from '../../services/pedido.service';
import { AuthService } from '../../services/auth.service';
import { PedidoVerificado } from '../../models/tienda.models';
import { mensajeError } from '../../models/mensaje-error';

// /verificar/:codigo → la página que abre el celular al escanear el QR.
// Cualquiera ve el estado; solo el administrador puede marcarlo como entregado.
@Component({
  imports: [RouterLink, CurrencyPipe, DatePipe],
  selector: 'app-verificar',
  styleUrl: './verificar.css',
  templateUrl: './verificar.html',
})
export class Verificar implements OnInit {
  private pedidos = inject(PedidoService);
  protected auth = inject(AuthService);

  readonly codigo = input.required<string>();   // :codigo de la URL

  protected pedido = signal<PedidoVerificado | null>(null);
  protected error = signal('');
  protected mensaje = signal('');
  protected entregando = signal(false);

  ngOnInit(): void {
    this.cargar();
  }

  private cargar(): void {
    this.pedidos.verificar(this.codigo()).subscribe({
      next: p => this.pedido.set(p),
      error: err => this.error.set(mensajeError(err)),
    });
  }

  puedeEntregar(p: PedidoVerificado): boolean {
    return this.auth.esAdmin() && (p.estado === 'pendiente' || p.estado === 'enviado');
  }

  entregar(): void {
    const p = this.pedido();
    if (!p || !confirm(`¿Confirmas que entregaste el pedido #${p.id}?`)) return;
    this.entregando.set(true);
    this.error.set('');
    this.pedidos.entregar(this.codigo()).subscribe({
      next: r => {
        this.mensaje.set(r.mensaje);
        this.entregando.set(false);
        this.cargar();
      },
      error: err => {
        this.error.set(mensajeError(err));
        this.entregando.set(false);
      },
    });
  }
}