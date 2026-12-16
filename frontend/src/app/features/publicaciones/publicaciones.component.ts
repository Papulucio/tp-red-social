/**
 * Archivo: features/publicaciones/publicaciones.component.ts (S2)
 * Propósito: muestra el feed de publicaciones con ordenamiento y carga infinita por scroll.
 * Miembros y comunicación:
 *  - ngOnInit
 *  - ngAfterViewInit
 *  - cargar
 *  - cargarMas
 *  - verificarSentinela
 *  - cambiarOrden
 *  - abrirCrear
 *  - actualizar
 *  - eliminar
 * Se comunica con: publicaciones.component.html:2 (plantilla), PostService, AuthService, PublicacionCardComponent y PublicacionFormDialogComponent.
 */
import {
  AfterViewInit,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  OnInit,
  signal,
  ViewChild,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Post } from '../../core/models/post.model';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';
import { PostService } from '../../core/services/post.service';
import { extraerMensajeError } from '../../core/utils/error-message';
import { PublicacionCardComponent } from './publicacion-card/publicacion-card.component';
import { PublicacionFormDialogComponent } from './publicacion-form-dialog/publicacion-form-dialog.component';

@Component({ // decorador de componente
  selector: 'app-publicaciones', // selector app-publicaciones (S2)
  imports: [ // imports (S2)
    PublicacionCardComponent, // tarjeta de publicación; extra?do de frontend/src/app/features/publicaciones/publicacion-card/publicacion-card.component.ts:76
    MatCardModule, // módulo de tarjeta
    MatButtonModule, // módulo de botón
    MatIconModule, // módulo de ícono
    MatButtonToggleModule, // módulo de botón toggle
    MatProgressSpinnerModule, // módulo de spinner
  ], // cierra los imports
  templateUrl: './publicaciones.component.html', // plantilla externa (S2)
  styleUrl: './publicaciones.component.css', // estilos externos (S2)
}) // cierra el decorador
// Clase del componente del feed; cargado por la ruta /publicaciones (app.routes.ts:33).
export class PublicacionesComponent implements OnInit, AfterViewInit { // clase del componente
  // Servicio de publicaciones inyectado.
  private readonly postService = inject(PostService); // PostService inyectado; extra?do de frontend/src/app/core/services/post.service.ts:55
  // Servicio de diálogos inyectado. ((S2))
  private readonly dialog = inject(MatDialog); // MatDialog inyectado
  // Servicio de notificaciones inyectado.
  private readonly notificacion = inject(NotificationService); // NotificationService inyectado; extra?do de frontend/src/app/core/services/notification.service.ts:15
  // DestroyRef para limpiar el observer.
  private readonly destroyRef = inject(DestroyRef); // DestroyRef inyectado
  // Servicio de autenticación expuesto a la plantilla.
  readonly auth = inject(AuthService); // AuthService inyectado; extra?do de frontend/src/app/core/services/auth.service.ts:46 (S2)

  // Elemento centinela para el scroll infinito; referenciado en la plantilla.
  @ViewChild('sentinela') private sentinela?: ElementRef<HTMLElement>; // referencia al centinela

  // Observer de intersección del scroll.
  private observer?: IntersectionObserver; // observer del scroll

  // Lista de publicaciones; usada en la plantilla.
  readonly publicaciones = signal<Post[]>([]); // señal con las publicaciones; extra?do de frontend/src/app/core/models/post.model.ts:32 (S2)
  // Total de publicaciones; usado en la plantilla.
  readonly total = signal(0); // señal con el total (S2)
  // Señal de carga; usada en la plantilla.
  readonly cargando = signal(false); // señal de carga (S2)
  // Señal de carga de más; usada en la plantilla.
  readonly cargandoMas = signal(false); // señal de carga de más
  // Indica si hay más; usado en la plantilla.
  readonly hasMore = signal(false); // señal de hay más
  // Orden actual; usado en la plantilla.
  readonly orden = signal<'fecha' | 'likes' | 'guardados' | 'compartidos'>('fecha'); // señal del orden (S2)
  // Desplazamiento actual.
  readonly offset = signal(0); // señal del offset (S2)
  // Límite por página.
  readonly limite = signal(10); // señal del límite (S2)

  // Inicializa cargando el feed.
  ngOnInit(): void { // hook de inicialización (S2)
    this.cargar(); // carga el feed
  } // cierra el hook

  // Configura el scroll infinito tras montar la vista.
  ngAfterViewInit(): void { // hook tras montar la vista
    const elemento = this.sentinela?.nativeElement; // obtiene el elemento centinela
    if (!elemento || typeof IntersectionObserver === 'undefined') { // si no hay centinela o soporte
      return; // sale del método
    } // cierra el if

    this.observer = new IntersectionObserver( // crea el observer
      (entradas) => { // al intersectar
        if (entradas.some((entrada) => entrada.isIntersecting)) { // si el centinela es visible
          this.cargarMas(); // carga más
        } // cierra el if
      }, // cierra el callback
      { rootMargin: '250px 0px' }, // margen de anticipación
    ); // cierra el observer
    this.observer.observe(elemento); // observa el centinela
    this.destroyRef.onDestroy(() => this.observer?.disconnect()); // desconecta al destruir
  } // cierra el hook

  // Carga publicaciones; se invoca desde ngOnInit y la plantilla.
  cargar(reiniciar = true): void { // método que carga publicaciones (S2)
    if (this.cargando() || this.cargandoMas()) { // si ya está cargando
      return; // sale del método
    } // cierra el if

    if (reiniciar) { // si reinicia la lista
      this.offset.set(0); // resetea el offset
      this.publicaciones.set([]); // limpia la lista
    } // cierra el if
    this.cargando.set(reiniciar); // marca carga principal
    this.cargandoMas.set(!reiniciar); // marca carga de más

    const offset = this.offset(); // lee el offset actual
    this.postService // pide las publicaciones
      .listar({ // con los parámetros
        sort: this.orden(), // orden
        offset, // offset
        limit: this.limite(), // límite
      }) // cierra los parámetros
      .subscribe({ // se suscribe
        next: (respuesta) => { // al responder
          const obtenidas = respuesta.publicaciones; // toma las publicaciones recibidas
          this.publicaciones.update((actuales) => // actualiza la lista
            reiniciar ? obtenidas : [...actuales, ...obtenidas], // reemplaza o agrega según reinicio
          ); // cierra el update
          this.total.set(respuesta.total); // setea el total
          this.offset.set(offset + obtenidas.length); // avanza el offset
          this.hasMore.set( // calcula si hay más
            respuesta.hasMore ?? this.offset() < respuesta.total, // usa hasMore o compara con el total
          ); // cierra el set
          this.cargando.set(false); // quita la carga principal
          this.cargandoMas.set(false); // quita la carga de más
          if (typeof requestAnimationFrame !== 'undefined') { // si hay requestAnimationFrame
            requestAnimationFrame(() => this.verificarSentinela()); // revalida el centinela
          } // cierra el if
        }, // cierra el next
        error: (error: unknown) => { // si hay error
          this.cargando.set(false); // quita la carga principal
          this.cargandoMas.set(false); // quita la carga de más
          this.notificacion.error(extraerMensajeError(error)); // muestra el error; extra?do de frontend/src/app/core/utils/error-message.ts:11
        }, // cierra el error
      }); // cierra la suscripción
  } // cierra el método

  // Carga la siguiente página; se invoca desde el observer y la plantilla.
  cargarMas(): void { // carga la siguiente página
    if (!this.hasMore() || this.cargando() || this.cargandoMas()) { // si no hay más o ya carga
      return; // sale del método
    } // cierra el if
    this.cargar(false); // carga sin reiniciar
  } // cierra el método

  // Verifica el centinela como respaldo del observer.
  private verificarSentinela(): void { // verifica el centinela manualmente
    const elemento = this.sentinela?.nativeElement; // obtiene el centinela
    if (!elemento || !this.hasMore() || typeof window === 'undefined') { // si no hay centinela, más páginas o window
      return; // sale del método
    } // cierra el if
    const rect = elemento.getBoundingClientRect(); // mide su posición
    if (rect.top <= window.innerHeight + 250) { // si está cerca del viewport
      this.cargarMas(); // carga más
    } // cierra el if
  } // cierra el método

  // Cambia el orden del feed; se invoca desde la plantilla.
  cambiarOrden(orden: 'fecha' | 'likes' | 'guardados' | 'compartidos'): void { // cambia el orden (S2)
    if (this.orden() === orden) { // si es el mismo orden
      return; // sale del método
    } // cierra el if
    this.orden.set(orden); // setea el nuevo orden
    this.cargar(); // recarga el feed
  } // cierra el método

  // Abre el diálogo de creación; se invoca desde la plantilla.
  abrirCrear(): void { // abre el diálogo de creación (S2)
    this.dialog // abre el diálogo
      .open(PublicacionFormDialogComponent, { // usa el formulario de publicación; extra?do de frontend/src/app/features/publicaciones/publicacion-form-dialog/publicacion-form-dialog.component.ts:47
        width: '560px', // ancho del diálogo
        maxWidth: '95vw', // ancho máximo
        autoFocus: false, // sin autofocus
      }) // cierra la configuración
      .afterClosed() // espera el cierre
      .subscribe((post?: Post) => { // se suscribe al resultado; extra?do de frontend/src/app/core/models/post.model.ts:32
        if (post) { // si se creó una publicación
          this.notificacion.success('Publicación creada'); // notifica éxito; extra?do de frontend/src/app/core/services/notification.service.ts:19
          this.cargar(); // recarga el feed
        } // cierra el if
      }); // cierra la suscripción
  } // cierra el método

  // Actualiza una publicación de la lista.
  actualizar(publicacion: Post): void { // reemplaza una publicación actualizada; extra?do de frontend/src/app/core/models/post.model.ts:32 (S2)
    this.publicaciones.update((lista) => // actualiza la lista
      lista.map((p) => (p._id === publicacion._id ? publicacion : p)), // reemplaza por id
    ); // cierra el update
  } // cierra el método

  // Elimina una publicación de la lista.
  eliminar(id: string): void { // quita una publicación eliminada (S2)
    this.publicaciones.update((lista) => lista.filter((p) => p._id !== id)); // filtra por id
    this.total.update((total) => Math.max(0, total - 1)); // decrementa el total
    this.offset.update((valor) => Math.max(0, valor - 1)); // decrementa el offset
    this.hasMore.set(this.offset() < this.total()); // recalcula si hay más
  } // cierra el método
} // cierra la clase
