/**
 * Archivo: features/publicaciones/publicacion-form-dialog/publicacion-form-dialog.component.ts
 * Propósito: diálogo para crear una publicación con título, mensaje e imagen opcional. (S2)
 * Miembros y comunicación:
 *  - titulo
 *  - seleccionarArchivo
 *  - quitarImagen
 *  - cerrar
 *  - enviar
 * Se comunica con: publicacion-form-dialog.component.html:2 (plantilla), PostService.crear y NotificationService; lo abre PublicacionesComponent.
 */
import { Component, inject, signal } from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import {
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Post } from '../../../core/models/post.model';
import { NotificationService } from '../../../core/services/notification.service';
import { PostService } from '../../../core/services/post.service';
import { extraerMensajeError } from '../../../core/utils/error-message';

@Component({ // decorador de componente
  selector: 'app-publicacion-form-dialog', // selector app-publicacion-form-dialog (S2)
  imports: [ // imports (S2)
    ReactiveFormsModule, // formularios reactivos
    MatDialogModule, // módulo de diálogo
    MatFormFieldModule, // módulo de campo de formulario
    MatInputModule, // módulo de input
    MatButtonModule, // módulo de botón
    MatIconModule, // módulo de ícono
    MatProgressSpinnerModule, // módulo de spinner
  ], // cierra los imports
  templateUrl: './publicacion-form-dialog.component.html', // plantilla externa (S2)
  styleUrl: './publicacion-form-dialog.component.css', // estilos externos (S2)
}) // cierra el decorador
// Clase del diálogo de creación; abierto desde publicaciones.component.ts:188.
export class PublicacionFormDialogComponent { // clase del diálogo
  // FormBuilder inyectado.
  private readonly fb = inject(FormBuilder); // FormBuilder inyectado
  // Referencia al diálogo inyectada. ((S2))
  private readonly dialogRef = inject( // referencia del diálogo inyectada
    MatDialogRef<PublicacionFormDialogComponent>, // tipo de la referencia
  ); // cierra la inyección
  // Servicio de publicaciones inyectado.
  private readonly postService = inject(PostService); // PostService inyectado; extra?do de frontend/src/app/core/services/post.service.ts:55
  // Servicio de notificaciones inyectado. ((S2))
  private readonly notificacion = inject(NotificationService); // NotificationService inyectado; extra?do de frontend/src/app/core/services/notification.service.ts:15

  // Señal de carga; usada en la plantilla.
  readonly cargando = signal(false); // señal de carga (S2)
  // Vista previa de la imagen; usada en la plantilla.
  readonly previsualizacion = signal<string | null>(null); // señal de vista previa (S2)

  // Archivo de imagen seleccionado.
  private archivo: File | null = null; // archivo seleccionado

  // Formulario de la publicación.
  readonly form = this.fb.nonNullable.group({ // define el formulario (S2)
    titulo: ['', [Validators.required, Validators.maxLength(120)]], // título requerido con máximo
    mensaje: ['', [Validators.required, Validators.maxLength(2000)]], // mensaje requerido con máximo
  }); // cierra el formulario

  // Getters de los controles; usados en la plantilla.
  get titulo() { // getter titulo
    return this.form.controls.titulo; // devuelve el control
  } // cierra el getter
  get mensaje() { // getter mensaje ((S2))
    return this.form.controls.mensaje; // devuelve el control
  } // cierra el getter

  // Procesa el archivo de imagen; se invoca desde la plantilla.
  seleccionarArchivo(event: Event): void { // método para seleccionar archivo (S2)
    const input = event.target as HTMLInputElement; // lee el input del evento
    const file = input.files?.[0] ?? null; // toma el primer archivo

    if (file && !file.type.startsWith('image/')) { // si no es una imagen
      this.notificacion.error('El archivo debe ser una imagen'); // muestra error
      input.value = ''; // limpia el input
      return; // sale del método
    } // cierra el if
    if (file && file.size > 5 * 1024 * 1024) { // si supera 5 MB
      this.notificacion.error('La imagen no puede superar los 5 MB'); // muestra error de tamaño
      input.value = ''; // limpia el input
      return; // sale del método
    } // cierra el if

    this.archivo = file; // guarda el archivo
    if (file) { // si hay archivo
      const reader = new FileReader(); // crea un lector
      reader.onload = () => this.previsualizacion.set(reader.result as string); // al cargar, setea la vista previa
      reader.readAsDataURL(file); // lee el archivo
    } else { // si no hay archivo
      this.previsualizacion.set(null); // limpia la vista previa
    } // cierra el if
  } // cierra el método

  // Quita la imagen; se invoca desde la plantilla.
  quitarImagen(input: HTMLInputElement): void { // método para quitar la imagen (S2)
    this.archivo = null; // limpia el archivo
    this.previsualizacion.set(null); // limpia la vista previa
    input.value = ''; // limpia el input
  } // cierra el método

  // Cierra el diálogo; se invoca desde la plantilla.
  cerrar(): void { // método para cerrar el diálogo (S2)
    this.dialogRef.close(); // cierra sin resultado
  } // cierra el método

  // Crea la publicación; se invoca desde el submit de la plantilla.
  enviar(): void { // método para crear la publicación (S2)
    if (this.form.invalid) { // si el formulario es inválido
      this.form.markAllAsTouched(); // marca los campos como tocados
      return; // sale del método
    } // cierra el if

    this.cargando.set(true); // activa el estado de carga
    const { titulo, mensaje } = this.form.getRawValue(); // lee los valores

    const formData = new FormData(); // crea el FormData
    formData.append('titulo', titulo); // agrega título
    formData.append('mensaje', mensaje); // agrega mensaje
    if (this.archivo) { // si hay imagen
      formData.append('imagen', this.archivo); // agrega la imagen
    } // cierra el if

    this.postService.crear(formData).subscribe({ // crea la publicación y se suscribe; extra?do de frontend/src/app/core/services/post.service.ts:119
      next: (post: Post) => this.dialogRef.close(post), // cierra el diálogo con la publicación; extra?do de frontend/src/app/core/models/post.model.ts:32
      error: (error: unknown) => { // si hay error
        this.cargando.set(false); // quita el estado de carga
        this.notificacion.error(extraerMensajeError(error)); // muestra el error; extra?do de frontend/src/app/core/utils/error-message.ts:11
      }, // cierra el error
    }); // cierra la suscripción
  } // cierra el método
} // cierra la clase
