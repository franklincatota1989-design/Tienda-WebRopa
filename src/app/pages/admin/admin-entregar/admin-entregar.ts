import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

// Panel → Entregar: si no se puede escanear el QR, se escribe o pega el código
// (o el enlace completo del QR) y se abre la página de verificación.
@Component({
  imports: [FormsModule],
  selector: 'app-admin-entregar',
  templateUrl: './admin-entregar.html',
})
export class AdminEntregar {
  private router = inject(Router);
  protected texto = '';
  protected error = signal('');

  buscar(): void {
    // Acepta el código solo o el enlace completo: se extrae el UUID
    const codigo = this.texto.match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i)?.[0];
    if (!codigo) {
      this.error.set('Escribe o pega el código del QR (o el enlace completo).');
      return;
    }
    this.router.navigate(['/verificar', codigo.toLowerCase()]);
  }
}
