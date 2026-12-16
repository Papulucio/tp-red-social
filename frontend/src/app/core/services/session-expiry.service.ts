/**
 * Archivo: core/services/session-expiry.service.ts
 * Propósito: al recibir la advertencia de sesión, pregunta si extenderla y actúa en consecuencia. (S3)
 * Miembros y comunicación:
 *  - SessionExpiryService
 *  - abrir
 * Se comunica con: SessionService, ConfirmService, AuthService y NotificationService; se instancia en app.ts:58.
 */
import { inject, Injectable } from '@angular/core';
import { AuthService } from './auth.service';
import { NotificationService } from './notification.service';
import { SessionService } from './session.service';
import { ConfirmService } from '../../shared/confirm-dialog/confirm.service';

@Injectable({ providedIn: 'root' }) // @Injectable del servicio como singleton
// Clase del servicio de expiración de sesión; instanciado en app.ts:58.
export class SessionExpiryService { // clase del servicio de expiración
  private readonly session = inject(SessionService); // servicio de sesión inyectado ((S3)); extra?do de frontend/src/app/core/services/session.service.ts:22
  private readonly confirm = inject(ConfirmService); // servicio de confirmación inyectado; extra?do de frontend/src/app/shared/confirm-dialog/confirm.service.ts:18
  private readonly auth = inject(AuthService); // servicio de autenticación inyectado; extra?do de frontend/src/app/core/services/auth.service.ts:46
  private readonly notificacion = inject(NotificationService); // servicio de notificaciones inyectado; extra?do de frontend/src/app/core/services/notification.service.ts:15

  // Constructor que escucha la advertencia de sesión.
  constructor() { // constructor
    this.session.advertencia$.subscribe(() => this.abrir()); // al recibir la advertencia abre el diálogo
  } // cierra el constructor

  // Muestra el diálogo para extender la sesión. ((S3))
  private abrir(): void { // abre el diálogo de extensión
    this.confirm // usa el servicio de confirmación
      .abrir({ // configura el diálogo
        titulo: 'Tu sesión está por expirar', // título del diálogo
        mensaje: 'Tu sesión expirará en 5 minutos. ¿Querés extenderla?', // mensaje del diálogo
        textoConfirmar: 'Extender sesión', // texto del botón confirmar
        textoCancelar: 'Dejar que expire', // texto del botón cancelar
      }) // cierra la configuración
      .subscribe((extender) => { // se suscribe a la respuesta
        if (!extender) { // si no quiere extender
          this.session.programarExpiracionFinal(); // programa la expiración final; extra?do de frontend/src/app/core/services/session.service.ts:43
          return; // sale del método
        } // cierra el if

        this.auth.refrescar().subscribe({ // si quiere extender, refresca el token; extra?do de frontend/src/app/core/services/auth.service.ts:146
          next: () => this.notificacion.success('Sesión extendida'), // notifica éxito; extra?do de frontend/src/app/core/services/notification.service.ts:19
          error: () => this.session.programarExpiracionFinal(), // si falla, programa la expiración final; extra?do de frontend/src/app/core/services/session.service.ts:43
        }); // cierra la suscripción
      }); // cierra la suscripción del diálogo
  } // cierra el método
} // cierra la clase
