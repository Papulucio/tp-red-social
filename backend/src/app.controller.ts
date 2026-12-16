/**
 * Archivo: app.controller.ts
 * Propósito: controlador raíz con un endpoint de saludo para verificar que la API responde. (S1)
 * Miembros y comunicación:
 *  - getHello
 * Se comunica con: app.service.ts, que provee el texto, y app.module.ts, que lo declara.
 */
import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service.js';

@Controller() // controlador sin prefijo de ruta
// Clase controlador raíz; declarada en app.module.ts:40.
export class AppController { // clase controlador de la app
  constructor(private readonly appService: AppService) {} // inyecta AppService; extra?do de backend/src/app.service.ts:12

  @Get() // define la ruta GET / ((S1))
  // Método de saludo; atiende GET /.
  getHello(): string { // manejador que devuelve un saludo (S1)
    return this.appService.getHello(); // delega en AppService.getHello; extra?do de backend/src/app.service.ts:14
  } // cierra el método
} // cierra la clase
