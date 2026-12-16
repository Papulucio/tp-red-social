/**
 * Archivo: features/publicaciones/compartidas/compartidas.component.ts
 * Propósito: lista las publicaciones que otros usuarios compartieron conmigo. (S6)
 * Miembros y comunicación:
 *  - ngOnInit
 *  - cargar
 *  - nombreEmisor
 *  - usuarioEmisor
 *  - actualizar
 *  - eliminar
 * Se comunica con: compartidas.component.html:2 (plantilla), PostService.listarCompartidasConmigo, AuthService y PublicacionCardComponent.
 */
import { DatePipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { RouterLink } from '@angular/router';
import { AutorResumen, CompartidoItem, Post } from '../../../core/models/post.model';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService } from '../../../core/services/notification.service';
import { PostService } from '../../../core/services/post.service';
import { extraerMensajeError } from '../../../core/utils/error-message';
import { PublicacionCardComponent } from '../publicacion-card/publicacion-card.component';

@Component({ // decorador de componente
  selector: 'app-compartidas', // selector app-compartidas (S6)
  imports: [DatePipe, PublicacionCardComponent, MatCardModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule, RouterLink], // imports de la plantilla; extra?do de frontend/src/app/features/publicaciones/publicacion-card/publicacion-card.component.ts:76 (S6)
  templateUrl: './compartidas.component.html', // plantilla externa (S6)
  styleUrl: './compartidas.component.css', // estilos externos (S6)
}) // cierra el decorador
// Clase del componente de compartidas; cargado por la ruta /compartidas (app.routes.ts:49).
export class CompartidasComponent implements OnInit { // clase del componente
  // Servicio de publicaciones inyectado.
  private readonly postService = inject(PostService); // PostService inyectado; extra?do de frontend/src/app/core/services/post.service.ts:55
  // Servicio de notificaciones inyectado. ((S6))
  private readonly notificacion = inject(NotificationService); // NotificationService inyectado; extra?do de frontend/src/app/core/services/notification.service.ts:15
  // Servicio de autenticación expuesto a la plantilla.
  readonly auth = inject(AuthService); // AuthService inyectado; extra?do de frontend/src/app/core/services/auth.service.ts:46 (S6)

  // Lista de compartidos; usada en la plantilla.
  readonly items = signal<CompartidoItem[]>([]); // señal con los compartidos; extra?do de frontend/src/app/core/models/post.model.ts:70 (S6)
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

  // Inicializa cargando las compartidas.
  ngOnInit(): void { // hook de inicialización (S6)
    this.cargar(); // carga las compartidas
  } // cierra el hook

  // Carga compartidas; se invoca desde ngOnInit y la plantilla.
  cargar(mas = false): void { // método que carga compartidas (S6)
    if (mas) { // si carga más
      if (this.cargandoMas() || !this.hasMore()) return; // si ya carga o no hay más, sale
      this.cargandoMas.set(true); // activa la carga de más
    } else { // si reinicia
      this.cargando.set(true); // activa la carga principal
      this.offset.set(0); // resetea el offset
    } // cierra el if
    this.postService.listarCompartidasConmigo({ offset: this.offset(), limit: this.limite }).subscribe({ // pide compartidas y se suscribe; extra?do de frontend/src/app/core/services/post.service.ts:90
      next: (res) => { // al responder
        this.items.update((actual) => (mas ? [...actual, ...res.compartidos] : res.compartidos)); // reemplaza o agrega según el modo
        this.offset.set(this.offset() + res.compartidos.length); // avanza el offset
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

  // Devuelve el nombre del emisor; usado en la plantilla.
  nombreEmisor(emisor: AutorResumen | string): string { // devuelve el nombre del emisor; extra?do de frontend/src/app/core/models/post.model.ts:17 (S6)
    if (typeof emisor === 'string') return 'Un usuario'; // si es un id, devuelve genérico
    return `${emisor.nombre} ${emisor.apellido}`.trim() || emisor.nombreUsuario; // si no, arma nombre y apellido
  } // cierra el método

  // Devuelve el usuario del emisor; usado en la plantilla.
  usuarioEmisor(emisor: AutorResumen | string): string { // devuelve el usuario del emisor; extra?do de frontend/src/app/core/models/post.model.ts:17 (S6)
    return typeof emisor === 'string' ? '' : `@${emisor.nombreUsuario}`; // vacío si es id, o el @usuario
  } // cierra el método

  // Actualiza la publicación de un compartido.
  actualizar(post: Post): void { // actualiza la publicación de un compartido; extra?do de frontend/src/app/core/models/post.model.ts:32 (S6)
    this.items.update((lista) => // actualiza la lista
      lista.map((item) => item.publicacion._id === post._id ? { ...item, publicacion: post } : item), // reemplaza la publicación por id
    ); // cierra el update
  } // cierra el método

  // Elimina un compartido de la lista.
  eliminar(id: string): void { // quita un compartido eliminado (S6)
    this.items.update((lista) => lista.filter((item) => item.publicacion._id !== id)); // filtra por id de publicación
  } // cierra el método
} // cierra la clase
