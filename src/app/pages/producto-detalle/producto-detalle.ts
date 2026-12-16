import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { ProductoService } from '../../services/producto.service';
import { CarritoService } from '../../services/carrito.service';
import { Producto } from '../../models/tienda.models';
import { mensajeError } from '../../models/mensaje-error';
import { sinImagen } from '../../models/sin-imagen';

@Component({
  imports: [RouterLink, CurrencyPipe, FormsModule],
  selector: 'app-producto-detalle',
  styleUrl: './producto-detalle.css',
  templateUrl: './producto-detalle.html',
})
export class ProductoDetalle {
  protected readonly sinImagen = sinImagen;
  // El :id de la ruta llega aquí gracias a withComponentInputBinding()
  readonly id = input.required<string>();

  private productoService = inject(ProductoService);
  private carrito = inject(CarritoService);
  private titulo = inject(Title);

  protected producto = signal<Producto | null>(null);
  protected error = signal('');
  protected talla = signal('');
  protected cantidad = signal(1);
  protected mensaje = signal('');
  protected tallas = computed(() => this.producto()?.tallas.split(',').map(t => t.trim()) ?? []);

  constructor() {
    // Cada vez que cambia el id de la URL se carga el producto
    effect(() => {
      const id = Number(this.id());
      this.producto.set(null);
      this.error.set('');
      this.mensaje.set('');
      this.productoService.obtener(id).subscribe({
        next: p => {
          this.producto.set(p);
          this.talla.set(p.tallas.split(',')[0].trim());
          this.cantidad.set(1);
          this.titulo.setTitle(`Jeymi Store · ${p.nombre}`);
        },
        error: err => this.error.set(mensajeError(err)),
      });
    });
  }

  agregar(): void {
    const p = this.producto();
    if (!p) return;
    const cantidad = Math.max(1, Math.min(Math.floor(this.cantidad()), p.stock));
    this.carrito.agregar(p, this.talla(), cantidad);
    this.mensaje.set(`Agregaste ${cantidad} × ${p.nombre} (talla ${this.talla()}) al carrito.`);
  }
}
