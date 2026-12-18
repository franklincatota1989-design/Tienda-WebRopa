import { Component, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { mensajeError } from '../../../models/mensaje-error';
import { clavesIguales } from '../mi-cuenta/mi-cuenta';

// Paso 2 de "olvidé mi clave": el enlace del correo abre esta página
// /restablecer?codigo=... → el cliente escribe su clave nueva
@Component({
  imports: [ReactiveFormsModule, RouterLink],
  selector: 'app-restablecer',
  styleUrl: '../acceso/acceso.css',
  templateUrl: './restablecer.html',
})
export class Restablecer {
  private auth = inject(AuthService);

  // ?codigo=... llega aquí gracias a withComponentInputBinding()
  readonly codigo = input<string>('');

  protected form = inject(FormBuilder).nonNullable.group({
    nueva: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(72)]],
    repetir: ['', Validators.required],
  }, { validators: clavesIguales });
  protected enviando = signal(false);
  protected listo = signal('');
  protected error = signal('');

  guardar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.enviando.set(true);
    this.error.set('');
    this.auth.restablecerClave(this.codigo(), this.form.getRawValue().nueva).subscribe({
      next: r => { this.listo.set(r.mensaje); this.enviando.set(false); },
      error: err => { this.error.set(mensajeError(err)); this.enviando.set(false); },
    });
  }
}
