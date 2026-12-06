import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatListModule } from '@angular/material/list';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AutorResumen } from '../../../core/models/post.model';
import { NotificationService } from '../../../core/services/notification.service';
import { PostService } from '../../../core/services/post.service';
import { UserService } from '../../../core/services/user.service';
import { urlImagen } from '../../../core/utils/asset-url';
import { extraerMensajeError } from '../../../core/utils/error-message';

export interface CompartirDialogData {
  postId: string;
  titulo: string;
}

@Component({
  selector: 'app-compartir-dialog',
  imports: [
    FormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatListModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './compartir-dialog.component.html',
  styleUrl: './compartir-dialog.component.css',
})
export class CompartirDialogComponent {
  readonly data = inject<CompartirDialogData>(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(MatDialogRef<CompartirDialogComponent>);
  private readonly userService = inject(UserService);
  private readonly postService = inject(PostService);
  private readonly notificacion = inject(NotificationService);

  readonly urlImagen = urlImagen;
  readonly busqueda = signal('');
  readonly usuarios = signal<AutorResumen[]>([]);
  readonly cargando = signal(true);
  readonly enviandoId = signal<string | null>(null);
  readonly seleccionadoId = signal<string | null>(null);

  constructor() {
    this.buscar();
  }

  buscar(): void {
    this.cargando.set(true);
    this.userService.listarParaCompartir(this.busqueda()).subscribe({
      next: (usuarios) => {
        this.usuarios.set(usuarios);
        this.cargando.set(false);
      },
      error: (error: unknown) => {
        this.cargando.set(false);
        this.notificacion.error(extraerMensajeError(error));
      },
    });
  }

  nombre(usuario: AutorResumen): string {
    return `${usuario.nombre} ${usuario.apellido}`.trim() || usuario.nombreUsuario;
  }

  seleccionar(id: string): void {
    this.seleccionadoId.set(id);
  }

  compartir(): void {
    const usuarioDestinoId = this.seleccionadoId();
    if (!usuarioDestinoId || this.enviandoId()) return;
    this.enviandoId.set(usuarioDestinoId);
    this.postService.compartir(this.data.postId, usuarioDestinoId).subscribe({
      next: (res) => {
        this.notificacion.success(res.message || 'Publicación compartida');
        this.dialogRef.close(true);
      },
      error: (error: unknown) => {
        this.enviandoId.set(null);
        this.notificacion.error(extraerMensajeError(error));
      },
    });
  }

  cerrar(): void {
    this.dialogRef.close(false);
  }
}
