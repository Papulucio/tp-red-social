/**
 * Archivo: app.service.ts
 * Propósito: servicio mínimo que devuelve el texto de saludo de la API. (S1)
 * Miembros y comunicación:
 *  - getHello
 * Se comunica con: app.controller.ts:19, que lo llama, y app.module.ts, que lo provee.
 */
import { Injectable } from '@nestjs/common';

@Injectable() // @Injectable registra el servicio
// Clase del servicio base; declarada en app.module.ts:41.
export class AppService { // clase del servicio base
  // Método que devuelve el saludo; llamado en app.controller.ts:19.
  getHello(): string { // devuelve un saludo fijo (S1)
    return 'Hello World!'; // texto de saludo
  } // cierra el método
} // cierra la clase
