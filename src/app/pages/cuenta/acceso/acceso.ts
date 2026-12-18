import { Component, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { RespuestaLogin } from '../../../models/tienda.models';
import { mensajeError } from '../../../models/mensaje-error';

// Una sola página con dos pestañas: "Ingresar" y "Crear cuenta"
@Component({
  imports: [ReactiveFormsModule, RouterLink],
  selector: 'app-acceso',
  styleUrl: './acceso.css',
  templateUrl: './acceso.html',
})
export class Acceso {
  private auth = inject(AuthService);
  private router = inject(Router);
  private fb = inject(FormBuilder).nonNullable;

  // ?volver=/checkout → a dónde regresar después de entrar
  readonly volver = input<string>();

  protected modo = signal<'ingresar' | 'registro'>('ingresar');
  protected error = signal('');
  protected enviando = signal(false);

  protected formIngreso = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

  // Mismas reglas que valida la API en POST /auth/registro
  protected formRegistro = this.fb.group({
    nombre: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email]],
    telefono: ['', [Validators.required, Validators.pattern(/^0\d{9}$/)]],
    direccion: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(200)]],
    password: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(72)]],
  });

  constructor() {
    // Si ya hay sesión de cliente, no tiene sentido mostrar el formulario
    if (this.auth.esCliente()) this.router.navigateByUrl(this.destino());
  }

  cambiar(modo: 'ingresar' | 'registro'): void {
    this.modo.set(modo);
    this.error.set('');
  }

  // ¿Mostrar el error de un campo? Solo después de tocarlo
  invalido(form: 'ingreso' | 'registro', campo: string): boolean {
    const c = form === 'ingreso' ? this.formIngreso.get(campo) : this.formRegistro.get(campo);
    return !!c && c.invalid && (c.touched || c.dirty);
  }

  ingresar(): void {
    if (this.formIngreso.invalid) {
      this.formIngreso.markAllAsTouched();
      return;
    }
    const { email, password } = this.formIngreso.getRawValue();
    this.enviar(this.auth.login(email, password));
  }

  registrar(): void {
    if (this.formRegistro.invalid) {
      this.formRegistro.markAllAsTouched();
      document.querySelector<HTMLElement>('form .ng-invalid')?.focus();
      return;
    }
    this.enviar(this.auth.registro(this.formRegistro.getRawValue()));
  }

  private enviar(peticion: ReturnType<AuthService['login']>): void {
    this.enviando.set(true);
    this.error.set('');
    peticion.subscribe({
      next: (r: RespuestaLogin) => {
        this.enviando.set(false);
        // El administrador entra a su panel; el cliente vuelve a donde estaba
        this.router.navigateByUrl(r.usuario.rol === 'admin' ? '/admin' : this.destino());
      },
      error: err => {
        this.enviando.set(false);
        this.error.set(mensajeError(err));
      },
    });
  }

  // Solo rutas internas (que empiecen con "/"), nunca otra página web
  private destino(): string {
    const v = this.volver();
    return v && v.startsWith('/') && !v.startsWith('//') ? v : '/';
  }
}
