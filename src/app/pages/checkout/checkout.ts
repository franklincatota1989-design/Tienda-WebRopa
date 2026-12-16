import { Component, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CarritoService } from '../../services/carrito.service';
import { PedidoService } from '../../services/pedido.service';
import { Pedido } from '../../models/tienda.models';
import { mensajeError } from '../../models/mensaje-error';

@Component({
  imports: [ReactiveFormsModule, RouterLink, CurrencyPipe],
  selector: 'app-checkout',
  styleUrl: './checkout.css',
  templateUrl: './checkout.html',
})
export class Checkout {
  protected carrito = inject(CarritoService);
  private pedidoService = inject(PedidoService);
  private fb = inject(FormBuilder).nonNullable;

  protected enviando = signal(false);
  protected error = signal('');
  protected pedido = signal<Pedido | null>(null);   // pedido creado → pantalla de confirmación

  // Formulario reactivo con validaciones (las mismas reglas que revisa la API)
  protected form = this.fb.group({
    nombre: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email]],
    telefono: ['', [Validators.required, Validators.pattern(/^0\d{9}$/)]],
    direccion: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(200)]],
  });

  // ¿Mostrar el error de un campo? Solo después de tocarlo
  invalido(campo: keyof typeof this.form.controls): boolean {
    const c = this.form.controls[campo];
    return c.invalid && (c.touched || c.dirty);
  }

  confirmar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      // Llevar el foco al primer campo con error
      document.querySelector<HTMLElement>('form .ng-invalid')?.focus();
      return;
    }
    this.enviando.set(true);
    this.error.set('');
    const items = this.carrito.items().map(i => ({
      producto_id: i.producto_id, cantidad: i.cantidad, talla: i.talla,
    }));
    this.pedidoService.crear({ cliente: this.form.getRawValue(), items }).subscribe({
      next: pedido => {
        this.pedido.set(pedido);
        this.carrito.vaciar();
        this.enviando.set(false);
        window.scrollTo({ top: 0 });
      },
      error: err => {
        this.error.set(mensajeError(err));
        this.enviando.set(false);
      },
    });
  }
}
