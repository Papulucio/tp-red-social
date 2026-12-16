/**
 * Archivo: features/auth/login/login.component.ts
 * Propósito: pantalla de inicio de sesión con formulario reactivo que autentica contra el backend. (S1)
 * Miembros y comunicación:
 *  - form
 *  - identificador
 *  - password
 *  - enviar
 * Se comunica con: login.component.html:2 (plantilla), AuthService.login, NotificationService y la utilidad extraerMensajeError.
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
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService } from '../../../core/services/notification.service';
import { extraerMensajeError } from '../../../core/utils/error-message';
import { passwordValidator } from '../../../core/validators/password.validator';

@Component({ // decorador de componente
  selector: 'app-login', // selector app-login (S1)
  imports: [ // imports de la plantilla (S1)
    ReactiveFormsModule, // formularios reactivos
    MatCardModule, // módulo de tarjeta
    MatFormFieldModule, // módulo de campo de formulario
    MatInputModule, // módulo de input
    MatButtonModule, // módulo de botón
    MatIconModule, // módulo de ícono
    MatProgressSpinnerModule, // módulo de spinner
    RouterLink, // enlace de router
  ], // cierra los imports
  templateUrl: './login.component.html', // plantilla externa (S1)
  styleUrl: './login.component.css', // estilos externos (S1)
}) // cierra el decorador
// Clase del componente de login; cargado por la ruta /login (app.routes.ts:18).
export class LoginComponent { // clase del componente
  // FormBuilder inyectado.
  private readonly fb = inject(FormBuilder); // FormBuilder inyectado
  // Servicio de autenticación inyectado. ((S1))
  private readonly auth = inject(AuthService); // AuthService inyectado; extra?do de frontend/src/app/core/services/auth.service.ts:46
  // Router inyectado.
  private readonly router = inject(Router); // Router inyectado
  // Servicio de notificaciones inyectado.
  private readonly notificacion = inject(NotificationService); // NotificationService inyectado; extra?do de frontend/src/app/core/services/notification.service.ts:15

  // Indica si el envío está en curso; se usa en login.component.html:87,90.
  readonly cargando = signal(false); // señal de carga (S1)
  // Controla si la contraseña se oculta; se usa en login.component.html:48,60,64.
  readonly ocultarPassword = signal(true); // señal para ocultar la contraseña (S1)

  // Formulario reactivo de login.
  readonly form = this.fb.nonNullable.group({ // define el formulario (S1)
    identificador: ['', [Validators.required]], // campo identificador requerido
    password: ['', [Validators.required, passwordValidator]], // campo password requerido y validado; extra?do de frontend/src/app/core/validators/password.validator.ts:12
  }); // cierra el formulario

  // Acceso al control identificador; usado en login.component.html:34,39.
  get identificador() { // getter del control
    return this.form.controls.identificador; // devuelve el control
  } // cierra el getter

  // Acceso al control password; usado en login.component.html:51,67,70,73,76. ((S1))
  get password() { // getter del control
    return this.form.controls.password; // devuelve el control
  } // cierra el getter

  // Envía el formulario; se invoca desde el submit de login.component.html:26.
  enviar(): void { // método para enviar el formulario (S1)
    if (this.form.invalid) { // si el formulario es inválido
      this.form.markAllAsTouched(); // marca todos los campos como tocados
      return; // sale del método
    } // cierra el if

    this.cargando.set(true); // activa el estado de carga
    const { identificador, password } = this.form.getRawValue(); // lee los valores del formulario

    this.auth.login(identificador, password).subscribe({ // llama al login y se suscribe; extra?do de frontend/src/app/core/services/auth.service.ts:90
      next: () => { // si responde bien
        this.notificacion.success('¡Bienvenido de vuelta!'); // muestra notificación de bienvenida; extra?do de frontend/src/app/core/services/notification.service.ts:19
        void this.router.navigate(['/publicaciones']); // navega a publicaciones
      }, // cierra el next
      error: (error: unknown) => { // si hay error
        this.cargando.set(false); // quita el estado de carga
        this.notificacion.error( // muestra el error
          extraerMensajeError(error, 'Credenciales inválidas'), // extrae el mensaje con valor por defecto; extra?do de frontend/src/app/core/utils/error-message.ts:11
        ); // cierra el mensaje
      }, // cierra el error
    }); // cierra la suscripción
  } // cierra el método
} // cierra la clase
