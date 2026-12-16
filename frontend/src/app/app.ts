/**
 * Archivo: app/app.ts
 * Propósito: componente raíz con la barra de navegación, arranque de sesión y cierre de sesión. (S1)
 * Miembros y comunicación:
 *  - App
 *  - auth
 *  - urlImagen
 *  - router
 *  - constructor
 *  - cerrarSesion
 * Se comunica con: app.html (plantilla, ej. app.html:98 cerrarSesion/app.html:119 splash), AuthService, SessionExpiryService, la utilidad asset-url y la directiva SoloAdminDirective.
 */
import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatToolbarModule } from '@angular/material/toolbar';
import {
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
} from '@angular/router';
import { AuthService } from './core/services/auth.service';
import { SessionExpiryService } from './core/services/session-expiry.service';
import { urlImagen } from './core/utils/asset-url';
import { SoloAdminDirective } from './shared/directives/solo-admin.directive';
import { SplashComponent } from './shared/splash/splash.component';

@Component({ // decorador de componente
  selector: 'app-root', // selector de la app (S1)
  imports: [ // importa componentes y módulos (S1)
    RouterOutlet, // salida del router
    RouterLink, // enlaces del router
    RouterLinkActive, // resalta el enlace activo
    MatToolbarModule, // módulo de barra de herramientas
    MatButtonModule, // módulo de botones
    MatIconModule, // módulo de íconos
    MatMenuModule, // módulo de menú
    MatDividerModule, // módulo de separadores
    MatChipsModule, // módulo de chips
    SplashComponent, // componente de splash; extra?do de frontend/src/app/shared/splash/splash.component.ts:18
    SoloAdminDirective, // directiva de solo administrador; extra?do de frontend/src/app/shared/directives/solo-admin.directive.ts:22
  ], // cierra el arreglo de imports
  templateUrl: './app.html', // plantilla externa (S1)
  styleUrl: './app.css', // estilos externos (S1)
}) // cierra el decorador
// Clase raíz de la aplicación; arrancada en main.ts:13.
export class App { // clase raíz
  readonly auth = inject(AuthService); // servicio de autenticación expuesto a la plantilla; extra?do de frontend/src/app/core/services/auth.service.ts:46 (S1)
  readonly urlImagen = urlImagen; // utilidad para construir urls de imagen; extra?do de frontend/src/app/core/utils/asset-url.ts:11 (S1)
  private readonly router = inject(Router); // router inyectado

  // Constructor que activa la expiración de sesión e inicializa la autenticación.
  constructor() { // constructor
    inject(SessionExpiryService); // instancia el servicio que vigila la expiración; extra?do de frontend/src/app/core/services/session-expiry.service.ts:17
    this.auth.inicializar(); // inicializa la sesión existente; extra?do de frontend/src/app/core/services/auth.service.ts:104
  } // cierra el constructor

  // Cierra la sesi?n; se invoca desde app.html:98.
  cerrarSesion(): void { // método para cerrar sesión (S3)
    this.auth.logout(); // elimina la sesión; extra?do de frontend/src/app/core/services/auth.service.ts:165
    void this.router.navigate(['/login']); // navega al login
  } // cierra el método
} // cierra la clase
