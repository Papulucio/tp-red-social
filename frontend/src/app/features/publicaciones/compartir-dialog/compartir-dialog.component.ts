/**
 * Archivo: features/publicaciones/compartir-dialog/compartir-dialog.component.ts
 * Propósito: diálogo para buscar un usuario y compartirle una publicación. (S6)
 * Miembros y comunicación:
 *  - CompartirDialogData
 *  - buscar
 *  - nombre
 *  - seleccionar
 *  - compartir
 *  - cerrar
 * Se comunica con: compartir-dialog.component.html:2 (plantilla), UserService.listarParaCompartir, PostService.compartir; lo abre PublicacionCardComponent.
 */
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

// Datos que recibe el diálogo.
export interface CompartirDialogData { // datos del diálogo de compartir
  postId: string; // id de la publicación (S6)
  titulo: string; // título de la publicación (S6)
} // cierra la interfaz

@Component({ // decorador de componente
  selector: 'app-compartir-dialog', // selector app-compartir-dialog (S6)
  imports: [ // imports (S6)
    FormsModule, // módulo de formularios
    MatDialogModule, // módulo de diálogo
    MatButtonModule, // módulo de botón
    MatFormFieldModule, // módulo de campo de formulario
    MatIconModule, // módulo de ícono
    MatInputModule, // módulo de input
    MatListModule, // módulo de lista
    MatProgressSpinnerModule, // módulo de spinner
  ], // cierra los imports
  templateUrl: './compartir-dialog.component.html', // plantilla externa (S6)
  styleUrl: './compartir-dialog.component.css', // estilos externos (S6)
}) // cierra el decorador
// Clase del diálogo de compartir; abierto desde publicacion-card.component.ts:236.
export class CompartirDialogComponent { // clase del diálogo
  // Datos recibidos por el diálogo.
  readonly data = inject<CompartirDialogData>(MAT_DIALOG_DATA); // datos inyectados (S6)
  // Referencia al diálogo inyectada.
  private readonly dialogRef = inject(MatDialogRef<CompartirDialogComponent>); // referencia del diálogo inyectada
  // Servicio de usuarios inyectado.
  private readonly userService = inject(UserService); // UserService inyectado; extra?do de frontend/src/app/core/services/user.service.ts:24
  // Servicio de publicaciones inyectado.
  private readonly postService = inject(PostService); // PostService inyectado; extra?do de frontend/src/app/core/services/post.service.ts:55
  // Servicio de notificaciones inyectado. ((S6))
  private readonly notificacion = inject(NotificationService); // NotificationService inyectado; extra?do de frontend/src/app/core/services/notification.service.ts:15

  // Utilidad de URLs de imagen; usada en la plantilla.
  readonly urlImagen = urlImagen; // utilidad de URLs de imagen; extra?do de frontend/src/app/core/utils/asset-url.ts:11 (S6)
  // Texto de búsqueda; usado en la plantilla.
  readonly busqueda = signal(''); // señal de búsqueda (S6)
  // Usuarios candidatos; usados en la plantilla.
  readonly usuarios = signal<AutorResumen[]>([]); // señal de usuarios; extra?do de frontend/src/app/core/models/post.model.ts:17 (S6)
  // Señal de carga; usada en la plantilla.
  readonly cargando = signal(true); // señal de carga (S6)
  // Id del usuario al que se envía; usado en la plantilla.
  readonly enviandoId = signal<string | null>(null); // señal de envío en curso (S6)
  // Id del usuario seleccionado; usado en la plantilla.
  readonly seleccionadoId = signal<string | null>(null); // señal de usuario seleccionado (S6)

  // Constructor que dispara la primera búsqueda.
  constructor() { // constructor
    this.buscar(); // busca usuarios al abrir
  } // cierra el constructor

  // Busca usuarios para compartir; se invoca desde el constructor y la plantilla.
  buscar(): void { // busca usuarios para compartir (S6)
    this.cargando.set(true); // activa el estado de carga
    this.userService.listarParaCompartir(this.busqueda()).subscribe({ // pide usuarios y se suscribe; extra?do de frontend/src/app/core/services/user.service.ts:34
      next: (usuarios) => { // al responder
        this.usuarios.set(usuarios); // setea los usuarios
        this.cargando.set(false); // quita el estado de carga
      }, // cierra el next
      error: (error: unknown) => { // si hay error
        this.cargando.set(false); // quita el estado de carga
        this.notificacion.error(extraerMensajeError(error)); // muestra el error; extra?do de frontend/src/app/core/utils/error-message.ts:11
      }, // cierra el error
    }); // cierra la suscripción
  } // cierra el método

  // Devuelve el nombre del usuario; usado en la plantilla.
  nombre(usuario: AutorResumen): string { // devuelve el nombre del usuario; extra?do de frontend/src/app/core/models/post.model.ts:17 (S6)
    return `${usuario.nombre} ${usuario.apellido}`.trim() || usuario.nombreUsuario; // arma nombre y apellido
  } // cierra el método

  // Selecciona un usuario; se invoca desde la plantilla.
  seleccionar(id: string): void { // selecciona un usuario (S6)
    this.seleccionadoId.set(id); // guarda el id seleccionado
  } // cierra el método

  // Comparte la publicación; se invoca desde la plantilla.
  compartir(): void { // comparte la publicación (S6)
    const usuarioDestinoId = this.seleccionadoId(); // lee el usuario seleccionado
    if (!usuarioDestinoId || this.enviandoId()) return; // si no hay seleccionado o ya envía, sale
    this.enviandoId.set(usuarioDestinoId); // marca el envío en curso
    this.postService.compartir(this.data.postId, usuarioDestinoId).subscribe({ // comparte y se suscribe; extra?do de frontend/src/app/core/services/post.service.ts:149
      next: (res) => { // al responder
        this.notificacion.success(res.message || 'Publicación compartida'); // notifica el resultado; extra?do de frontend/src/app/core/services/notification.service.ts:19
        this.dialogRef.close(true); // cierra el diálogo como compartido
      }, // cierra el next
      error: (error: unknown) => { // si hay error
        this.enviandoId.set(null); // limpia el envío en curso
        this.notificacion.error(extraerMensajeError(error)); // muestra el error; extra?do de frontend/src/app/core/utils/error-message.ts:11
      }, // cierra el error
    }); // cierra la suscripción
  } // cierra el método

  // Cierra el diálogo sin compartir; se invoca desde la plantilla.
  cerrar(): void { // cierra el diálogo sin compartir (S6)
    this.dialogRef.close(false); // cierra con false
  } // cierra el método
} // cierra la clase
