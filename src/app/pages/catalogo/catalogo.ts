import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, debounceTime, of, startWith, switchMap, tap } from 'rxjs';
import { TarjetaProducto } from '../../components/tarjeta-producto/tarjeta-producto';
import { ProductoService } from '../../services/producto.service';
import { CategoriaService } from '../../services/categoria.service';
import { Producto } from '../../models/tienda.models';
import { mensajeError } from '../../models/mensaje-error';

@Component({
  imports: [ReactiveFormsModule, TarjetaProducto],
  selector: 'app-catalogo',
  styleUrl: './catalogo.css',
  templateUrl: './catalogo.html',
})
export class Catalogo {
  private productoService = inject(ProductoService);

  protected categorias = toSignal(inject(CategoriaService).listar().pipe(catchError(() => of([]))), { initialValue: [] });
  protected cargando = signal(true);
  protected error = signal('');

  // Búsqueda por nombre y filtro por categoría
  protected filtros = new FormGroup({
    buscar: new FormControl('', { nonNullable: true }),
    categoria: new FormControl<number | null>(null),
  });

  // Cada vez que cambia un filtro (esperando 300 ms al escribir) se pide el catálogo a la API
  protected productos = toSignal(
    this.filtros.valueChanges.pipe(
      startWith(this.filtros.getRawValue()),
      debounceTime(300),
      tap(() => { this.cargando.set(true); this.error.set(''); }),
      switchMap(f => this.productoService.listar(f.buscar ?? '', f.categoria ?? null).pipe(
        catchError(err => { this.error.set(mensajeError(err)); return of([] as Producto[]); }),
      )),
      tap(() => this.cargando.set(false)),
    ),
    { initialValue: [] as Producto[] },
  );

  limpiar(): void {
    this.filtros.reset({ buscar: '', categoria: null });
  }
}
