/**
 * Archivo: core/services/session.service.ts
 * Propósito: maneja los temporizadores que avisan y luego expiran una sesión inactiva.
 * Miembros y comunicación:
 *  - advertencia$
 *  - expirado$
 *  - start
 *  - programarExpiracionFinal
 *  - clear
 *  - limpiarAdvertencia
 *  - limpiarExpiracion
 * Se comunica con: AuthService (que lo usa en login, refresco y logout) y SessionExpiryService.
 */
import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

const ADVERTENCIA_MS = 10 * 60 * 1000; // tiempo hasta la advertencia (10 minutos)
const EXPIRACION_MS = 5 * 60 * 1000; // tiempo de espera tras la advertencia (5 minutos)

@Injectable({ providedIn: 'root' }) // @Injectable del servicio como singleton
// Clase del servicio de tiempos de sesión; inyectado en AuthService y SessionExpiryService.
export class SessionService { // clase del servicio de sesión
  private readonly advertencia = new Subject<void>(); // subject de advertencia
  private readonly expirado = new Subject<void>(); // subject de expiración
  private timerAdvertencia: ReturnType<typeof setTimeout> | null = null; // temporizador de advertencia
  private timerExpiracion: ReturnType<typeof setTimeout> | null = null; // temporizador de expiración

  // Emite cuando la sesión está por expirar; escuchado en session-expiry.service.ts:25.
  readonly advertencia$ = this.advertencia.asObservable(); // expone la advertencia como observable
  // Emite cuando la sesión expiró; escuchado en auth.service.ts:83.
  readonly expirado$ = this.expirado.asObservable(); // expone la expiración como observable

  // Arranca el temporizador de advertencia; llamado en auth.service.ts:159 y :157.
  start(): void { // inicia el temporizador de advertencia (S3)
    this.clear(); // limpia temporizadores previos
    this.timerAdvertencia = setTimeout(() => { // programa la advertencia
      this.timerAdvertencia = null; // limpia la referencia
      this.advertencia.next(); // emite la advertencia
    }, ADVERTENCIA_MS); // con el tiempo configurado
  } // cierra el método

  // Programa la expiración final; llamado en session-expiry.service.ts:39 y :34.
  programarExpiracionFinal(): void { // programa la expiración final (S3)
    this.limpiarAdvertencia(); // cancela la advertencia
    this.limpiarExpiracion(); // cancela expiración previa
    this.timerExpiracion = setTimeout(() => { // programa la expiración
      this.timerExpiracion = null; // limpia la referencia
      this.expirado.next(); // emite la expiración
    }, EXPIRACION_MS); // con el tiempo configurado
  } // cierra el método

  // Limpia los temporizadores; llamado en auth.service.ts:166.
  clear(): void { // limpia todos los temporizadores (S3)
    this.limpiarAdvertencia(); // cancela la advertencia
    this.limpiarExpiracion(); // cancela la expiración
  } // cierra el método

  // Cancela el temporizador de advertencia.
  private limpiarAdvertencia(): void { // cancela el temporizador de advertencia
    if (this.timerAdvertencia !== null) { // si está activo
      clearTimeout(this.timerAdvertencia); // lo cancela
      this.timerAdvertencia = null; // limpia la referencia
    } // cierra el if
  } // cierra el método

  // Cancela el temporizador de expiración.
  private limpiarExpiracion(): void { // cancela el temporizador de expiración
    if (this.timerExpiracion !== null) { // si está activo
      clearTimeout(this.timerExpiracion); // lo cancela
      this.timerExpiracion = null; // limpia la referencia
    } // cierra el if
  } // cierra el método
} // cierra la clase
