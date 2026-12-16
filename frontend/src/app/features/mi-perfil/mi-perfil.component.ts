/**
 * Archivo: features/mi-perfil/mi-perfil.component.ts
 * Propósito: muestra el perfil del usuario autenticado con sus últimas publicaciones y edición. (S2)
 * Miembros y comunicación:
 *  - ngOnInit
 *  - cargarPublicaciones
 *  - abrirEditar
 *  - actualizar
 *  - eliminar
 * Se comunica con: mi-perfil.component.html:2 (plantilla), AuthService, UserService, PostService, PublicacionCardComponent y PerfilFormDialogComponent.
 */
import { DatePipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialog } from '@angular/material/dialog';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Post } from '../../core/models/post.model';
import { User } from '../../core/models/user.model';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';
import { PostService } from '../../core/services/post.service';
import { UserService } from '../../core/services/user.service';
import { urlImagen } from '../../core/utils/asset-url';
import { extraerMensajeError } from '../../core/utils/error-message';
import { PublicacionCardComponent } from '../publicaciones/publicacion-card/publicacion-card.component';
import { PerfilFormDialogComponent } from './perfil-form-dialog/perfil-form-dialog.component';

@Component({ // decorador de componente
  selector: 'app-mi-perfil', // selector app-mi-perfil (S2)
  imports: [ // imports (S2)
    DatePipe, // pipe de fecha
    PublicacionCardComponent, // tarjeta de publicación; extra?do de frontend/src/app/features/publicaciones/publicacion-card/publicacion-card.component.ts:76
    MatCardModule, // módulo de tarjeta
    MatButtonModule, // módulo de botón
    MatIconModule, // módulo de ícono
    MatChipsModule, // módulo de chips
    MatDividerModule, // módulo de separador
    MatProgressSpinnerModule, // módulo de spinner
  ], // cierra los imports
  templateUrl: './mi-perfil.component.html', // plantilla externa (S2)
  styleUrl: './mi-perfil.component.css', // estilos externos (S2)
}) // cierra el decorador
// Clase del componente de mi perfil.
export class MiPerfilComponent implements OnInit { // clase del componente
  // Servicio de autenticación inyectado.
  private readonly auth = inject(AuthService); // AuthService inyectado; extra?do de frontend/src/app/core/services/auth.service.ts:46
  // Servicio de usuarios inyectado. ((S2))
  private readonly userService = inject(UserService); // UserService inyectado; extra?do de frontend/src/app/core/services/user.service.ts:24
  // Servicio de publicaciones inyectado.
  private readonly postService = inject(PostService); // PostService inyectado; extra?do de frontend/src/app/core/services/post.service.ts:55
  // Servicio de diálogos inyectado.
  private readonly dialog = inject(MatDialog); // MatDialog inyectado
  // Servicio de notificaciones inyectado. ((S2))
  private readonly notificacion = inject(NotificationService); // NotificationService inyectado; extra?do de frontend/src/app/core/services/notification.service.ts:15

  // Usuario actual; usado en la plantilla.
  readonly usuario = this.auth.currentUser; // expone el usuario actual (S2)
  // Utilidad de URLs de imagen; usada en la plantilla.
  readonly urlImagen = urlImagen; // utilidad de URLs de imagen; extra?do de frontend/src/app/core/utils/asset-url.ts:11 (S2)
  // Publicaciones del usuario; usadas en la plantilla.
  readonly publicaciones = signal<Post[]>([]); // señal con las publicaciones; extra?do de frontend/src/app/core/models/post.model.ts:32 (S2)
  // Señal de carga; usada en la plantilla.
  readonly cargando = signal(true); // señal de carga (S2)

  // Inicializa perfil y publicaciones al entrar.
  ngOnInit(): void { // hook de inicialización (S2)
    const usuario = this.usuario(); // lee el usuario actual
    if (!usuario) { // si no hay usuario
      return; // sale del método
    } // cierra el if

    this.userService.obtenerPerfil(usuario._id).subscribe({ // trae el perfil y se suscribe; extra?do de frontend/src/app/core/services/user.service.ts:43
      next: (respuesta) => this.auth.updateCurrentUser(respuesta.usuario), // actualiza el usuario con los datos frescos; extra?do de frontend/src/app/core/services/auth.service.ts:178
      error: () => undefined, // ignora errores
    }); // cierra la suscripción

    this.cargarPublicaciones(); // carga las publicaciones
  } // cierra el hook

  // Carga las últimas publicaciones del usuario.
  cargarPublicaciones(): void { // método que carga publicaciones (S2)
    const usuario = this.usuario(); // lee el usuario actual
    if (!usuario) { // si no hay usuario
      return; // sale del método
    } // cierra el if
    this.cargando.set(true); // activa el estado de carga
    this.postService // lista publicaciones del usuario
      .listar({ userId: usuario._id, sort: 'fecha', limit: 3, offset: 0 }) // con orden por fecha y límite 3
      .subscribe({ // se suscribe
        next: (respuesta) => { // al responder
          this.publicaciones.set(respuesta.publicaciones); // setea las publicaciones
          this.cargando.set(false); // quita el estado de carga
        }, // cierra el next
        error: (error: unknown) => { // si hay error
          this.cargando.set(false); // quita el estado de carga
          this.notificacion.error(extraerMensajeError(error)); // muestra el error; extra?do de frontend/src/app/core/utils/error-message.ts:11
        }, // cierra el error
      }); // cierra la suscripción
  } // cierra el método

  // Abre el diálogo de edición de perfil; se invoca desde la plantilla.
  abrirEditar(): void { // método para editar el perfil (S2)
    const usuario = this.usuario(); // lee el usuario actual
    if (!usuario) { // si no hay usuario
      return; // sale del método
    } // cierra el if
    this.dialog // abre el diálogo
      .open(PerfilFormDialogComponent, { // usa el diálogo de edición de perfil; extra?do de frontend/src/app/features/mi-perfil/perfil-form-dialog/perfil-form-dialog.component.ts:51
        data: usuario, // pasa el usuario como dato
        width: '560px', // ancho del diálogo
        maxWidth: '95vw', // ancho máximo
        autoFocus: false, // sin autofocus
      }) // cierra la configuración
      .afterClosed() // espera el cierre
      .subscribe((actualizado?: User) => { // se suscribe al resultado; extra?do de frontend/src/app/core/models/user.model.ts:13
        if (actualizado) { // si hubo cambios
          this.auth.updateCurrentUser(actualizado); // actualiza el usuario actual; extra?do de frontend/src/app/core/services/auth.service.ts:178
          this.notificacion.success('Perfil actualizado'); // notifica éxito; extra?do de frontend/src/app/core/services/notification.service.ts:19
        } // cierra el if
      }); // cierra la suscripción
  } // cierra el método

  // Actualiza una publicación de la lista; usado por los eventos de PublicacionCardComponent.
  actualizar(publicacion: Post): void { // reemplaza una publicación actualizada; extra?do de frontend/src/app/core/models/post.model.ts:32 (S2)
    this.publicaciones.update((lista) => // actualiza la lista
      lista.map((p) => (p._id === publicacion._id ? publicacion : p)), // reemplaza el elemento por id
    ); // cierra el update
  } // cierra el método

  // Elimina una publicación de la lista; usado por los eventos de PublicacionCardComponent.
  eliminar(id: string): void { // quita una publicación eliminada (S2)
    this.publicaciones.update((lista) => lista.filter((p) => p._id !== id)); // filtra por id
  } // cierra el método
} // cierra la clase
