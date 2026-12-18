import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { Perfil } from '../../../models/tienda.models';
import { mensajeError } from '../../../models/mensaje-error';

// Las dos claves nuevas deben coincidir
export function clavesIguales(grupo: AbstractControl): ValidationErrors | null {
  const nueva = grupo.get('nueva')?.value;
  const repetir = grupo.get('repetir')?.value;
  return nueva && repetir && nueva !== repetir ? { distintas: true } : null;
}

// Mi cuenta: datos del cliente y cambiar clave (los pedidos están en /mis-pedidos)
@Component({
  imports: [ReactiveFormsModule, RouterLink, DatePipe],
  selector: 'app-mi-cuenta',
  styleUrl: './mi-cuenta.css',
  templateUrl: './mi-cuenta.html',
})
export class MiCuenta {
  protected auth = inject(AuthService);
  private router = inject(Router);
  private fb = inject(FormBuilder).nonNullable;

  protected perfil = signal<Perfil | null>(null);
  protected error = signal('');

  // Editar datos
  protected editando = signal(false);
  protected guardando = signal(false);
  protected mensajeDatos = signal('');
  protected errorDatos = signal('');
  protected formDatos = this.fb.group({
    nombre: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(100)]],
    telefono: ['', [Validators.required, Validators.pattern(/^0\d{9}$/)]],
    direccion: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(200)]],
  });

  // Cambiar clave
  protected cambiandoClave = signal(false);
  protected mensajeClave = signal('');
  protected errorClave = signal('');
  protected formClave = this.fb.group({
    actual: ['', Validators.required],
    nueva: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(72)]],
    repetir: ['', Validators.required],
  }, { validators: clavesIguales });

  constructor() {
    this.auth.perfil().subscribe({
      next: p => this.perfil.set(p),
      error: err => this.error.set(mensajeError(err)),
    });
  }

  invalido(form: 'datos' | 'clave', campo: string): boolean {
    const c = form === 'datos' ? this.formDatos.get(campo) : this.formClave.get(campo);
    return !!c && c.invalid && (c.touched || c.dirty);
  }

  editar(): void {
    const p = this.perfil();
    if (!p) return;
    this.formDatos.setValue({ nombre: p.nombre, telefono: p.telefono, direccion: p.direccion });
    this.mensajeDatos.set('');
    this.errorDatos.set('');
    this.editando.set(true);
  }

  guardarDatos(): void {
    if (this.formDatos.invalid) {
      this.formDatos.markAllAsTouched();
      return;
    }
    this.guardando.set(true);
    this.errorDatos.set('');
    this.auth.actualizarPerfil(this.formDatos.getRawValue()).subscribe({
      next: p => {
        this.perfil.set(p);
        this.editando.set(false);
        this.guardando.set(false);
        this.mensajeDatos.set('Tus datos se guardaron.');
      },
      error: err => {
        this.errorDatos.set(mensajeError(err));
        this.guardando.set(false);
      },
    });
  }

  abrirClave(): void {
    this.formClave.reset();
    this.mensajeClave.set('');
    this.errorClave.set('');
    this.cambiandoClave.set(true);
  }

  guardarClave(): void {
    if (this.formClave.invalid) {
      this.formClave.markAllAsTouched();
      return;
    }
    const { actual, nueva } = this.formClave.getRawValue();
    this.guardando.set(true);
    this.errorClave.set('');
    this.auth.cambiarClave(actual, nueva).subscribe({
      next: r => {
        this.mensajeClave.set(r.mensaje);
        this.cambiandoClave.set(false);
        this.guardando.set(false);
      },
      error: err => {
        this.errorClave.set(mensajeError(err));
        this.guardando.set(false);
      },
    });
  }

  salir(): void {
    this.auth.logout();
    this.router.navigate(['/']);
  }
}
