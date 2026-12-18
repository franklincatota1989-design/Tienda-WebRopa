import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { mensajeError } from '../../../models/mensaje-error';

// Paso 1 de "olvidé mi clave": pedir el enlace por correo
@Component({
  imports: [ReactiveFormsModule, RouterLink],
  selector: 'app-recuperar',
  styleUrl: '../acceso/acceso.css',
  templateUrl: './recuperar.html',
})
export class Recuperar {
  private auth = inject(AuthService);
  protected form = inject(FormBuilder).nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
  });
  protected enviando = signal(false);
  protected enviado = signal('');
  protected error = signal('');

  enviar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.enviando.set(true);
    this.error.set('');
    this.auth.olvideClave(this.form.getRawValue().email).subscribe({
      next: r => { this.enviado.set(r.mensaje); this.enviando.set(false); },
      error: err => { this.error.set(mensajeError(err)); this.enviando.set(false); },
    });
  }
}
