import { Component, inject, OnInit, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ProductoService } from '../../../services/producto.service';
import { CategoriaService } from '../../../services/categoria.service';
import { Categoria, Producto, ProductoForm } from '../../../models/tienda.models';
import { mensajeError } from '../../../models/mensaje-error';
import { sinImagen } from '../../../models/sin-imagen';

@Component({
  imports: [ReactiveFormsModule, CurrencyPipe],
  selector: 'app-admin-productos',
  styleUrl: './admin-productos.css',
  templateUrl: './admin-productos.html',
})
export class AdminProductos implements OnInit {
  protected readonly sinImagen = sinImagen;
  private productoService = inject(ProductoService);
  private categoriaService = inject(CategoriaService);

  protected productos = signal<Producto[]>([]);
  protected categorias = signal<Categoria[]>([]);
  protected editandoId = signal<number | null>(null);
  protected mostrarForm = signal(false);
  protected mensaje = signal('');
  protected error = signal('');

  protected form = inject(FormBuilder).group({
    nombre: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(100)]],
    descripcion: ['', [Validators.maxLength(500)]],
    precio: [null as number | null, [Validators.required, Validators.min(0.01)]],
    stock: [null as number | null, [Validators.required, Validators.min(0), Validators.pattern(/^\d+$/)]],
    tallas: ['S,M,L', [Validators.maxLength(50)]],
    // Enlace de la imagen subida a Cloudinary (la app no guarda archivos)
    imagen_url: ['', [Validators.pattern(/^https:\/\/\S+$/), Validators.maxLength(300)]],
    categoria_id: [null as number | null, [Validators.required]],
  });

  ngOnInit(): void {
    this.cargar();
    this.categoriaService.listar().subscribe(c => this.categorias.set(c));
  }

  cargar(): void {
    this.productoService.listar().subscribe({
      next: p => this.productos.set(p),
      error: err => this.error.set(mensajeError(err)),
    });
  }

  invalido(campo: keyof typeof this.form.controls): boolean {
    const c = this.form.controls[campo];
    return c.invalid && c.touched;
  }

  nuevo(): void {
    this.editandoId.set(null);
    this.form.reset({ nombre: '', descripcion: '', precio: null, stock: null, tallas: 'S,M,L', imagen_url: '', categoria_id: null });
    this.abrir();
  }

  editar(p: Producto): void {
    this.editandoId.set(p.id);
    this.form.setValue({
      nombre: p.nombre, descripcion: p.descripcion, precio: Number(p.precio), stock: p.stock,
      tallas: p.tallas, imagen_url: p.imagen_url, categoria_id: p.categoria_id,
    });
    this.abrir();
  }

  cerrar(): void {
    this.mostrarForm.set(false);
  }

  guardar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    const datos: ProductoForm = {
      nombre: v.nombre ?? '', descripcion: v.descripcion ?? '', precio: Number(v.precio), stock: Number(v.stock),
      tallas: v.tallas ?? '', imagen_url: v.imagen_url ?? '', categoria_id: Number(v.categoria_id),
    };
    const id = this.editandoId();
    const peticion = id ? this.productoService.actualizar(id, datos) : this.productoService.crear(datos);
    this.error.set('');
    peticion.subscribe({
      next: p => {
        this.mensaje.set(id ? `Producto "${p.nombre}" actualizado.` : `Producto "${p.nombre}" creado.`);
        this.cerrar();
        this.cargar();
      },
      error: err => this.error.set(mensajeError(err)),
    });
  }

    // No se borra de la base: se desactiva (activo = false) y deja de verse en el catálogo
  desactivar(p: Producto): void {
    if (!confirm(`¿Está seguro de desactivar "${p.nombre}"? Ya no se verá en el catálogo.`)) return;
    this.error.set('');
    this.productoService.desactivar(p.id).subscribe({
      next: () => { this.mensaje.set(`"${p.nombre}" se desactivó.`); this.cargar(); },
      error: err => this.error.set(mensajeError(err)),
    });
  }

  private abrir(): void {
    this.mensaje.set('');
    this.mostrarForm.set(true);
    setTimeout(() => document.getElementById('nombre-producto')?.focus());
  }
}
