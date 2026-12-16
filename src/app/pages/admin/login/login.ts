import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { mensajeError } from '../../../models/mensaje-error';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-login',
  styleUrl: './login.css',
  templateUrl: './login.html',
})
export class Login {
  private auth = inject(AuthService);
  private router = inject(Router);

  protected error = signal('');
  protected enviando = signal(false);

  protected form = inject(FormBuilder).nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

  constructor() {
    // Si ya hay sesión, ir directo al panel
    if (this.auth.esAdmin()) this.router.navigate(['/admin']);
  }

  ingresar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.enviando.set(true);
    this.error.set('');
    const { email, password } = this.form.getRawValue();
    this.auth.login(email, password).subscribe({
      next: r => {
        this.enviando.set(false);
        if (r.usuario.rol !== 'admin') {
          this.auth.logout();
          this.error.set('Esta cuenta no tiene permisos de administrador.');
          return;
        }
        this.router.navigate(['/admin']);
      },
      error: err => {
        this.enviando.set(false);
        this.error.set(mensajeError(err));
      },
    });
  }
}
