/**
 * Archivo: shared/confirm-dialog/confirm.service.ts
 * Propósito: abre un diálogo de confirmación y devuelve un observable con la decisión. (S4)
 * Miembros y comunicación:
 *  - abrir
 * Se comunica con: ConfirmDialogComponent y con publicacion-card.component.ts:279, usuarios.component.ts:217 y session-expiry.service.ts:30.
 */
import { inject, Injectable } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { map, Observable } from 'rxjs';
import {
  ConfirmDialogComponent,
  ConfirmDialogData,
} from '../confirm-dialog/confirm-dialog.component';

@Injectable({ providedIn: 'root' }) // @Injectable del servicio como singleton
// Clase del servicio de confirmación; inyectado en los componentes que confirman acciones.
export class ConfirmService { // clase del servicio de confirmación
  private readonly dialog = inject(MatDialog); // MatDialog inyectado ((S4))

  // Abre el diálogo y devuelve true o false; llamado desde publicacion-card.component.ts:279, usuarios.component.ts:217 y session-expiry.service.ts:30.
  abrir(data: ConfirmDialogData): Observable<boolean> { // abre el diálogo de confirmación (S4)
    return this.dialog // abre el diálogo
      .open(ConfirmDialogComponent, { // usa ConfirmDialogComponent
        data, // pasa los datos
        width: '420px', // ancho del diálogo
        autoFocus: false, // sin autofocus
        panelClass: 'confirm-dialog-panel', // clase del panel
      }) // cierra la configuración
      .afterClosed() // espera el cierre
      .pipe(map((resultado) => resultado === true)); // convierte el resultado a booleano
  } // cierra el método
} // cierra la clase
