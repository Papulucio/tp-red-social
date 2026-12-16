/**
 * Archivo: shared/directives/solo-admin.directive.ts
 * Propósito: muestra un bloque de la plantilla solo si el usuario es administrador. (S4)
 * Miembros y comunicación:
 *  - SoloAdminDirective
 * Se comunica con: app.html:48 (barra de navegaci?n) y AuthService, del que lee isAdmin.
 */
import {
  Directive,
  TemplateRef,
  ViewContainerRef,
  effect,
  inject,
} from '@angular/core';
import { AuthService } from '../../core/services/auth.service';

@Directive({ // decorador de directiva
  selector: '[appSoloAdmin]', // selector con appSoloAdmin (S4)
  standalone: true, // directiva standalone (S4)
}) // cierra el decorador
// Clase de la directiva; usada en app.html:48.
export class SoloAdminDirective { // clase de la directiva
  // Servicio de autenticación inyectado.
  private readonly auth = inject(AuthService); // AuthService inyectado; extra?do de frontend/src/app/core/services/auth.service.ts:46
  // Plantilla a renderizar condicionalmente. ((S4))
  private readonly templateRef = inject(TemplateRef<unknown>); // referencia a la plantilla
  // Contenedor donde se inserta o quita la plantilla.
  private readonly viewContainer = inject(ViewContainerRef); // contenedor de vistas
  // Indica si el bloque está visible actualmente.
  private visible = false; // estado de visibilidad

  // Constructor que reacciona a los cambios del perfil.
  constructor() { // constructor
    effect(() => { // efecto reactivo al perfil
      const esAdmin = this.auth.isAdmin(); // lee si es administrador; extra?do de frontend/src/app/core/services/auth.service.ts:68
      if (esAdmin && !this.visible) { // si es admin y no está visible
        this.viewContainer.createEmbeddedView(this.templateRef); // inserta la plantilla
        this.visible = true; // marca visible
      } else if (!esAdmin && this.visible) { // si dejó de ser admin y estaba visible
        this.viewContainer.clear(); // quita la plantilla
        this.visible = false; // marca no visible
      } // cierra el if
    }); // cierra el effect
  } // cierra el constructor
} // cierra la clase
