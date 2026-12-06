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

@Component({
  selector: 'app-guardadas',
  imports: [PublicacionCardComponent, MatCardModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule, RouterLink],
  templateUrl: './guardadas.component.html',
  styleUrl: './guardadas.component.css',
})
export class GuardadasComponent implements OnInit {
  private readonly postService = inject(PostService);
  private readonly notificacion = inject(NotificationService);
  readonly auth = inject(AuthService);

  readonly publicaciones = signal<Post[]>([]);
  readonly cargando = signal(true);
  readonly cargandoMas = signal(false);
  readonly hasMore = signal(false);
  readonly offset = signal(0);
  readonly limite = 10;

  ngOnInit(): void {
    this.cargar();
  }

  cargar(mas = false): void {
    if (mas) {
      if (this.cargandoMas() || !this.hasMore()) return;
      this.cargandoMas.set(true);
    } else {
      this.cargando.set(true);
      this.offset.set(0);
    }
    this.postService.listarGuardadas({ offset: this.offset(), limit: this.limite }).subscribe({
      next: (res) => {
        this.publicaciones.update((actual) => (mas ? [...actual, ...res.publicaciones] : res.publicaciones));
        this.offset.set(this.offset() + res.publicaciones.length);
        this.hasMore.set(res.hasMore);
        this.cargando.set(false);
        this.cargandoMas.set(false);
      },
      error: (error: unknown) => {
        this.cargando.set(false);
        this.cargandoMas.set(false);
        this.notificacion.error(extraerMensajeError(error));
      },
    });
  }

  actualizar(post: Post): void {
    if (post.guardadoPorUsuarioActual === false) {
      this.publicaciones.update((lista) => lista.filter((p) => p._id !== post._id));
      return;
    }
    this.publicaciones.update((lista) => lista.map((p) => (p._id === post._id ? post : p)));
  }

  eliminar(id: string): void {
    this.publicaciones.update((lista) => lista.filter((p) => p._id !== id));
  }
}
