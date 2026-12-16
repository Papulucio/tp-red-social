/**
 * Archivo: core/services/notification.service.ts
 * Propósito: centraliza los avisos tipo snackbar de éxito, error e información. (S1)
 * Miembros y comunicación:
 *  - success
 *  - error
 *  - info
 * Se comunica con: todos los componentes de features que muestran avisos, apoyándose en MatSnackBar.
 */
import { inject, Injectable } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';

@Injectable({ providedIn: 'root' }) // @Injectable del servicio como singleton
// Clase del servicio de notificaciones; inyectado en los componentes de features.
export class NotificationService { // clase del servicio de notificaciones
  private readonly snackBar = inject(MatSnackBar); // snackbar de Material inyectado ((S1))

  // Muestra un aviso de éxito; llamado desde componentes como login.component.ts:88.
  success(mensaje: string): void { // aviso de éxito (S1)
    this.snackBar.open(mensaje, 'Cerrar', { // abre el snackbar
      duration: 3500, // duración de 3.5 segundos
      panelClass: 'snack-success', // clase visual de éxito
      horizontalPosition: 'end', // alineado a la derecha
      verticalPosition: 'top', // alineado arriba
    }); // cierra la configuración
  } // cierra el método

  // Muestra un aviso de error; llamado desde componentes como publicaciones.component.ts:151.
  error(mensaje: string): void { // aviso de error (S1)
    this.snackBar.open(mensaje, 'Cerrar', { // abre el snackbar
      duration: 5000, // duración de 5 segundos
      panelClass: 'snack-error', // clase visual de error
      horizontalPosition: 'end', // alineado a la derecha
      verticalPosition: 'top', // alineado arriba
    }); // cierra la configuración
  } // cierra el método

  // Muestra un aviso informativo; disponible para los componentes.
  info(mensaje: string): void { // aviso informativo (S1)
    this.snackBar.open(mensaje, 'Cerrar', { // abre el snackbar
      duration: 3500, // duración de 3.5 segundos
      panelClass: 'snack-info', // clase visual informativa
      horizontalPosition: 'end', // alineado a la derecha
      verticalPosition: 'top', // alineado arriba
    }); // cierra la configuración
  } // cierra el método
} // cierra la clase
