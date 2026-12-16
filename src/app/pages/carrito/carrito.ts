import { Component, inject } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CarritoService } from '../../services/carrito.service';
import { ItemCarrito } from '../../models/tienda.models';
import { sinImagen } from '../../models/sin-imagen';

@Component({
  imports: [RouterLink, CurrencyPipe],
  selector: 'app-carrito',
  styleUrl: './carrito.css',
  templateUrl: './carrito.html',
})
export class Carrito {
  protected readonly sinImagen = sinImagen;
  protected carrito = inject(CarritoService);

  cambiar(item: ItemCarrito, valor: string): void {
    this.carrito.cambiarCantidad(item, Number(valor));
  }

  sumar(item: ItemCarrito, paso: number): void {
    this.carrito.cambiarCantidad(item, item.cantidad + paso);
  }
}
