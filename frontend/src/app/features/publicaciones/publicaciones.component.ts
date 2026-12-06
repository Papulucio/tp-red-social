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

@Component({
  selector: 'app-publicaciones',
  imports: [
    PublicacionCardComponent,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatButtonToggleModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './publicaciones.component.html',
  styleUrl: './publicaciones.component.css',
})
export class PublicacionesComponent implements OnInit, AfterViewInit {
  private readonly postService = inject(PostService);
  private readonly dialog = inject(MatDialog);
  private readonly notificacion = inject(NotificationService);
  private readonly destroyRef = inject(DestroyRef);
  readonly auth = inject(AuthService);

  @ViewChild('sentinela') private sentinela?: ElementRef<HTMLElement>;

  private observer?: IntersectionObserver;

  readonly publicaciones = signal<Post[]>([]);
  readonly total = signal(0);
  readonly cargando = signal(false);
  readonly cargandoMas = signal(false);
  readonly hasMore = signal(false);
  readonly orden = signal<'fecha' | 'likes' | 'guardados' | 'compartidos'>('fecha');
  readonly offset = signal(0);
  readonly limite = signal(10);

  ngOnInit(): void {
    this.cargar();
  }

  ngAfterViewInit(): void {
    const elemento = this.sentinela?.nativeElement;
    if (!elemento || typeof IntersectionObserver === 'undefined') {
      return;
    }

    this.observer = new IntersectionObserver(
      (entradas) => {
        if (entradas.some((entrada) => entrada.isIntersecting)) {
          this.cargarMas();
        }
      },
      { rootMargin: '250px 0px' },
    );
    this.observer.observe(elemento);
    this.destroyRef.onDestroy(() => this.observer?.disconnect());
  }

  cargar(reiniciar = true): void {
    if (this.cargando() || this.cargandoMas()) {
      return;
    }

    if (reiniciar) {
      this.offset.set(0);
      this.publicaciones.set([]);
    }
    this.cargando.set(reiniciar);
    this.cargandoMas.set(!reiniciar);

    const offset = this.offset();
    this.postService
      .listar({
        sort: this.orden(),
        offset,
        limit: this.limite(),
      })
      .subscribe({
        next: (respuesta) => {
          const obtenidas = respuesta.publicaciones;
          this.publicaciones.update((actuales) =>
            reiniciar ? obtenidas : [...actuales, ...obtenidas],
          );
          this.total.set(respuesta.total);
          this.offset.set(offset + obtenidas.length);
          this.hasMore.set(
            respuesta.hasMore ?? this.offset() < respuesta.total,
          );
          this.cargando.set(false);
          this.cargandoMas.set(false);
          if (typeof requestAnimationFrame !== 'undefined') {
            requestAnimationFrame(() => this.verificarSentinela());
          }
        },
        error: (error: unknown) => {
          this.cargando.set(false);
          this.cargandoMas.set(false);
          this.notificacion.error(extraerMensajeError(error));
        },
      });
  }

  cargarMas(): void {
    if (!this.hasMore() || this.cargando() || this.cargandoMas()) {
      return;
    }
    this.cargar(false);
  }

  private verificarSentinela(): void {
    const elemento = this.sentinela?.nativeElement;
    if (!elemento || !this.hasMore() || typeof window === 'undefined') {
      return;
    }
    const rect = elemento.getBoundingClientRect();
    if (rect.top <= window.innerHeight + 250) {
      this.cargarMas();
    }
  }

  cambiarOrden(orden: 'fecha' | 'likes' | 'guardados' | 'compartidos'): void {
    if (this.orden() === orden) {
      return;
    }
    this.orden.set(orden);
    this.cargar();
  }

  abrirCrear(): void {
    this.dialog
      .open(PublicacionFormDialogComponent, {
        width: '560px',
        maxWidth: '95vw',
        autoFocus: false,
      })
      .afterClosed()
      .subscribe((post?: Post) => {
        if (post) {
          this.notificacion.success('Publicación creada');
          this.cargar();
        }
      });
  }

  actualizar(publicacion: Post): void {
    this.publicaciones.update((lista) =>
      lista.map((p) => (p._id === publicacion._id ? publicacion : p)),
    );
  }

  eliminar(id: string): void {
    this.publicaciones.update((lista) => lista.filter((p) => p._id !== id));
    this.total.update((total) => Math.max(0, total - 1));
    this.offset.update((valor) => Math.max(0, valor - 1));
    this.hasMore.set(this.offset() < this.total());
  }
}
