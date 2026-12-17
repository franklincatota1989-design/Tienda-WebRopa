import { Component, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CarritoService } from '../../services/carrito.service';
import { PedidoService } from '../../services/pedido.service';
import { AuthService } from '../../services/auth.service';
import { Pedido, Perfil } from '../../models/tienda.models';
import { mensajeError } from '../../models/mensaje-error';

// Finalizar compra: solo con sesión de cliente (clienteGuard en la ruta)
@Component({
  imports: [ReactiveFormsModule, RouterLink, CurrencyPipe],
  selector: 'app-checkout',
  styleUrl: './checkout.css',
  templateUrl: './checkout.html',
})
export class Checkout {
  protected carrito = inject(CarritoService);
  private pedidoService = inject(PedidoService);
  private auth = inject(AuthService);
  private fb = inject(FormBuilder).nonNullable;

  protected perfil = signal<Perfil | null>(null);
  protected enviando = signal(false);
  protected error = signal('');
  protected pedido = signal<Pedido | null>(null);   // pedido creado → pantalla de confirmación

  // Solo los datos de entrega: el nombre y el correo salen de la cuenta
  protected form = this.fb.group({
    telefono: ['', [Validators.required, Validators.pattern(/^0\d{9}$/)]],
    direccion: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(200)]],
  });

  constructor() {
    // Llenar el formulario con lo que el cliente guardó al registrarse
    this.auth.perfil().subscribe({
      next: p => {
        this.perfil.set(p);
        this.form.patchValue({ telefono: p.telefono, direccion: p.direccion });
      },
      error: err => this.error.set(mensajeError(err)),
    });
  }

  // ¿Mostrar el error de un campo? Solo después de tocarlo
  invalido(campo: keyof typeof this.form.controls): boolean {
    const c = this.form.controls[campo];
    return c.invalid && (c.touched || c.dirty);
  }

  confirmar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      document.querySelector<HTMLElement>('form .ng-invalid')?.focus();
      return;
    }
    this.enviando.set(true);
    this.error.set('');
    const items = this.carrito.items().map(i => ({
      producto_id: i.producto_id, cantidad: i.cantidad, talla: i.talla,
    }));
    // Nunca se envía el precio ni el id del cliente: la API los toma de la BD y del token
    this.pedidoService.crear({ ...this.form.getRawValue(), items }).subscribe({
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
