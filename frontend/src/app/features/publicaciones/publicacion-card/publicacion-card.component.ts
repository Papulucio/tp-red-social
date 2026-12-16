/**
 * Archivo: features/publicaciones/publicacion-card/publicacion-card.component.ts
 * Propósito: tarjeta reutilizable de publicación con like, guardado, compartir, comentarios y borrado. (S2)
 * Miembros y comunicación:
 *  - post
 *  - currentUser
 *  - idAutor
 *  - nombreAutor
 *  - usuarioAutor
 *  - imagenAutor
 *  - inicialesAutor
 *  - nombreComentario
 *  - idComentarista
 *  - alternarComentarios
 *  - toggleLike
 *  - toggleGuardado
 *  - compartir
 *  - enviarComentario
 *  - eliminar
 * Se comunica con: publicacion-card.component.html:2 (plantilla), PostService, ConfirmService, NotificationService, CompartirDialogComponent y los componentes que lo usan (publicaciones, guardadas, compartidas, perfil, mi-perfil, detalle).
 */
import { DatePipe } from '@angular/common';
import {
  Component,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { AutorResumen, Comentario, Post } from '../../../core/models/post.model';
import { User } from '../../../core/models/user.model';
import { NotificationService } from '../../../core/services/notification.service';
import { PostService } from '../../../core/services/post.service';
import { urlImagen } from '../../../core/utils/asset-url';
import { extraerMensajeError } from '../../../core/utils/error-message';
import { ConfirmService } from '../../../shared/confirm-dialog/confirm.service';
import { ImagenFallbackDirective } from '../../../shared/directives/imagen-fallback.directive';
import { TiempoRelativoPipe } from '../../../shared/pipes/tiempo-relativo.pipe';
import { TruncarTextoPipe } from '../../../shared/pipes/truncar-texto.pipe';
import { CompartirDialogComponent } from '../compartir-dialog/compartir-dialog.component';

@Component({ // decorador de componente
  selector: 'app-publicacion-card', // selector app-publicacion-card (S2)
  imports: [ // imports (S2)
    DatePipe, // pipe de fecha
    FormsModule, // módulo de formularios
    MatCardModule, // módulo de tarjeta
    MatButtonModule, // módulo de botón
    MatIconModule, // módulo de ícono
    MatDividerModule, // módulo de separador
    MatFormFieldModule, // módulo de campo de formulario
    MatInputModule, // módulo de input
    MatProgressSpinnerModule, // módulo de spinner
    MatTooltipModule, // módulo de tooltip
    RouterLink, // enlace de router
    ImagenFallbackDirective, // directiva de imagen fallback; extra?do de frontend/src/app/shared/directives/imagen-fallback.directive.ts:16
    TiempoRelativoPipe, // pipe de tiempo relativo; extra?do de frontend/src/app/shared/pipes/tiempo-relativo.pipe.ts:15
    TruncarTextoPipe, // pipe de truncado; extra?do de frontend/src/app/shared/pipes/truncar-texto.pipe.ts:15
  ], // cierra los imports
  templateUrl: './publicacion-card.component.html', // plantilla externa (S2)
  styleUrl: './publicacion-card.component.css', // estilos externos (S2)
}) // cierra el decorador
// Clase de la tarjeta de publicación.
export class PublicacionCardComponent { // clase de la tarjeta
  // Publicación a mostrar; la pasan los componentes contenedores (entrada).
  readonly post = input.required<Post>(); // entrada de la publicación; extra?do de frontend/src/app/core/models/post.model.ts:32 (S2)
  // Usuario actual; lo pasa el contenedor (entrada).
  readonly currentUser = input<User | null>(null); // entrada del usuario actual; extra?do de frontend/src/app/core/models/user.model.ts:13 (S2)
  // Modo detalle; lo pasa el contenedor (entrada).
  readonly modoDetalle = input(false); // entrada de modo detalle (S3)
  // Muestra comentarios en línea; lo pasa el contenedor (entrada).
  readonly mostrarComentariosInline = input(true); // entrada de comentarios en línea (S3)
  // Cantidad de comentarios; lo pasa el contenedor (entrada).
  readonly comentariosCount = input<number | null>(null); // entrada de cantidad de comentarios (S3)

  // Emite la publicación actualizada hacia el contenedor (salida).
  readonly actualizado = output<Post>(); // salida de publicación actualizada; extra?do de frontend/src/app/core/models/post.model.ts:32 (S2)
  // Emite el id eliminado hacia el contenedor (salida).
  readonly eliminado = output<string>(); // salida de publicación eliminada (S2)

  // Servicio de publicaciones inyectado.
  private readonly postService = inject(PostService); // PostService inyectado; extra?do de frontend/src/app/core/services/post.service.ts:55
  // Servicio de confirmación inyectado.
  private readonly confirmService = inject(ConfirmService); // ConfirmService inyectado; extra?do de frontend/src/app/shared/confirm-dialog/confirm.service.ts:18
  // Servicio de notificaciones inyectado. ((S2))
  private readonly notificacion = inject(NotificationService); // NotificationService inyectado; extra?do de frontend/src/app/core/services/notification.service.ts:15
  // Servicio de diálogos inyectado.
  private readonly dialog = inject(MatDialog); // MatDialog inyectado

  // Utilidad de URLs de imagen; usada en la plantilla.
  readonly urlImagen = urlImagen; // utilidad de URLs de imagen; extra?do de frontend/src/app/core/utils/asset-url.ts:11 (S2)

  // Señal de like en curso; usada en la plantilla.
  readonly procesandoLike = signal(false); // señal de like en curso (S2)
  // Señal de guardado en curso; usada en la plantilla.
  readonly procesandoGuardado = signal(false); // señal de guardado en curso (S6)
  // Señal de comentario en envío; usada en la plantilla.
  readonly enviandoComentario = signal(false); // señal de comentario en envío (S3)
  // Señal de comentarios visibles; usada en la plantilla.
  readonly mostrarComentarios = signal(false); // señal de comentarios visibles (S3)
  // Texto del nuevo comentario; usado en la plantilla.
  readonly nuevoComentario = signal(''); // señal del nuevo comentario (S3)

  // Indica si el usuario es el autor; usado en la plantilla.
  readonly esAutor = computed(() => { // indica si es el autor (S2)
    const usuario = this.currentUser(); // lee el usuario actual
    return !!usuario && this.idAutor(this.post().autor) === usuario._id; // compara el id del autor
  }); // cierra el computed

  // Indica si puede eliminar; usado en la plantilla.
  readonly puedeEliminar = computed(() => { // indica si puede eliminar (S2)
    const usuario = this.currentUser(); // lee el usuario actual
    return !!usuario && (this.esAutor() || usuario.perfil === 'administrador'); // autor o administrador
  }); // cierra el computed

  // Indica si dio me gusta; usado en la plantilla.
  readonly dioLike = computed(() => { // indica si dio me gusta (S2)
    const usuario = this.currentUser(); // lee el usuario actual
    return !!usuario && this.post().meGusta.includes(usuario._id); // verifica el id en meGusta
  }); // cierra el computed

  // Indica si está guardada; usado en la plantilla.
  readonly estaGuardada = computed(() => { // indica si está guardada (S6)
    const post = this.post(); // lee la publicación
    if (typeof post.guardadoPorUsuarioActual === 'boolean') { // si el backend ya lo indica
      return post.guardadoPorUsuarioActual; // devuelve ese valor
    } // cierra el if
    const usuario = this.currentUser(); // lee el usuario actual
    return !!usuario && (post.guardados ?? []).includes(usuario._id); // verifica el id en guardados
  }); // cierra el computed

  // Cantidad de guardados; usada en la plantilla.
  readonly cantidadGuardados = computed(() => this.post().cantidadGuardados ?? this.post().guardados?.length ?? 0); // cantidad de guardados (S6)
  // Cantidad de compartidos; usada en la plantilla.
  readonly cantidadCompartidos = computed(() => this.post().cantidadCompartidos ?? 0); // cantidad de compartidos (S6)

  // Devuelve el id del autor; usado en la plantilla.
  idAutor(autor: AutorResumen | string): string { // devuelve el id del autor; extra?do de frontend/src/app/core/models/post.model.ts:17 (S2)
    return typeof autor === 'string' ? autor : autor._id; // id directo o del objeto autor
  } // cierra el método

  // Devuelve el nombre del autor; usado en la plantilla.
  nombreAutor(autor: AutorResumen | string): string { // devuelve el nombre del autor; extra?do de frontend/src/app/core/models/post.model.ts:17 (S2)
    if (typeof autor === 'string') { // si es solo id
      return 'Usuario'; // devuelve genérico
    } // cierra el if
    return `${autor.nombre} ${autor.apellido}`.trim(); // arma nombre y apellido
  } // cierra el método

  // Devuelve el usuario del autor; usado en la plantilla.
  usuarioAutor(autor: AutorResumen | string): string { // devuelve el usuario del autor; extra?do de frontend/src/app/core/models/post.model.ts:17 (S2)
    return typeof autor === 'string' ? '' : `@${autor.nombreUsuario}`; // vacío si es id, o el @usuario
  } // cierra el método

  // Devuelve la imagen del autor; usado en la plantilla.
  imagenAutor(autor: AutorResumen | string): string { // devuelve la imagen del autor; extra?do de frontend/src/app/core/models/post.model.ts:17 (S2)
    return typeof autor === 'string' ? '' : urlImagen(autor.imagenPerfil); // vacío si es id, o la URL; extra?do de frontend/src/app/core/utils/asset-url.ts:11
  } // cierra el método

  // Devuelve las iniciales del autor; usado en la plantilla.
  inicialesAutor(autor: AutorResumen | string): string { // devuelve las iniciales del autor; extra?do de frontend/src/app/core/models/post.model.ts:17 (S2)
    if (typeof autor === 'string') { // si es solo id
      return '?'; // devuelve signo de pregunta
    } // cierra el if
    return `${autor.nombre.charAt(0)}${autor.apellido.charAt(0)}`.toUpperCase(); // toma la primera letra de cada uno
  } // cierra el método

  // Devuelve el nombre del autor de un comentario; usado en la plantilla.
  nombreComentario(comentario: Comentario): string { // nombre del autor de un comentario; extra?do de frontend/src/app/core/models/post.model.ts:23 (S3)
    return this.nombreAutor(comentario.autor); // delega en nombreAutor
  } // cierra el método

  // Devuelve el id del comentarista; usado en la plantilla.
  idComentarista(comentario: Comentario): string { // id del comentarista; extra?do de frontend/src/app/core/models/post.model.ts:23 (S3)
    return typeof comentario.autor === 'string' // si el autor es un id
      ? comentario.autor // lo devuelve tal cual
      : comentario.autor._id; // si no, toma su _id
  } // cierra el método

  // Alterna la visibilidad de comentarios; se invoca desde la plantilla.
  alternarComentarios(): void { // alterna comentarios (S3)
    this.mostrarComentarios.update((valor) => !valor); // invierte la señal
  } // cierra el método

  // Da o quita me gusta; se invoca desde la plantilla.
  toggleLike(): void { // da o quita me gusta (S2)
    if (this.procesandoLike()) { // si ya procesa, sale
      return; // sale del método
    } // cierra el if
    this.procesandoLike.set(true); // marca like en curso
    const peticion = this.dioLike() // elige la petición según el estado
      ? this.postService.quitarLike(this.post()._id) // si ya dio like, quita; extra?do de frontend/src/app/core/services/post.service.ts:134
      : this.postService.darLike(this.post()._id); // si no, da like; extra?do de frontend/src/app/core/services/post.service.ts:129

    peticion.subscribe({ // se suscribe a la petición
      next: (postActualizado) => { // al responder
        this.procesandoLike.set(false); // quita el estado de procesando
        this.actualizado.emit(postActualizado); // emite la publicación actualizada
      }, // cierra el next
      error: (error: unknown) => { // si hay error
        this.procesandoLike.set(false); // quita el estado de procesando
        this.notificacion.error(extraerMensajeError(error)); // muestra el error; extra?do de frontend/src/app/core/utils/error-message.ts:11
      }, // cierra el error
    }); // cierra la suscripción
  } // cierra el método

  // Guarda o quita el guardado; se invoca desde la plantilla.
  toggleGuardado(): void { // guarda o quita el guardado (S6)
    if (this.procesandoGuardado()) { // si ya procesa, sale
      return; // sale del método
    } // cierra el if
    this.procesandoGuardado.set(true); // marca guardado en curso
    const peticion = this.estaGuardada() // elige la petición según el estado
      ? this.postService.quitarGuardado(this.post()._id) // si está guardada, quita; extra?do de frontend/src/app/core/services/post.service.ts:144
      : this.postService.guardar(this.post()._id); // si no, guarda; extra?do de frontend/src/app/core/services/post.service.ts:139

    peticion.subscribe({ // se suscribe a la petición
      next: (postActualizado) => { // al responder
        this.procesandoGuardado.set(false); // quita el estado de procesando
        this.actualizado.emit(postActualizado); // emite la publicación actualizada
      }, // cierra el next
      error: (error: unknown) => { // si hay error
        this.procesandoGuardado.set(false); // quita el estado de procesando
        this.notificacion.error(extraerMensajeError(error)); // muestra el error; extra?do de frontend/src/app/core/utils/error-message.ts:11
      }, // cierra el error
    }); // cierra la suscripción
  } // cierra el método

  // Abre el diálogo de compartir; se invoca desde la plantilla.
  compartir(): void { // abre el diálogo de compartir (S6)
    this.dialog.open(CompartirDialogComponent, { // abre el diálogo; extra?do de frontend/src/app/features/publicaciones/compartir-dialog/compartir-dialog.component.ts:51
      data: { postId: this.post()._id, titulo: this.post().titulo }, // pasa id y título de la publicación
      width: '560px', // ancho del diálogo
      maxWidth: '95vw', // ancho máximo
    }).afterClosed().subscribe((compartido?: boolean) => { // al cerrar, se suscribe
      if (compartido) { // si se compartió
        const actual = this.post(); // lee la publicación actual
        this.actualizado.emit({ // emite la publicación actualizada
          ...actual, // conserva los datos
          cantidadCompartidos: (actual.cantidadCompartidos ?? 0) + 1, // incrementa compartidos
        }); // cierra el objeto
      } // cierra el if
    }); // cierra la suscripción
  } // cierra el método

  // Envía un comentario; se invoca desde la plantilla.
  enviarComentario(): void { // envía un comentario (S3)
    const texto = this.nuevoComentario().trim(); // toma el texto sin espacios
    if (!texto || this.enviandoComentario()) { // si no hay texto o ya envía, sale
      return; // sale del método
    } // cierra el if
    this.enviandoComentario.set(true); // marca envío en curso
    this.postService.comentar(this.post()._id, texto).subscribe({ // comenta y se suscribe; extra?do de frontend/src/app/core/services/post.service.ts:183
      next: (comentario) => { // al responder
        const publicacion = this.post(); // lee la publicación actual
        this.enviandoComentario.set(false); // quita el estado de envío
        this.nuevoComentario.set(''); // limpia el campo
        this.mostrarComentarios.set(true); // muestra los comentarios
        this.actualizado.emit({ // emite la publicación actualizada
          ...publicacion, // conserva los datos
          comentarios: [comentario, ...publicacion.comentarios], // agrega el comentario al inicio
        }); // cierra el objeto
        this.notificacion.success('Comentario agregado'); // notifica éxito; extra?do de frontend/src/app/core/models/post.model.ts:23
      }, // cierra el next
      error: (error: unknown) => { // si hay error
        this.enviandoComentario.set(false); // quita el estado de envío
        this.notificacion.error(extraerMensajeError(error)); // muestra el error; extra?do de frontend/src/app/core/utils/error-message.ts:11
      }, // cierra el error
    }); // cierra la suscripción
  } // cierra el método

  // Elimina la publicación; se invoca desde la plantilla.
  eliminar(): void { // elimina la publicación (S2)
    this.confirmService // usa el servicio de confirmación
      .abrir({ // abre el diálogo
        titulo: 'Eliminar publicación', // título del diálogo
        mensaje: // mensaje del diálogo
          '¿Seguro que querés eliminar esta publicación? Se dará de baja del feed.', // texto del mensaje
        textoConfirmar: 'Eliminar', // texto del botón confirmar
        peligro: true, // marca peligro
      }) // cierra la configuración
      .subscribe((confirmado) => { // se suscribe a la respuesta
        if (!confirmado) { // si no confirma, sale
          return; // sale del método
        } // cierra el if
        this.postService.eliminar(this.post()._id).subscribe({ // elimina y se suscribe; extra?do de frontend/src/app/core/services/post.service.ts:124
          next: () => { // al responder
            this.eliminado.emit(this.post()._id); // emite el id eliminado
            this.notificacion.success('Publicación eliminada'); // notifica éxito; extra?do de frontend/src/app/core/services/notification.service.ts:19
          }, // cierra el next
          error: (error: unknown) => // si hay error
            this.notificacion.error(extraerMensajeError(error)), // muestra el error; extra?do de frontend/src/app/core/utils/error-message.ts:11
        }); // cierra el error
      }); // cierra la suscripción del diálogo
  } // cierra el método
} // cierra la clase
