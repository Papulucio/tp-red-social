import { DatePipe } from '@angular/common';
import { Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialog } from '@angular/material/dialog';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { switchMap } from 'rxjs';
import { PerfilPublicoResponse } from '../../core/models/perfil.model';
import { Post } from '../../core/models/post.model';
import { User } from '../../core/models/user.model';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';
import { UserService } from '../../core/services/user.service';
import { urlImagen } from '../../core/utils/asset-url';
import { extraerMensajeError } from '../../core/utils/error-message';
import { PublicacionCardComponent } from '../publicaciones/publicacion-card/publicacion-card.component';
import { PerfilFormDialogComponent } from '../mi-perfil/perfil-form-dialog/perfil-form-dialog.component';

@Component({
  selector: 'app-perfil',
  imports: [
    DatePipe,
    PublicacionCardComponent,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatDividerModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './perfil.component.html',
  styleUrl: './perfil.component.css',
})
export class PerfilComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  private readonly auth = inject(AuthService);
  private readonly userService = inject(UserService);
  private readonly dialog = inject(MatDialog);
  private readonly notificacion = inject(NotificationService);

  readonly authService = this.auth;
  readonly urlImagen = urlImagen;
  readonly perfil = signal<PerfilPublicoResponse | null>(null);
  readonly cargando = signal(true);

  readonly esPropio = computed(() => {
    const actual = this.perfil();
    return !!actual && actual.usuario._id === this.auth.currentUser()?._id;
  });

  ngOnInit(): void {
    this.route.paramMap
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        switchMap((params) => {
          const id = params.get('id') ?? this.auth.currentUser()?._id ?? '';
          this.cargando.set(true);
          return this.userService.obtenerPerfil(id);
        }),
      )
      .subscribe({
        next: (perfil) => {
          this.perfil.set(perfil);
          this.cargando.set(false);
        },
        error: (error: unknown) => {
          this.perfil.set(null);
          this.cargando.set(false);
          this.notificacion.error(extraerMensajeError(error));
        },
      });
  }

  abrirEditar(): void {
    const actual = this.perfil();
    if (!actual) {
      return;
    }
    this.dialog
      .open(PerfilFormDialogComponent, {
        data: actual.usuario,
        width: '560px',
        maxWidth: '95vw',
        autoFocus: false,
      })
      .afterClosed()
      .subscribe((actualizado?: User) => {
        if (!actualizado) {
          return;
        }
        this.auth.updateCurrentUser(actualizado);
        this.perfil.update((valor) =>
          valor ? { ...valor, usuario: actualizado } : valor,
        );
        this.notificacion.success('Perfil actualizado');
      });
  }

  actualizar(publicacion: Post): void {
    this.perfil.update((valor) =>
      valor
        ? {
            ...valor,
            publicaciones: valor.publicaciones.map((p) =>
              p._id === publicacion._id ? publicacion : p,
            ),
          }
        : valor,
    );
  }

  eliminar(id: string): void {
    this.perfil.update((valor) =>
      valor
        ? {
            ...valor,
            publicaciones: valor.publicaciones.filter((p) => p._id !== id),
          }
        : valor,
    );
  }
}
