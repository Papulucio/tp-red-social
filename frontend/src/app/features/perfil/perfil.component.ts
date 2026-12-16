/**
 * Archivo: features/perfil/perfil.component.ts
 * Propósito: muestra el perfil público de un usuario con sus publicaciones y permite editarlo si es propio. (S5)
 * Miembros y comunicación:
 *  - ngOnInit
 *  - esPropio
 *  - abrirEditar
 *  - actualizar
 *  - eliminar
 * Se comunica con: perfil.component.html:2 (plantilla), UserService, AuthService, ActivatedRoute, PublicacionCardComponent y PerfilFormDialogComponent.
 */
import { DatePipe } from '@angular/common';
import { Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialog } from '@angular/material/dialog';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { switchMap } from 'rxjs';
import { PerfilPublicoResponse } from '../../core/models/perfil.model';
import { Post } from '../../core/models/post.model';
import { User } from '../../core/models/user.model';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';
import { UserService } from '../../core/services/user.service';
import { urlImagen } from '../../core/utils/asset-url';
import { extraerMensajeError } from '../../core/utils/error-message';
import { PublicacionCardComponent } from '../publicaciones/publicacion-card/publicacion-card.component';
import { PerfilFormDialogComponent } from '../mi-perfil/perfil-form-dialog/perfil-form-dialog.component';

@Component({ // decorador de componente
  selector: 'app-perfil', // selector app-perfil (S5)
  imports: [ // imports (S5)
    DatePipe, // pipe de fecha
    PublicacionCardComponent, // tarjeta de publicación; extra?do de frontend/src/app/features/publicaciones/publicacion-card/publicacion-card.component.ts:76
    MatCardModule, // módulo de tarjeta
    MatButtonModule, // módulo de botón
    MatIconModule, // módulo de ícono
    MatChipsModule, // módulo de chips
    MatDividerModule, // módulo de separador
    MatProgressSpinnerModule, // módulo de spinner
  ], // cierra los imports
  templateUrl: './perfil.component.html', // plantilla externa (S5)
  styleUrl: './perfil.component.css', // estilos externos (S5)
}) // cierra el decorador
// Clase del componente de perfil; cargado por las rutas /perfil/:id y /mi-perfil.
export class PerfilComponent implements OnInit { // clase del componente
  // Ruta activa inyectada.
  private readonly route = inject(ActivatedRoute); // ActivatedRoute inyectado
  // DestroyRef para cancelar suscripciones. ((S5))
  private readonly destroyRef = inject(DestroyRef); // DestroyRef inyectado
  // Servicio de autenticación inyectado.
  private readonly auth = inject(AuthService); // AuthService inyectado; extra?do de frontend/src/app/core/services/auth.service.ts:46
  // Servicio de usuarios inyectado.
  private readonly userService = inject(UserService); // UserService inyectado; extra?do de frontend/src/app/core/services/user.service.ts:24
  // Servicio de diálogos inyectado. ((S5))
  private readonly dialog = inject(MatDialog); // MatDialog inyectado
  // Servicio de notificaciones inyectado.
  private readonly notificacion = inject(NotificationService); // NotificationService inyectado; extra?do de frontend/src/app/core/services/notification.service.ts:15

  // Servicio de autenticación expuesto a la plantilla.
  readonly authService = this.auth; // expone AuthService a la plantilla (S5)
  // Utilidad de URLs de imagen; usada en la plantilla.
  readonly urlImagen = urlImagen; // utilidad de URLs de imagen; extra?do de frontend/src/app/core/utils/asset-url.ts:11 (S5)
  // Perfil cargado; usado en la plantilla.
  readonly perfil = signal<PerfilPublicoResponse | null>(null); // señal con el perfil; extra?do de frontend/src/app/core/models/perfil.model.ts:12 (S5)
  // Señal de carga; usada en la plantilla.
  readonly cargando = signal(true); // señal de carga (S5)

  // Indica si el perfil es del usuario actual; usado en la plantilla.
  readonly esPropio = computed(() => { // indica si el perfil es propio (S5)
    const actual = this.perfil(); // lee el perfil cargado
    return !!actual && actual.usuario._id === this.auth.currentUser()?._id; // compara el id con el del usuario actual; extra?do de frontend/src/app/core/services/auth.service.ts:64
  }); // cierra el computed

  // Carga el perfil según el id de la ruta.
  ngOnInit(): void { // hook de inicialización (S5)
    this.route.paramMap // escucha los parámetros de la ruta
      .pipe( // encadena operadores
        takeUntilDestroyed(this.destroyRef), // cancela al destruir el componente
        switchMap((params) => { // cambia a la petición del perfil
          const id = params.get('id') ?? this.auth.currentUser()?._id ?? ''; // toma el id de la ruta o del usuario; extra?do de frontend/src/app/core/services/auth.service.ts:64
          this.cargando.set(true); // activa el estado de carga
          return this.userService.obtenerPerfil(id); // pide el perfil público; extra?do de frontend/src/app/core/services/user.service.ts:43
        }), // cierra el switchMap
      ) // cierra el pipe
      .subscribe({ // se suscribe
        next: (perfil) => { // al responder
          this.perfil.set(perfil); // setea el perfil
          this.cargando.set(false); // quita el estado de carga
        }, // cierra el next
        error: (error: unknown) => { // si hay error
          this.perfil.set(null); // limpia el perfil
          this.cargando.set(false); // quita el estado de carga
          this.notificacion.error(extraerMensajeError(error)); // muestra el error; extra?do de frontend/src/app/core/utils/error-message.ts:11
        }, // cierra el error
      }); // cierra la suscripción
  } // cierra el método

  // Abre el diálogo de edición si es el perfil propio.
  abrirEditar(): void { // método para editar el perfil (S5)
    const actual = this.perfil(); // lee el perfil actual
    if (!actual) { // si no hay perfil
      return; // sale del método
    } // cierra el if
    this.dialog // abre el diálogo
      .open(PerfilFormDialogComponent, { // usa el diálogo de edición; extra?do de frontend/src/app/features/mi-perfil/perfil-form-dialog/perfil-form-dialog.component.ts:51
        data: actual.usuario, // pasa el usuario como dato
        width: '560px', // ancho del diálogo
        maxWidth: '95vw', // ancho máximo
        autoFocus: false, // sin autofocus
      }) // cierra la configuración
      .afterClosed() // espera el cierre
      .subscribe((actualizado?: User) => { // se suscribe al resultado; extra?do de frontend/src/app/core/models/user.model.ts:13
        if (!actualizado) { // si no hubo cambios
          return; // sale del método
        } // cierra el if
        this.auth.updateCurrentUser(actualizado); // actualiza el usuario actual; extra?do de frontend/src/app/core/services/auth.service.ts:178
        this.perfil.update((valor) => // actualiza el perfil
          valor ? { ...valor, usuario: actualizado } : valor, // reemplaza el usuario
        ); // cierra el update
        this.notificacion.success('Perfil actualizado'); // notifica éxito; extra?do de frontend/src/app/core/services/notification.service.ts:19
      }); // cierra la suscripción
  } // cierra el método

  // Actualiza una publicación de la lista.
  actualizar(publicacion: Post): void { // reemplaza una publicación actualizada; extra?do de frontend/src/app/core/models/post.model.ts:32 (S5)
    this.perfil.update((valor) => // actualiza el perfil
      valor // si hay perfil
        ? { // abre el objeto
            ...valor, // conserva el perfil
            publicaciones: valor.publicaciones.map((p) => // mapea las publicaciones (S5)
              p._id === publicacion._id ? publicacion : p, // reemplaza la que coincide
            ), // cierra el map
          } // cierra el objeto
        : valor, // si no hay perfil lo deja igual
    ); // cierra el update
  } // cierra el método

  // Elimina una publicación de la lista.
  eliminar(id: string): void { // quita una publicación eliminada (S5)
    this.perfil.update((valor) => // actualiza el perfil
      valor // si hay perfil
        ? { // abre el objeto
            ...valor, // conserva el perfil
            publicaciones: valor.publicaciones.filter((p) => p._id !== id), // filtra las publicaciones (S5)
          } // cierra el objeto
        : valor, // si no hay perfil lo deja igual
    ); // cierra el update
  } // cierra el método
} // cierra la clase
