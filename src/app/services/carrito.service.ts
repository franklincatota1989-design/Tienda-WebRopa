import { computed, effect, Service, signal } from '@angular/core';
import { ItemCarrito, Producto } from '../models/tienda.models';

const CLAVE = 'kuyay-carrito';

// El carrito vive en el navegador (signals + localStorage):
// no se pierde al recargar la página y se envía a la API solo al comprar.
@Service()
export class CarritoService {
  private readonly _items = signal<ItemCarrito[]>(this.leer());

  readonly items = this._items.asReadonly();
  readonly cantidadTotal = computed(() => this._items().reduce((s, i) => s + i.cantidad, 0));
  readonly total = computed(() => this._items().reduce((s, i) => s + i.precio * i.cantidad, 0));

  constructor() {
    // Cada vez que cambia el carrito, se guarda
    effect(() => {
      try {
        localStorage.setItem(CLAVE, JSON.stringify(this._items()));
      } catch { /* modo privado: el carrito sigue funcionando en memoria */ }
    });
  }

  agregar(producto: Producto, talla: string, cantidad = 1): void {
    const precio = Number(producto.precio);
    this._items.update(items => {
      const existente = items.find(i => i.producto_id === producto.id && i.talla === talla);
      if (existente) {
        return items.map(i => i === existente
          ? { ...i, cantidad: Math.min(i.cantidad + cantidad, producto.stock) }
          : i);
      }
      return [...items, {
        producto_id: producto.id, nombre: producto.nombre, precio,
        imagen_url: producto.imagen_url, stock: producto.stock,
        talla, cantidad: Math.min(cantidad, producto.stock),
      }];
    });
  }

  cambiarCantidad(item: ItemCarrito, cantidad: number): void {
    if (!Number.isInteger(cantidad) || cantidad < 1) return;
    const nueva = Math.min(cantidad, item.stock);
    this._items.update(items => items.map(i => i === item ? { ...i, cantidad: nueva } : i));
  }

  quitar(item: ItemCarrito): void {
    this._items.update(items => items.filter(i => i !== item));
  }

  vaciar(): void {
    this._items.set([]);
  }

  private leer(): ItemCarrito[] {
    try {
      const guardado = JSON.parse(localStorage.getItem(CLAVE) ?? '[]');
      return Array.isArray(guardado) ? guardado : [];
    } catch {
      return [];
    }
  }
}
