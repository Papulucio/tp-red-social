/**
 * Archivo: app/app.config.ts
 * Propósito: define los providers globales de Angular (router, HTTP con interceptor, animaciones, gráficos y service worker).
 * Miembros y comunicación:
 *  - appConfig
 * Se comunica con: main.ts:9, que lo pasa a bootstrapApplication; app.routes.ts, que aporta las rutas; y core/interceptors/auth.interceptor.ts, que se registra en el cliente HTTP.
 */
import { ApplicationConfig, isDevMode, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withInMemoryScrolling } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { provideServiceWorker } from '@angular/service-worker';
import { provideCharts, withDefaultRegisterables } from 'ng2-charts';
import { routes } from './app.routes';
import { authInterceptor } from './core/interceptors/auth.interceptor';

// Configuración global de la aplicación; usada en main.ts:9. ((S1))
export const appConfig: ApplicationConfig = { // objeto de configuración de Angular
  providers: [ // declara los providers (S1)
    provideBrowserGlobalErrorListeners(), // captura errores globales del navegador
    provideRouter( // configura el router
      routes, // pasa las rutas de app.routes.ts; extra?do de frontend/src/app/app.routes.ts:15
      withInMemoryScrolling({ scrollPositionRestoration: 'top' }), // restaura el scroll arriba al navegar
    ), // cierra provideRouter
    provideHttpClient(withInterceptors([authInterceptor])), // cliente HTTP con el interceptor de autenticación; extra?do de frontend/src/app/core/interceptors/auth.interceptor.ts:18
    provideAnimationsAsync(), // carga las animaciones de forma asíncrona
    provideCharts(withDefaultRegisterables()), // registra los gráficos por defecto
    provideServiceWorker('ngsw-worker.js', { // registra el service worker
      enabled: !isDevMode(), // solo activo fuera de desarrollo
      registrationStrategy: 'registerWhenStable:30000', // registra cuando la app está estable
    }), // cierra provideServiceWorker
  ], // cierra el arreglo de providers
}; // cierra el objeto de configuración
