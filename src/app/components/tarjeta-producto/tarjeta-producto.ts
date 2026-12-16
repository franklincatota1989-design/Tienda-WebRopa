import { Component, inject, input, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Producto } from '../../models/tienda.models';
import { CarritoService } from '../../services/carrito.service';
import { sinImagen } from '../../models/sin-imagen';

@Component({
  imports: [RouterLink, CurrencyPipe],
  selector: 'app-tarjeta-producto',
  styleUrl: './tarjeta-producto.css',
  templateUrl: './tarjeta-producto.html',
})
export class TarjetaProducto {
  protected readonly sinImagen = sinImagen;
  // El catálogo le pasa el producto con [producto]="p"
  readonly producto = input.required<Producto>();

  private carrito = inject(CarritoService);
  protected agregado = signal(false);

  // Agrega con la primera talla disponible; en el detalle se puede elegir otra
  agregar(): void {
    const p = this.producto();
    this.carrito.agregar(p, p.tallas.split(',')[0].trim(), 1);
    this.agregado.set(true);
    setTimeout(() => this.agregado.set(false), 1800);
  }
}
