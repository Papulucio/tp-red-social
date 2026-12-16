/**
 * Archivo: shared/splash/splash.component.ts
 * Propósito: pantalla de verificación de sesión que se muestra mientras se inicializa la sesión. (S3)
 * Miembros y comunicación:
 *  - SplashComponent
 * Se comunica con: app.ts:30,44 (lo importa y lo registra) y app.html:116,119 (se renderiza en el @else de sesionLista()).
 */
import { Component } from '@angular/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

@Component({ // decorador de componente
  selector: 'app-splash', // selector app-splash (S3)
  imports: [MatProgressSpinnerModule], // imports de la plantilla (S3)
  templateUrl: './splash.component.html', // plantilla externa (S3)
  styleUrl: './splash.component.css', // estilos externos (S3)
}) // cierra el decorador
// Clase del componente splash; usado en app.ts:30,44 y app.html:116,119.
export class SplashComponent {} // clase del componente
