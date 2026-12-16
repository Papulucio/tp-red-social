/**
 * Archivo: app/app.routes.ts
 * Propósito: define el mapa de rutas de la SPA con carga diferida y guards de autenticación y administración. (S1)
 * Miembros y comunicación:
 *  - routes
 * Se comunica con: app.config.ts:22, que registra las rutas; los guards admin.guard, auth.guard, guest.guard y mi-perfil-redirect.guard; y los componentes de features.
 */
import { Routes } from '@angular/router';
import { adminGuard } from './core/guards/admin.guard';
import { authGuard } from './core/guards/auth.guard';
import { guestGuard } from './core/guards/guest.guard';
import { redirectMiPerfilGuard } from './core/guards/mi-perfil-redirect.guard';

// Arreglo de rutas de la aplicación; registrado en app.config.ts:22. ((S1))
export const routes: Routes = [ // rutas de la SPA
  { path: '', pathMatch: 'full', redirectTo: 'publicaciones' }, // la raíz redirige a publicaciones
  { // ruta de login
    path: 'login', // ruta login
    canActivate: [guestGuard], // solo invitados; extra?do de frontend/src/app/core/guards/guest.guard.ts:14
    loadComponent: () => // carga diferida del componente
      import('./features/auth/login/login.component').then( // importa el componente de login
        (m) => m.LoginComponent, // resuelve LoginComponent
      ), // cierra el import
  }, // cierra la ruta login
  { // ruta de registro
    path: 'registro', // ruta registro
    canActivate: [guestGuard], // solo invitados; extra?do de frontend/src/app/core/guards/guest.guard.ts:14
    loadComponent: () => // carga diferida
      import('./features/auth/registro/registro.component').then( // importa el componente de registro
        (m) => m.RegistroComponent, // resuelve RegistroComponent
      ), // cierra el import
  }, // cierra la ruta registro
  { // ruta de publicaciones
    path: 'publicaciones', // ruta publicaciones
    canActivate: [authGuard], // requiere sesión; extra?do de frontend/src/app/core/guards/auth.guard.ts:14
    loadComponent: () => // carga diferida
      import('./features/publicaciones/publicaciones.component').then( // importa publicaciones
        (m) => m.PublicacionesComponent, // resuelve PublicacionesComponent
      ), // cierra el import
  }, // cierra la ruta
  { // ruta de guardadas
    path: 'guardadas', // ruta guardadas
    canActivate: [authGuard], // requiere sesión; extra?do de frontend/src/app/core/guards/auth.guard.ts:14
    loadComponent: () => // carga diferida
      import('./features/publicaciones/guardadas/guardadas.component').then( // importa guardadas
        (m) => m.GuardadasComponent, // resuelve GuardadasComponent
      ), // cierra el import
  }, // cierra la ruta
  { // ruta de compartidas
    path: 'compartidas', // ruta compartidas
    canActivate: [authGuard], // requiere sesión; extra?do de frontend/src/app/core/guards/auth.guard.ts:14
    loadComponent: () => // carga diferida
      import('./features/publicaciones/compartidas/compartidas.component').then( // importa compartidas
        (m) => m.CompartidasComponent, // resuelve CompartidasComponent
      ), // cierra el import
  }, // cierra la ruta
  { // ruta de detalle de publicación
    path: 'publicacion/:id', // ruta con parámetro :id
    canActivate: [authGuard], // requiere sesión; extra?do de frontend/src/app/core/guards/auth.guard.ts:14
    loadComponent: () => // carga diferida
      import( // importa el detalle
        './features/publicaciones/publicacion-detalle/publicacion-detalle.component' // ruta del componente
      ).then((m) => m.PublicacionDetalleComponent), // resuelve PublicacionDetalleComponent
  }, // cierra la ruta
  { // ruta de perfil ajeno
    path: 'perfil/:id', // ruta con parámetro :id
    canActivate: [authGuard], // requiere sesión; extra?do de frontend/src/app/core/guards/auth.guard.ts:14
    loadComponent: () => // carga diferida
      import('./features/perfil/perfil.component').then( // importa el perfil
        (m) => m.PerfilComponent, // resuelve PerfilComponent
      ), // cierra el import
  }, // cierra la ruta
  { // ruta de mi perfil
    path: 'mi-perfil', // ruta mi-perfil
    canActivate: [authGuard, redirectMiPerfilGuard], // requiere sesión y redirige al id propio; extra?do de frontend/src/app/core/guards/auth.guard.ts:14, frontend/src/app/core/guards/mi-perfil-redirect.guard.ts:13
    loadComponent: () => // carga diferida
      import('./features/perfil/perfil.component').then( // importa el perfil
        (m) => m.PerfilComponent, // resuelve PerfilComponent
      ), // cierra el import
  }, // cierra la ruta
  { // ruta del dashboard de usuarios
    path: 'dashboard/usuarios', // ruta dashboard/usuarios
    canActivate: [authGuard, adminGuard], // requiere sesión y ser administrador; extra?do de frontend/src/app/core/guards/admin.guard.ts:14, frontend/src/app/core/guards/auth.guard.ts:14
    loadComponent: () => // carga diferida
      import('./features/dashboard/usuarios/usuarios.component').then( // importa usuarios
        (m) => m.UsuariosComponent, // resuelve UsuariosComponent
      ), // cierra el import
  }, // cierra la ruta
  { // ruta del dashboard de estadísticas
    path: 'dashboard/estadisticas', // ruta dashboard/estadisticas
    canActivate: [authGuard], // requiere sesión; extra?do de frontend/src/app/core/guards/auth.guard.ts:14
    loadComponent: () => // carga diferida
      import('./features/dashboard/estadisticas/estadisticas.component').then( // importa estadísticas
        (m) => m.EstadisticasComponent, // resuelve EstadisticasComponent
      ), // cierra el import
  }, // cierra la ruta
  { path: '**', redirectTo: 'publicaciones' }, // comodín redirige a publicaciones
]; // cierra el arreglo de rutas
