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

@Component({
  selector: 'app-compartidas',
  imports: [DatePipe, PublicacionCardComponent, MatCardModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule, RouterLink],
  templateUrl: './compartidas.component.html',
  styleUrl: './compartidas.component.css',
})
export class CompartidasComponent implements OnInit {
  private readonly postService = inject(PostService);
  private readonly notificacion = inject(NotificationService);
  readonly auth = inject(AuthService);

  readonly items = signal<CompartidoItem[]>([]);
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
    this.postService.listarCompartidasConmigo({ offset: this.offset(), limit: this.limite }).subscribe({
      next: (res) => {
        this.items.update((actual) => (mas ? [...actual, ...res.compartidos] : res.compartidos));
        this.offset.set(this.offset() + res.compartidos.length);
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

  nombreEmisor(emisor: AutorResumen | string): string {
    if (typeof emisor === 'string') return 'Un usuario';
    return `${emisor.nombre} ${emisor.apellido}`.trim() || emisor.nombreUsuario;
  }

  usuarioEmisor(emisor: AutorResumen | string): string {
    return typeof emisor === 'string' ? '' : `@${emisor.nombreUsuario}`;
  }

  actualizar(post: Post): void {
    this.items.update((lista) =>
      lista.map((item) => item.publicacion._id === post._id ? { ...item, publicacion: post } : item),
    );
  }

  eliminar(id: string): void {
    this.items.update((lista) => lista.filter((item) => item.publicacion._id !== id));
  }
}
