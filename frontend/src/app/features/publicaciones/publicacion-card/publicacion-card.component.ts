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

@Component({
  selector: 'app-publicacion-card',
  imports: [
    DatePipe,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatDividerModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule,
    MatTooltipModule,
    RouterLink,
    ImagenFallbackDirective,
    TiempoRelativoPipe,
    TruncarTextoPipe,
  ],
  templateUrl: './publicacion-card.component.html',
  styleUrl: './publicacion-card.component.css',
})
export class PublicacionCardComponent {
  readonly post = input.required<Post>();
  readonly currentUser = input<User | null>(null);
  readonly modoDetalle = input(false);
  readonly mostrarComentariosInline = input(true);
  readonly comentariosCount = input<number | null>(null);

  readonly actualizado = output<Post>();
  readonly eliminado = output<string>();

  private readonly postService = inject(PostService);
  private readonly confirmService = inject(ConfirmService);
  private readonly notificacion = inject(NotificationService);
  private readonly dialog = inject(MatDialog);

  readonly urlImagen = urlImagen;

  readonly procesandoLike = signal(false);
  readonly procesandoGuardado = signal(false);
  readonly enviandoComentario = signal(false);
  readonly mostrarComentarios = signal(false);
  readonly nuevoComentario = signal('');

  readonly esAutor = computed(() => {
    const usuario = this.currentUser();
    return !!usuario && this.idAutor(this.post().autor) === usuario._id;
  });

  readonly puedeEliminar = computed(() => {
    const usuario = this.currentUser();
    return !!usuario && (this.esAutor() || usuario.perfil === 'administrador');
  });

  readonly dioLike = computed(() => {
    const usuario = this.currentUser();
    return !!usuario && this.post().meGusta.includes(usuario._id);
  });

  readonly estaGuardada = computed(() => {
    const post = this.post();
    if (typeof post.guardadoPorUsuarioActual === 'boolean') {
      return post.guardadoPorUsuarioActual;
    }
    const usuario = this.currentUser();
    return !!usuario && (post.guardados ?? []).includes(usuario._id);
  });

  readonly cantidadGuardados = computed(() => this.post().cantidadGuardados ?? this.post().guardados?.length ?? 0);
  readonly cantidadCompartidos = computed(() => this.post().cantidadCompartidos ?? 0);

  idAutor(autor: AutorResumen | string): string {
    return typeof autor === 'string' ? autor : autor._id;
  }

  nombreAutor(autor: AutorResumen | string): string {
    if (typeof autor === 'string') {
      return 'Usuario';
    }
    return `${autor.nombre} ${autor.apellido}`.trim();
  }

  usuarioAutor(autor: AutorResumen | string): string {
    return typeof autor === 'string' ? '' : `@${autor.nombreUsuario}`;
  }

  imagenAutor(autor: AutorResumen | string): string {
    return typeof autor === 'string' ? '' : urlImagen(autor.imagenPerfil);
  }

  inicialesAutor(autor: AutorResumen | string): string {
    if (typeof autor === 'string') {
      return '?';
    }
    return `${autor.nombre.charAt(0)}${autor.apellido.charAt(0)}`.toUpperCase();
  }

  nombreComentario(comentario: Comentario): string {
    return this.nombreAutor(comentario.autor);
  }

  idComentarista(comentario: Comentario): string {
    return typeof comentario.autor === 'string'
      ? comentario.autor
      : comentario.autor._id;
  }

  alternarComentarios(): void {
    this.mostrarComentarios.update((valor) => !valor);
  }

  toggleLike(): void {
    if (this.procesandoLike()) {
      return;
    }
    this.procesandoLike.set(true);
    const peticion = this.dioLike()
      ? this.postService.quitarLike(this.post()._id)
      : this.postService.darLike(this.post()._id);

    peticion.subscribe({
      next: (postActualizado) => {
        this.procesandoLike.set(false);
        this.actualizado.emit(postActualizado);
      },
      error: (error: unknown) => {
        this.procesandoLike.set(false);
        this.notificacion.error(extraerMensajeError(error));
      },
    });
  }

  toggleGuardado(): void {
    if (this.procesandoGuardado()) {
      return;
    }
    this.procesandoGuardado.set(true);
    const peticion = this.estaGuardada()
      ? this.postService.quitarGuardado(this.post()._id)
      : this.postService.guardar(this.post()._id);

    peticion.subscribe({
      next: (postActualizado) => {
        this.procesandoGuardado.set(false);
        this.actualizado.emit(postActualizado);
      },
      error: (error: unknown) => {
        this.procesandoGuardado.set(false);
        this.notificacion.error(extraerMensajeError(error));
      },
    });
  }

  compartir(): void {
    this.dialog.open(CompartirDialogComponent, {
      data: { postId: this.post()._id, titulo: this.post().titulo },
      width: '560px',
      maxWidth: '95vw',
    }).afterClosed().subscribe((compartido?: boolean) => {
      if (compartido) {
        const actual = this.post();
        this.actualizado.emit({
          ...actual,
          cantidadCompartidos: (actual.cantidadCompartidos ?? 0) + 1,
        });
      }
    });
  }

  enviarComentario(): void {
    const texto = this.nuevoComentario().trim();
    if (!texto || this.enviandoComentario()) {
      return;
    }
    this.enviandoComentario.set(true);
    this.postService.comentar(this.post()._id, texto).subscribe({
      next: (comentario) => {
        const publicacion = this.post();
        this.enviandoComentario.set(false);
        this.nuevoComentario.set('');
        this.mostrarComentarios.set(true);
        this.actualizado.emit({
          ...publicacion,
          comentarios: [comentario, ...publicacion.comentarios],
        });
        this.notificacion.success('Comentario agregado');
      },
      error: (error: unknown) => {
        this.enviandoComentario.set(false);
        this.notificacion.error(extraerMensajeError(error));
      },
    });
  }

  eliminar(): void {
    this.confirmService
      .abrir({
        titulo: 'Eliminar publicación',
        mensaje:
          '¿Seguro que querés eliminar esta publicación? Se dará de baja del feed.',
        textoConfirmar: 'Eliminar',
        peligro: true,
      })
      .subscribe((confirmado) => {
        if (!confirmado) {
          return;
        }
        this.postService.eliminar(this.post()._id).subscribe({
          next: () => {
            this.eliminado.emit(this.post()._id);
            this.notificacion.success('Publicación eliminada');
          },
          error: (error: unknown) =>
            this.notificacion.error(extraerMensajeError(error)),
        });
      });
  }
}
