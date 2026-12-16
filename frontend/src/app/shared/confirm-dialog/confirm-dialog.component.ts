/**
 * Archivo: shared/confirm-dialog/confirm-dialog.component.ts
 * Propósito: diálogo genérico de confirmación con botones de aceptar y cancelar. (S4)
 * Miembros y comunicación:
 *  - ConfirmDialogData
 *  - confirmar
 *  - cancelar
 * Se comunica con: confirm-dialog.component.html:2 (plantilla) y ConfirmService, que lo abre.
 */
import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';

// Datos de configuración del diálogo; usados por ConfirmService.abrir.
export interface ConfirmDialogData { // datos del diálogo
  titulo: string; // título (S4)
  mensaje: string; // mensaje (S4)
  textoConfirmar?: string; // texto del botón confirmar (S4)
  textoCancelar?: string; // texto del botón cancelar (S4)
  peligro?: boolean; // si es una acción peligrosa (S4)
} // cierra la interfaz

@Component({ // decorador de componente
  selector: 'app-confirm-dialog', // selector app-confirm-dialog (S4)
  imports: [MatDialogModule, MatButtonModule, MatIconModule], // imports de la plantilla (S4)
  templateUrl: './confirm-dialog.component.html', // plantilla externa (S4)
  styleUrl: './confirm-dialog.component.css', // estilos externos (S4)
}) // cierra el decorador
// Clase del diálogo de confirmación; abierto desde ConfirmService.abrir.
export class ConfirmDialogComponent { // clase del diálogo
  readonly data = inject<ConfirmDialogData>(MAT_DIALOG_DATA); // datos inyectados (S4)
  private readonly dialogRef = inject(MatDialogRef<ConfirmDialogComponent>); // referencia del diálogo inyectada

  // Confirma el diálogo; se invoca desde la plantilla.
  confirmar(): void { // confirma (S4)
    this.dialogRef.close(true); // cierra con true
  } // cierra el método

  // Cancela el diálogo; se invoca desde la plantilla.
  cancelar(): void { // cancela (S4)
    this.dialogRef.close(false); // cierra con false
  } // cierra el método
} // cierra la clase
