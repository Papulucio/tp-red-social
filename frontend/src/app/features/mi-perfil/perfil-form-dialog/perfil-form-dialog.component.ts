/**
 * Archivo: features/mi-perfil/perfil-form-dialog/perfil-form-dialog.component.ts
 * Propósito: diálogo para editar los datos del perfil y la imagen del usuario. (S2)
 * Miembros y comunicación:
 *  - nombre
 *  - apellido
 *  - descripcion
 *  - fechaNacimiento
 *  - seleccionarArchivo
 *  - cerrar
 *  - enviar
 * Se comunica con: perfil-form-dialog.component.html:2 (plantilla), UserService.actualizar, NotificationService; lo abren perfil.component.ts y mi-perfil.component.ts.
 */
import { Component, inject, signal } from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { User } from '../../../core/models/user.model';
import { NotificationService } from '../../../core/services/notification.service';
import { UserService } from '../../../core/services/user.service';
import { urlImagen } from '../../../core/utils/asset-url';
import { extraerMensajeError } from '../../../core/utils/error-message';

@Component({ // decorador de componente
  selector: 'app-perfil-form-dialog', // selector app-perfil-form-dialog (S2)
  imports: [ // imports (S2)
    ReactiveFormsModule, // formularios reactivos
    MatDialogModule, // módulo de diálogo
    MatFormFieldModule, // módulo de campo de formulario
    MatInputModule, // módulo de input
    MatButtonModule, // módulo de botón
    MatIconModule, // módulo de ícono
    MatProgressSpinnerModule, // módulo de spinner
  ], // cierra los imports
  templateUrl: './perfil-form-dialog.component.html', // plantilla externa (S2)
  styleUrl: './perfil-form-dialog.component.css', // estilos externos (S2)
}) // cierra el decorador
// Clase del diálogo de edición de perfil; abierto desde perfil.component.ts:110 y mi-perfil.component.ts:111.
export class PerfilFormDialogComponent { // clase del diálogo
  // Datos del usuario recibidos por el diálogo.
  readonly data = inject<User>(MAT_DIALOG_DATA); // datos inyectados del diálogo; extra?do de frontend/src/app/core/models/user.model.ts:13 (S2)
  // FormBuilder inyectado.
  private readonly fb = inject(FormBuilder); // FormBuilder inyectado
  // Referencia al diálogo inyectada.
  private readonly dialogRef = inject(MatDialogRef<PerfilFormDialogComponent>); // referencia del diálogo inyectada
  // Servicio de usuarios inyectado.
  private readonly userService = inject(UserService); // UserService inyectado; extra?do de frontend/src/app/core/services/user.service.ts:24
  // Servicio de notificaciones inyectado. ((S2))
  private readonly notificacion = inject(NotificationService); // NotificationService inyectado; extra?do de frontend/src/app/core/services/notification.service.ts:15

  // Señal de carga; usada en la plantilla.
  readonly cargando = signal(false); // señal de carga (S2)
  // Vista previa de la imagen; usada en la plantilla.
  readonly previsualizacion = signal<string | null>( // señal de vista previa (S2)
    urlImagen(this.data.imagenPerfil) || null, // inicializa con la imagen actual; extra?do de frontend/src/app/core/utils/asset-url.ts:11
  ); // cierra la señal

  // Archivo de imagen seleccionado.
  private archivo: File | null = null; // archivo seleccionado

  // Formulario de edición de perfil.
  readonly form = this.fb.nonNullable.group({ // define el formulario (S2)
    nombre: [this.data.nombre, [Validators.required, Validators.maxLength(60)]], // nombre con valor actual
    apellido: [ // apellido
      this.data.apellido, // valor actual del apellido
      [Validators.required, Validators.maxLength(60)], // validadores del apellido
    ], // cierra el campo
    descripcion: [this.data.descripcion ?? '', [Validators.maxLength(200)]], // descripción con máximo
    fechaNacimiento: [ // fecha de nacimiento
      this.data.fechaNacimiento ? this.data.fechaNacimiento.slice(0, 10) : '', // valor actual recortado
      [Validators.required], // validadores de la fecha
    ], // cierra el campo
  }); // cierra el formulario

  // Getters de los controles; usados en la plantilla. ((S2))
  get nombre() { // getter nombre
    return this.form.controls.nombre; // devuelve el control
  } // cierra el getter
  get apellido() { // getter apellido
    return this.form.controls.apellido; // devuelve el control
  } // cierra el getter
  get descripcion() { // getter descripcion ((S2))
    return this.form.controls.descripcion; // devuelve el control
  } // cierra el getter
  get fechaNacimiento() { // getter fechaNacimiento
    return this.form.controls.fechaNacimiento; // devuelve el control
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
    } // cierra el if
  } // cierra el método

  // Cierra el diálogo; se invoca desde la plantilla.
  cerrar(): void { // método para cerrar el diálogo (S2)
    this.dialogRef.close(); // cierra sin resultado
  } // cierra el método

  // Guarda los cambios; se invoca desde el submit de la plantilla.
  enviar(): void { // método para guardar cambios (S2)
    if (this.form.invalid) { // si el formulario es inválido
      this.form.markAllAsTouched(); // marca los campos como tocados
      return; // sale del método
    } // cierra el if

    this.cargando.set(true); // activa el estado de carga
    const valores = this.form.getRawValue(); // lee los valores

    const formData = new FormData(); // crea el FormData
    formData.append('nombre', valores.nombre); // agrega nombre
    formData.append('apellido', valores.apellido); // agrega apellido
    formData.append('descripcion', valores.descripcion ?? ''); // agrega descripción
    formData.append('fechaNacimiento', valores.fechaNacimiento); // agrega fecha de nacimiento
    if (this.archivo) { // si hay imagen
      formData.append('imagenPerfil', this.archivo); // agrega la imagen
    } // cierra el if

    this.userService.actualizar(this.data._id, formData).subscribe({ // actualiza el usuario y se suscribe; extra?do de frontend/src/app/core/services/user.service.ts:53
      next: (usuario) => this.dialogRef.close(usuario), // cierra el diálogo con el usuario actualizado
      error: (error: unknown) => { // si hay error
        this.cargando.set(false); // quita el estado de carga
        this.notificacion.error(extraerMensajeError(error)); // muestra el error; extra?do de frontend/src/app/core/utils/error-message.ts:11
      }, // cierra el error
    }); // cierra la suscripción
  } // cierra el método
} // cierra la clase
