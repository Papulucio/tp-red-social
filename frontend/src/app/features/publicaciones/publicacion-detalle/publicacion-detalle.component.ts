/**
 * Archivo: features/publicaciones/publicacion-detalle/publicacion-detalle.component.ts
 * Propósito: muestra una publicación y sus comentarios con paginación y edición de comentarios. (S3)
 * Miembros y comunicación:
 *  - nombreAutor
 *  - idComentarista
 *  - usuarioAutor
 *  - puedeEditar
 *  - cargarMas
 *  - enviarComentario
 *  - empezarEdicion
 *  - cancelarEdicion
 *  - guardarEdicion
 *  - actualizarPost
 *  - volver
 * Se comunica con: publicacion-detalle.component.html:2 (plantilla), PostService, AuthService, ActivatedRoute y PublicacionCardComponent.
 */
import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { forkJoin, switchMap } from 'rxjs';
import { Comentario, Post } from '../../../core/models/post.model';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService } from '../../../core/services/notification.service';
import { PostService } from '../../../core/services/post.service';
import { extraerMensajeError } from '../../../core/utils/error-message';
import { PublicacionCardComponent } from '../publicacion-card/publicacion-card.component';

@Component({ // decorador de componente
  selector: 'app-publicacion-detalle', // selector app-publicacion-detalle (S3)
  imports: [ // imports (S3)
    DatePipe, // pipe de fecha
    FormsModule, // módulo de formularios
    MatButtonModule, // módulo de botón
    MatCardModule, // módulo de tarjeta
    MatChipsModule, // módulo de chips
    MatDividerModule, // módulo de separador
    MatFormFieldModule, // módulo de campo de formulario
    MatIconModule, // módulo de ícono
    MatInputModule, // módulo de input
    MatProgressSpinnerModule, // módulo de spinner
    RouterLink, // enlace de router
    PublicacionCardComponent, // tarjeta de publicación; extra?do de frontend/src/app/features/publicaciones/publicacion-card/publicacion-card.component.ts:76
  ], // cierra los imports
  templateUrl: './publicacion-detalle.component.html', // plantilla externa (S3)
  styleUrl: './publicacion-detalle.component.css', // estilos externos (S3)
}) // cierra el decorador
// Clase del componente de detalle; cargado por la ruta /publicacion/:id (app.routes.ts:57).
export class PublicacionDetalleComponent { // clase del componente
  // Ruta activa inyectada.
  private readonly route = inject(ActivatedRoute); // ActivatedRoute inyectado
  // Router inyectado. ((S3))
  private readonly router = inject(Router); // Router inyectado
  // Servicio de publicaciones inyectado.
  private readonly postService = inject(PostService); // PostService inyectado; extra?do de frontend/src/app/core/services/post.service.ts:55
  // Servicio de notificaciones inyectado.
  private readonly notificacion = inject(NotificationService); // NotificationService inyectado; extra?do de frontend/src/app/core/services/notification.service.ts:15
  // Servicio de autenticación expuesto a la plantilla.
  readonly auth = inject(AuthService); // AuthService inyectado; extra?do de frontend/src/app/core/services/auth.service.ts:46 (S3)

  // Límite de comentarios por página.
  private readonly limite = 5; // límite de comentarios
  // Id de la publicación actual.
  private publicacionId = ''; // id de la publicación

  // Publicación cargada; usada en la plantilla.
  readonly post = signal<Post | null>(null); // señal de la publicación; extra?do de frontend/src/app/core/models/post.model.ts:32 (S3)
  // Comentarios cargados; usados en la plantilla.
  readonly comentarios = signal<Comentario[]>([]); // señal de comentarios; extra?do de frontend/src/app/core/models/post.model.ts:23 (S3)
  // Total de comentarios; usado en la plantilla.
  readonly total = signal(0); // señal del total (S3)
  // Desplazamiento actual.
  readonly offset = signal(0); // señal del offset (S3)
  // Indica si hay más comentarios.
  readonly hasMore = signal(false); // señal de hay más (S3)
  // Señal de carga; usada en la plantilla.
  readonly cargando = signal(true); // señal de carga (S3)
  // Señal de carga de más; usada en la plantilla.
  readonly cargandoMas = signal(false); // señal de carga de más (S3)
  // Señal de envío de comentario; usada en la plantilla.
  readonly enviando = signal(false); // señal de envío (S3)
  // Texto del nuevo comentario; usado en la plantilla.
  readonly nuevoComentario = signal(''); // señal del nuevo comentario (S3)
  // Id del comentario en edición; usado en la plantilla.
  readonly editandoId = signal<string | null>(null); // señal del comentario en edición (S3)
  // Texto en edición; usado en la plantilla.
  readonly textoEdicion = signal(''); // señal del texto en edición (S3)
  // Señal de guardado de edición; usada en la plantilla.
  readonly guardandoEdicion = signal(false); // señal de guardado de edición (S3)

  // Constructor que carga publicación y comentarios según la ruta.
  constructor() { // constructor
    this.route.paramMap // escucha los parámetros de la ruta
      .pipe( // encadena operadores
        takeUntilDestroyed(), // cancela al destruir
        switchMap((params) => { // cambia a las peticiones
          this.publicacionId = params.get('id') ?? ''; // guarda el id de la publicación
          this.cargando.set(true); // activa el estado de carga
          return forkJoin({ // lanza ambas peticiones en paralelo
            post: this.postService.obtener(this.publicacionId), // pide la publicación; extra?do de frontend/src/app/core/services/post.service.ts:99
            comentarios: this.postService.listarComentarios(this.publicacionId, { // pide los comentarios; extra?do de frontend/src/app/core/services/post.service.ts:156
              offset: 0, // desde el inicio
              limit: this.limite, // con el límite
            }), // cierra los parámetros
          }); // cierra el forkJoin
        }), // cierra el switchMap
      ) // cierra el pipe
      .subscribe({ // se suscribe
        next: ({ post, comentarios }) => { // al responder
          this.post.set(post); // setea la publicación
          this.comentarios.set(comentarios.comentarios); // setea los comentarios
          this.total.set(comentarios.total); // setea el total
          this.offset.set(comentarios.offset + comentarios.comentarios.length); // calcula el offset
          this.hasMore.set(comentarios.hasMore); // setea si hay más
          this.cargando.set(false); // quita el estado de carga
        }, // cierra el next
        error: (error: unknown) => { // si hay error
          this.cargando.set(false); // quita el estado de carga
          this.notificacion.error(extraerMensajeError(error)); // muestra el error; extra?do de frontend/src/app/core/utils/error-message.ts:11
        }, // cierra el error
      }); // cierra la suscripción
  } // cierra el constructor

  // Devuelve el nombre del autor de un comentario; usado en la plantilla.
  nombreAutor(comentario: Comentario): string { // nombre del autor de un comentario; extra?do de frontend/src/app/core/models/post.model.ts:23 (S3)
    if (typeof comentario.autor === 'string') { // si es solo id
      return 'Usuario'; // devuelve genérico
    } // cierra el if
    return ( // arma nombre y apellido
      `${comentario.autor.nombre} ${comentario.autor.apellido}`.trim() || // junta nombre y apellido
      comentario.autor.nombreUsuario // o el nombre de usuario
    ); // cierra el paréntesis
  } // cierra el método

  // Devuelve el id del comentarista; usado en la plantilla.
  idComentarista(comentario: Comentario): string { // id del comentarista; extra?do de frontend/src/app/core/models/post.model.ts:23 (S3)
    return typeof comentario.autor === 'string' // si el autor es un id
      ? comentario.autor // lo devuelve
      : comentario.autor._id; // si no, toma su _id
  } // cierra el método

  // Devuelve el usuario del comentarista; usado en la plantilla.
  usuarioAutor(comentario: Comentario): string { // usuario del comentarista; extra?do de frontend/src/app/core/models/post.model.ts:23 (S3)
    if (typeof comentario.autor === 'string') { // si es solo id
      return ''; // devuelve vacío
    } // cierra el if
    return `@${comentario.autor.nombreUsuario}`; // devuelve el @usuario
  } // cierra el método

  // Indica si puede editar el comentario; usado en la plantilla.
  puedeEditar(comentario: Comentario): boolean { // indica si puede editar; extra?do de frontend/src/app/core/models/post.model.ts:23 (S3)
    const usuario = this.auth.currentUser(); // lee el usuario actual; extra?do de frontend/src/app/core/services/auth.service.ts:64
    if (!usuario) { // si no hay usuario
      return false; // no puede editar
    } // cierra el if
    const autor = // toma el id del autor
      typeof comentario.autor === 'string' // si es un id directo
        ? comentario.autor // lo usa
        : comentario.autor._id; // compara con el usuario actual
    return autor === usuario._id; // cierra el método
  }

  // Carga más comentarios; se invoca desde la plantilla.
  cargarMas(): void { // carga más comentarios (S3)
    if (!this.hasMore() || this.cargandoMas() || !this.publicacionId) { // si no hay más o ya carga o falta id
      return; // sale del método
    } // cierra el if

    this.cargandoMas.set(true); // marca carga de más
    this.postService // pide comentarios
      .listarComentarios(this.publicacionId, { // con offset y límite
        offset: this.offset(), // desde el offset
        limit: this.limite, // con el límite
      }) // cierra los parámetros
      .subscribe({ // se suscribe
        next: (respuesta) => { // al responder
          this.comentarios.update((actuales) => [ // actualiza la lista
            ...actuales, // conserva los actuales
            ...respuesta.comentarios, // agrega los nuevos
          ]); // cierra el arreglo
          this.offset.update((valor) => valor + respuesta.comentarios.length); // avanza el offset
          this.total.set(respuesta.total); // setea el total
          this.hasMore.set(respuesta.hasMore); // setea si hay más
          this.cargandoMas.set(false); // quita la carga de más
        }, // cierra el next
        error: (error: unknown) => { // si hay error
          this.cargandoMas.set(false); // quita la carga de más
          this.notificacion.error(extraerMensajeError(error)); // muestra el error; extra?do de frontend/src/app/core/utils/error-message.ts:11
        }, // cierra el error
      }); // cierra la suscripción
  } // cierra el método

  // Envía un comentario; se invoca desde la plantilla.
  enviarComentario(): void { // envía un comentario (S3)
    const texto = this.nuevoComentario().trim(); // toma el texto sin espacios
    if (!texto || this.enviando() || !this.publicacionId) { // si falta texto, envía o id
      return; // sale del método
    } // cierra el if

    this.enviando.set(true); // marca envío en curso
    this.postService.comentar(this.publicacionId, texto).subscribe({ // comenta y se suscribe; extra?do de frontend/src/app/core/services/post.service.ts:183
      next: (comentario) => { // al responder
        this.comentarios.update((actuales) => [comentario, ...actuales]); // agrega el comentario al inicio
        this.total.update((valor) => valor + 1); // incrementa el total
        this.offset.update((valor) => valor + 1); // incrementa el offset
        this.hasMore.set(this.offset() < this.total()); // recalcula si hay más
        this.nuevoComentario.set(''); // limpia el campo
        this.enviando.set(false); // quita el envío en curso
        this.notificacion.success('Comentario agregado'); // notifica éxito; extra?do de frontend/src/app/core/models/post.model.ts:23
      }, // cierra el next
      error: (error: unknown) => { // si hay error
        this.enviando.set(false); // quita el envío en curso
        this.notificacion.error(extraerMensajeError(error)); // muestra el error; extra?do de frontend/src/app/core/utils/error-message.ts:11
      }, // cierra el error
    }); // cierra la suscripción
  } // cierra el método

  // Inicia la edición de un comentario; se invoca desde la plantilla.
  empezarEdicion(comentario: Comentario): void { // inicia la edición; extra?do de frontend/src/app/core/models/post.model.ts:23 (S3)
    this.editandoId.set(comentario._id); // guarda el id en edición
    this.textoEdicion.set(comentario.texto); // copia el texto actual
  } // cierra el método

  // Cancela la edición; se invoca desde la plantilla.
  cancelarEdicion(): void { // cancela la edición (S3)
    this.editandoId.set(null); // limpia el id en edición
    this.textoEdicion.set(''); // limpia el texto
  } // cierra el método

  // Guarda la edición de un comentario; se invoca desde la plantilla.
  guardarEdicion(comentario: Comentario): void { // guarda la edición; extra?do de frontend/src/app/core/models/post.model.ts:23 (S3)
    const texto = this.textoEdicion().trim(); // toma el texto sin espacios
    const publicacion = this.post(); // lee la publicación
    if ( // si falta algo
      !texto || // sin texto
      !publicacion || // sin publicación
      this.guardandoEdicion() || // o ya guarda
      !this.puedeEditar(comentario) // o no puede editar
    ) { // cierra la condición
      return; // sale del método
    } // cierra el if

    this.guardandoEdicion.set(true); // marca guardado en curso
    this.postService // edita el comentario
      .editarComentario(publicacion._id, comentario._id, texto) // con los tres ids/texto
      .subscribe({ // cierra la llamada
        next: (actualizado) => { // se suscribe
          this.comentarios.update((actuales) => // al responder
            actuales.map((item) => // actualiza la lista
              item._id === actualizado._id ? actualizado : item, // mapea los comentarios
            ), // reemplaza el editado
          ); // cierra el map
          this.editandoId.set(null); // cierra el update
          this.textoEdicion.set(''); // sale del modo edición
          this.guardandoEdicion.set(false); // limpia el texto
          this.notificacion.success('Comentario actualizado'); // quita el guardado en curso; extra?do de frontend/src/app/core/models/post.model.ts:23
        }, // notifica éxito
        error: (error: unknown) => { // cierra el next
          this.guardandoEdicion.set(false); // si hay error
          this.notificacion.error(extraerMensajeError(error)); // quita el guardado en curso; extra?do de frontend/src/app/core/utils/error-message.ts:11
        }, // muestra el error
      }); // cierra el error
  } // cierra la suscripción
 // cierra el método
  // Actualiza la publicación desde la tarjeta.
  actualizarPost(post: Post): void { // actualiza la publicación; extra?do de frontend/src/app/core/models/post.model.ts:32 (S3)
    this.post.set(post); // setea la publicación
  } // cierra el método

  // Vuelve a publicaciones; se invoca desde la plantilla.
  volver(): void { // vuelve al feed (S3)
    void this.router.navigate(['/publicaciones']); // navega a publicaciones
  } // cierra el método
} // cierra la clase
