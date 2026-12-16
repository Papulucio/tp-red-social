/**
 * Archivo: features/auth/registro/registro.component.ts
 * Propósito: pantalla de registro con formulario, validaciones y carga opcional de foto de perfil. (S1)
 * Miembros y comunicación:
 *  - nombre
 *  - apellido
 *  - correo
 *  - nombreUsuario
 *  - password
 *  - repetirPassword
 *  - fechaNacimiento
 *  - descripcion
 *  - seleccionarArchivo
 *  - quitarImagen
 *  - enviar
 * Se comunica con: registro.component.html:2 (plantilla), AuthService.registro, NotificationService, validadores y extraerMensajeError.
 */
import { Component, inject, signal } from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService } from '../../../core/services/notification.service';
import { extraerMensajeError } from '../../../core/utils/error-message';
import {
  passwordValidator,
  passwordsCoinciden,
} from '../../../core/validators/password.validator';

@Component({ // decorador de componente
  selector: 'app-registro', // selector app-registro (S1)
  imports: [ // imports (S1)
    ReactiveFormsModule, // formularios reactivos
    MatCardModule, // módulo de tarjeta
    MatFormFieldModule, // módulo de campo de formulario
    MatInputModule, // módulo de input
    MatButtonModule, // módulo de botón
    MatIconModule, // módulo de ícono
    MatProgressSpinnerModule, // módulo de spinner
    MatTooltipModule, // módulo de tooltip
    RouterLink, // enlace de router
  ], // cierra los imports
  templateUrl: './registro.component.html', // plantilla externa (S1)
  styleUrl: './registro.component.css', // estilos externos (S1)
}) // cierra el decorador
// Clase del componente de registro; cargado por la ruta /registro (app.routes.ts:25).
export class RegistroComponent { // clase del componente
  // FormBuilder inyectado.
  private readonly fb = inject(FormBuilder); // FormBuilder inyectado
  // Servicio de autenticación inyectado. ((S1))
  private readonly auth = inject(AuthService); // AuthService inyectado; extra?do de frontend/src/app/core/services/auth.service.ts:46
  // Router inyectado.
  private readonly router = inject(Router); // Router inyectado
  // Servicio de notificaciones inyectado.
  private readonly notificacion = inject(NotificationService); // NotificationService inyectado; extra?do de frontend/src/app/core/services/notification.service.ts:15

  // Se?al de carga; usada en registro.component.html:227,229,230.
  readonly cargando = signal(false); // señal de carga (S1)
  // Oculta la contrase?a; usada en registro.component.html:130,142,146.
  readonly ocultarPassword = signal(true); // oculta la contraseña (S1)
  // Oculta la repetici?n; usada en registro.component.html:166,178,182.
  readonly ocultarRepetir = signal(true); // oculta la repetición (S1)
  // Vista previa de la imagen; usada en registro.component.html:32,34,57.
  readonly previsualizacion = signal<string | null>(null); // vista previa de la imagen (S1)

  // Archivo de imagen seleccionado.
  private archivo: File | null = null; // archivo seleccionado

  // Formulario reactivo de registro.
  readonly form = this.fb.nonNullable.group( // define el formulario (S1)
    { // abre el grupo
      nombre: ['', [Validators.required, Validators.maxLength(60)]], // nombre requerido con máximo
      apellido: ['', [Validators.required, Validators.maxLength(60)]], // apellido requerido con máximo
      correo: ['', [Validators.required, Validators.email]], // correo requerido y válido
      nombreUsuario: [ // nombre de usuario
        '', // valor inicial
        [ // valida formato
          Validators.required, // requerido
          Validators.pattern(/^[a-zA-Z0-9_.]{3,20}$/), // patrón permitido
        ], // cierra la lista de validadores
      ], // cierra el campo
      password: ['', [Validators.required, passwordValidator]], // password requerido y validado
      repetirPassword: ['', [Validators.required]], // repetición requerida
      fechaNacimiento: ['', [Validators.required]], // fecha de nacimiento requerida
      descripcion: ['', [Validators.maxLength(200)]], // descripción con máximo
    }, // cierra el grupo
    { validators: passwordsCoinciden }, // validador de coincidencia
  ); // cierra el formulario

  // Getters de los controles; usados en registro.component.html:74-204 (campos del formulario). ((S1))
  get nombre() { // getter nombre
    return this.form.controls.nombre; // devuelve el control
  } // cierra el getter
  get apellido() { // getter apellido
    return this.form.controls.apellido; // devuelve el control
  } // cierra el getter
  get correo() { // getter correo ((S1))
    return this.form.controls.correo; // devuelve el control
  } // cierra el getter
  get nombreUsuario() { // getter nombreUsuario
    return this.form.controls.nombreUsuario; // devuelve el control
  } // cierra el getter
  get password() { // getter password
    return this.form.controls.password; // devuelve el control
  } // cierra el getter
  get repetirPassword() { // getter repetirPassword ((S1))
    return this.form.controls.repetirPassword; // devuelve el control
  } // cierra el getter
  get fechaNacimiento() { // getter fechaNacimiento
    return this.form.controls.fechaNacimiento; // devuelve el control
  } // cierra el getter
  get descripcion() { // getter descripcion
    return this.form.controls.descripcion; // devuelve el control
  } // cierra el getter

  // Procesa el archivo de imagen; se invoca desde el input file de registro.component.html:54.
  seleccionarArchivo(event: Event): void { // método para seleccionar archivo (S1)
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
      const reader = new FileReader(); // crea un lector de archivos
      reader.onload = () => this.previsualizacion.set(reader.result as string); // al cargar, setea la vista previa
      reader.readAsDataURL(file); // lee el archivo como data URL
    } else { // si no hay archivo
      this.previsualizacion.set(null); // limpia la vista previa
    } // cierra el if
  } // cierra el método

  // Quita la imagen seleccionada; se invoca desde registro.component.html:59.
  quitarImagen(input: HTMLInputElement): void { // método para quitar la imagen (S1)
    this.archivo = null; // limpia el archivo
    this.previsualizacion.set(null); // limpia la vista previa
    input.value = ''; // limpia el input
  } // cierra el método

  // Envía el formulario; se invoca desde el submit de registro.component.html:26.
  enviar(): void { // método para enviar el registro (S1)
    if (this.form.invalid) { // si el formulario es inválido
      this.form.markAllAsTouched(); // marca los campos como tocados
      this.notificacion.error('Revisá los datos del formulario'); // muestra error de formulario
      return; // sale del método
    } // cierra el if

    this.cargando.set(true); // activa el estado de carga
    const valores = this.form.getRawValue(); // lee los valores

    const formData = new FormData(); // crea el FormData
    formData.append('nombre', valores.nombre); // agrega nombre
    formData.append('apellido', valores.apellido); // agrega apellido
    formData.append('correo', valores.correo); // agrega correo
    formData.append('nombreUsuario', valores.nombreUsuario); // agrega nombre de usuario
    formData.append('password', valores.password); // agrega password
    formData.append('fechaNacimiento', valores.fechaNacimiento); // agrega fecha de nacimiento
    formData.append('descripcion', valores.descripcion ?? ''); // agrega descripción
    if (this.archivo) { // si hay imagen
      formData.append('imagenPerfil', this.archivo); // agrega la imagen
    } // cierra el if

    this.auth.registro(formData).subscribe({ // llama al registro y se suscribe; extra?do de frontend/src/app/core/services/auth.service.ts:97
      next: () => { // si responde bien
        this.notificacion.success('¡Cuenta creada con éxito!'); // muestra notificación de éxito; extra?do de frontend/src/app/core/services/notification.service.ts:19
        void this.router.navigate(['/publicaciones']); // navega a publicaciones
      }, // cierra el next
      error: (error: unknown) => { // si hay error
        this.cargando.set(false); // quita el estado de carga
        this.notificacion.error(extraerMensajeError(error)); // muestra el error; extra?do de frontend/src/app/core/utils/error-message.ts:11
      }, // cierra el error
    }); // cierra la suscripción
  } // cierra el método
} // cierra la clase
