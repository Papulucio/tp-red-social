/**
 * Archivo: features/publicaciones/guardadas/guardadas.component.ts
 * Propósito: lista las publicaciones que el usuario guardó, con paginación incremental. (S6)
 * Miembros y comunicación:
 *  - ngOnInit
 *  - cargar
 *  - actualizar
 *  - eliminar
 * Se comunica con: guardadas.component.html:2 (plantilla), PostService.listarGuardadas, AuthService y PublicacionCardComponent.
 */
import { Component, inject, OnInit, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { RouterLink } from '@angular/router';
import { Post } from '../../../core/models/post.model';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService } from '../../../core/services/notification.service';
import { PostService } from '../../../core/services/post.service';
import { extraerMensajeError } from '../../../core/utils/error-message';
import { PublicacionCardComponent } from '../publicacion-card/publicacion-card.component';

@Component({ // decorador de componente
  selector: 'app-guardadas', // selector app-guardadas (S6)
  imports: [PublicacionCardComponent, MatCardModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule, RouterLink], // imports de la plantilla; extra?do de frontend/src/app/features/publicaciones/publicacion-card/publicacion-card.component.ts:76 (S6)
  templateUrl: './guardadas.component.html', // plantilla externa (S6)
  styleUrl: './guardadas.component.css', // estilos externos (S6)
}) // cierra el decorador
// Clase del componente de guardadas; cargado por la ruta /guardadas (app.routes.ts:41).
export class GuardadasComponent implements OnInit { // clase del componente
  // Servicio de publicaciones inyectado.
  private readonly postService = inject(PostService); // PostService inyectado; extra?do de frontend/src/app/core/services/post.service.ts:55
  // Servicio de notificaciones inyectado. ((S6))
  private readonly notificacion = inject(NotificationService); // NotificationService inyectado; extra?do de frontend/src/app/core/services/notification.service.ts:15
  // Servicio de autenticación expuesto a la plantilla.
  readonly auth = inject(AuthService); // AuthService inyectado; extra?do de frontend/src/app/core/services/auth.service.ts:46 (S6)

  // Lista de publicaciones; usada en la plantilla.
  readonly publicaciones = signal<Post[]>([]); // señal con las publicaciones; extra?do de frontend/src/app/core/models/post.model.ts:32 (S6)
  // Señal de carga; usada en la plantilla.
  readonly cargando = signal(true); // señal de carga (S6)
  // Señal de carga de más; usada en la plantilla.
  readonly cargandoMas = signal(false); // señal de carga de más (S6)
  // Indica si hay más; usado en la plantilla.
  readonly hasMore = signal(false); // señal de hay más (S6)
  // Desplazamiento actual.
  readonly offset = signal(0); // señal del offset (S6)
  // Límite por página.
  readonly limite = 10; // límite fijo (S6)

  // Inicializa cargando las guardadas.
  ngOnInit(): void { // hook de inicialización (S6)
    this.cargar(); // carga las guardadas
  } // cierra el hook

  // Carga guardadas; se invoca desde ngOnInit y la plantilla.
  cargar(mas = false): void { // método que carga guardadas (S6)
    if (mas) { // si carga más
      if (this.cargandoMas() || !this.hasMore()) return; // si ya carga o no hay más, sale
      this.cargandoMas.set(true); // activa la carga de más
    } else { // si reinicia
      this.cargando.set(true); // activa la carga principal
      this.offset.set(0); // resetea el offset
    } // cierra el if
    this.postService.listarGuardadas({ offset: this.offset(), limit: this.limite }).subscribe({ // pide guardadas y se suscribe; extra?do de frontend/src/app/core/services/post.service.ts:81
      next: (res) => { // al responder
        this.publicaciones.update((actual) => (mas ? [...actual, ...res.publicaciones] : res.publicaciones)); // reemplaza o agrega según el modo
        this.offset.set(this.offset() + res.publicaciones.length); // avanza el offset
        this.hasMore.set(res.hasMore); // actualiza si hay más
        this.cargando.set(false); // quita la carga principal
        this.cargandoMas.set(false); // quita la carga de más
      }, // cierra el next
      error: (error: unknown) => { // si hay error
        this.cargando.set(false); // quita la carga principal
        this.cargandoMas.set(false); // quita la carga de más
        this.notificacion.error(extraerMensajeError(error)); // muestra el error; extra?do de frontend/src/app/core/utils/error-message.ts:11
      }, // cierra el error
    }); // cierra la suscripción
  } // cierra el método

  // Actualiza una publicación de la lista.
  actualizar(post: Post): void { // actualiza una publicación; extra?do de frontend/src/app/core/models/post.model.ts:32 (S6)
    if (post.guardadoPorUsuarioActual === false) { // si dejó de estar guardada
      this.publicaciones.update((lista) => lista.filter((p) => p._id !== post._id)); // la quita de la lista
      return; // sale del método
    } // cierra el if
    this.publicaciones.update((lista) => lista.map((p) => (p._id === post._id ? post : p))); // si no, la reemplaza
  } // cierra el método

  // Elimina una publicación de la lista.
  eliminar(id: string): void { // quita una publicación eliminada (S6)
    this.publicaciones.update((lista) => lista.filter((p) => p._id !== id)); // filtra por id
  } // cierra el método
} // cierra la clase
