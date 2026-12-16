/**
 * Archivo: main.ts
 * Propósito: punto de entrada que arranca la aplicación Angular con su configuración. (S1)
 * Miembros y comunicación:
 *  - bootstrapApplication
 * Se comunica con: app/app.ts (componente raíz) y app/app.config.ts (providers).
 */
import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

// Arranque de la aplicación; es el primer código que se ejecuta.
bootstrapApplication(App, appConfig) // inicia la app con App y appConfig; extra?do de frontend/src/app/app.config.ts:18, frontend/src/app/app.ts:51
  .catch((err) => console.error(err)); // registra en consola cualquier error de arranque
