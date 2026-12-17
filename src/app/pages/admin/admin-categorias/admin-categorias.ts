import { Component, inject, OnInit, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CategoriaService } from '../../../services/categoria.service';
import { Categoria } from '../../../models/tienda.models';
import { mensajeError } from '../../../models/mensaje-error';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-admin-categorias',
  styleUrl: './admin-categorias.css',
  templateUrl: './admin-categorias.html',
})
export class AdminCategorias implements OnInit {
  private servicio = inject(CategoriaService);

  protected categorias = signal<Categoria[]>([]);
  protected editando = signal<Categoria | null>(null);
  protected mensaje = signal('');
  protected error = signal('');

  protected form = new FormGroup({
    nombre: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(3), Validators.maxLength(60)],
    }),
  });
  protected nombre = this.form.controls.nombre;

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.servicio.listar().subscribe({
      next: c => this.categorias.set(c),
      error: err => this.error.set(mensajeError(err)),
    });
  }

  editar(c: Categoria): void {
    this.editando.set(c);
    this.nombre.setValue(c.nombre);
    document.getElementById('nombre-categoria')?.focus();
  }

  cancelar(): void {
    this.editando.set(null);
    this.nombre.reset('');
  }

  guardar(): void {
    if (this.nombre.invalid) {
      this.nombre.markAsTouched();
      return;
    }
    const actual = this.editando();
    const peticion = actual
      ? this.servicio.actualizar(actual.id, this.nombre.value)
      : this.servicio.crear(this.nombre.value);
    this.error.set('');
    peticion.subscribe({
      next: c => {
        this.mensaje.set(actual ? `Categoría "${c.nombre}" actualizada.` : `Categoría "${c.nombre}" creada.`);
        this.cancelar();
        this.cargar();
      },
      error: err => this.error.set(mensajeError(err)),
    });
  }

    // No se borra de la base: se desactiva (activo = false)
  desactivar(c: Categoria): void {
    if (!confirm(`¿Está seguro de desactivar la categoría "${c.nombre}"? Ya no se verá en la tienda.`)) return;
    this.error.set('');
    this.servicio.desactivar(c.id).subscribe({
      next: () => { this.mensaje.set(`Categoría "${c.nombre}" desactivada.`); this.cargar(); },
      error: err => this.error.set(mensajeError(err)),
    });
  }
}
