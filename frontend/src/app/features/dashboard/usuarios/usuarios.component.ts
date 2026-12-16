/**
 * Archivo: features/dashboard/usuarios/usuarios.component.ts
 * Propósito: panel de administración para listar, crear y habilitar o deshabilitar usuarios. (S4)
 * Miembros y comunicación:
 *  - ngOnInit
 *  - cargar
 *  - seleccionarArchivo
 *  - quitarImagen
 *  - crearUsuario
 *  - cambiarEstado
 * Se comunica con: usuarios.component.html:2 (plantilla), UserService, ConfirmService, NotificationService, validadores, pipes y directivas compartidas.
 */
import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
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
import { MatRadioModule } from '@angular/material/radio';
import { MatTableModule } from '@angular/material/table';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Perfil, User } from '../../../core/models/user.model';
import { NotificationService } from '../../../core/services/notification.service';
import { UserService } from '../../../core/services/user.service';
import { extraerMensajeError } from '../../../core/utils/error-message';
import {
  passwordValidator,
  passwordsCoinciden,
} from '../../../core/validators/password.validator';
import { ConfirmService } from '../../../shared/confirm-dialog/confirm.service';
import { EstadoUsuarioPipe } from '../../../shared/pipes/estado-usuario.pipe';
import { ResaltarEstadoDirective } from '../../../shared/directives/resaltar-estado.directive';
import { ImagenFallbackDirective } from '../../../shared/directives/imagen-fallback.directive';
import { urlImagen } from '../../../core/utils/asset-url';

@Component({ // decorador de componente
  selector: 'app-usuarios', // selector app-usuarios (S4)
  imports: [ // imports (S4)
    ReactiveFormsModule, // formularios reactivos
    MatButtonModule, // módulo de botón
    MatCardModule, // módulo de tarjeta
    MatFormFieldModule, // módulo de campo de formulario
    MatIconModule, // módulo de ícono
    MatInputModule, // módulo de input
    MatProgressSpinnerModule, // módulo de spinner
    MatRadioModule, // módulo de radio
    MatTableModule, // módulo de tabla
    MatChipsModule, // módulo de chips
    MatTooltipModule, // módulo de tooltip
    RouterLink, // enlace de router
    EstadoUsuarioPipe, // pipe de estado de usuario; extra?do de frontend/src/app/shared/pipes/estado-usuario.pipe.ts:15
    ResaltarEstadoDirective, // directiva de resaltado; extra?do de frontend/src/app/shared/directives/resaltar-estado.directive.ts:17
    ImagenFallbackDirective, // directiva de imagen fallback; extra?do de frontend/src/app/shared/directives/imagen-fallback.directive.ts:16
  ], // cierra los imports
  templateUrl: './usuarios.component.html', // plantilla externa (S4)
  styleUrl: './usuarios.component.css', // estilos externos (S4)
}) // cierra el decorador
// Clase del componente de usuarios; cargado por la ruta /dashboard/usuarios (app.routes.ts:81).
export class UsuariosComponent implements OnInit { // clase del componente
  // FormBuilder inyectado.
  private readonly fb = inject(FormBuilder); // FormBuilder inyectado
  // Servicio de usuarios inyectado. ((S4))
  private readonly userService = inject(UserService); // UserService inyectado; extra?do de frontend/src/app/core/services/user.service.ts:24
  // Servicio de notificaciones inyectado.
  private readonly notificacion = inject(NotificationService); // NotificationService inyectado; extra?do de frontend/src/app/core/services/notification.service.ts:15
  // Servicio de confirmación inyectado.
  private readonly confirmService = inject(ConfirmService); // ConfirmService inyectado; extra?do de frontend/src/app/shared/confirm-dialog/confirm.service.ts:18

  // Lista de usuarios; usada en la plantilla.
  readonly usuarios = signal<User[]>([]); // señal con los usuarios; extra?do de frontend/src/app/core/models/user.model.ts:13 (S4)
  // Señal de carga; usada en la plantilla.
  readonly cargando = signal(true); // señal de carga (S4)
  // Señal de guardado; usada en la plantilla.
  readonly guardando = signal(false); // señal de guardado (S4)
  // Oculta la contraseña; usada en la plantilla.
  readonly ocultarPassword = signal(true); // oculta la contraseña (S4)
  // Oculta la repetición; usada en la plantilla.
  readonly ocultarRepetir = signal(true); // oculta la repetición (S4)
  // Vista previa de la imagen; usada en la plantilla.
  readonly previsualizacion = signal<string | null>(null); // vista previa de la imagen (S4)
  // Columnas de la tabla; usadas en la plantilla.
  readonly columnas = ['usuario', 'correo', 'perfil', 'estado', 'acciones']; // columnas de la tabla (S4)
  // Utilidad de URLs de imagen; usada en la plantilla.
  readonly urlImagen = urlImagen; // utilidad de URLs de imagen; extra?do de frontend/src/app/core/utils/asset-url.ts:11 (S4)

  // Archivo de imagen seleccionado.
  private archivo: File | null = null; // archivo seleccionado

  // Formulario de alta de usuario.
  readonly form = this.fb.nonNullable.group( // define el formulario (S4)
    { // abre el grupo
      nombre: ['', [Validators.required, Validators.maxLength(60)]], // nombre requerido con máximo
      apellido: ['', [Validators.required, Validators.maxLength(60)]], // apellido requerido con máximo
      correo: ['', [Validators.required, Validators.email]], // correo requerido y válido
      nombreUsuario: [ // nombre de usuario
        '', // valor inicial
        [Validators.required, Validators.pattern(/^[a-zA-Z0-9_.]{3,20}$/)], // validadores del nombre de usuario
      ], // cierra el campo
      password: ['', [Validators.required, passwordValidator]], // password requerido y validado
      repetirPassword: ['', [Validators.required]], // repetición requerida
      fechaNacimiento: ['', [Validators.required]], // fecha de nacimiento requerida
      descripcion: ['', [Validators.maxLength(200)]], // descripción con máximo
      perfil: ['usuario' as Perfil, [Validators.required]], // perfil por defecto usuario; extra?do de frontend/src/app/core/models/user.model.ts:10
    }, // cierra el grupo
    { validators: passwordsCoinciden }, // validador de coincidencia
  ); // cierra el formulario

  // Inicializa cargando los usuarios.
  ngOnInit(): void { // hook de inicialización (S4)
    this.cargar(); // carga los usuarios
  } // cierra el hook

  // Carga la lista de usuarios; se invoca desde ngOnInit y la plantilla.
  cargar(): void { // método que carga la lista (S4)
    this.cargando.set(true); // activa el estado de carga
    this.userService.listar().subscribe({ // pide la lista y se suscribe; extra?do de frontend/src/app/core/services/user.service.ts:29
      next: (usuarios) => { // al responder
        this.usuarios.set(usuarios); // setea la lista
        this.cargando.set(false); // quita el estado de carga
      }, // cierra el next
      error: (error: unknown) => { // si hay error
        this.cargando.set(false); // quita el estado de carga
        this.notificacion.error(extraerMensajeError(error)); // muestra el error; extra?do de frontend/src/app/core/utils/error-message.ts:11
      }, // cierra el error
    }); // cierra la suscripción
  } // cierra el método

  // Procesa el archivo de imagen; se invoca desde la plantilla.
  seleccionarArchivo(event: Event): void { // método para seleccionar archivo (S4)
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

  // Quita la imagen seleccionada; se invoca desde la plantilla.
  quitarImagen(input: HTMLInputElement): void { // método para quitar la imagen (S4)
    this.archivo = null; // limpia el archivo
    this.previsualizacion.set(null); // limpia la vista previa
    input.value = ''; // limpia el input
  } // cierra el método

  // Crea un usuario; se invoca desde la plantilla.
  crearUsuario(): void { // método que crea un usuario (S4)
    if (this.form.invalid) { // si el formulario es inválido
      this.form.markAllAsTouched(); // marca los campos como tocados
      this.notificacion.error('Revisá los datos del formulario'); // muestra error de formulario
      return; // sale del método
    } // cierra el if

    this.guardando.set(true); // activa el estado de guardado
    const v = this.form.getRawValue(); // lee los valores
    const formData = new FormData(); // crea el FormData
    formData.append('nombre', v.nombre); // agrega nombre
    formData.append('apellido', v.apellido); // agrega apellido
    formData.append('correo', v.correo); // agrega correo
    formData.append('nombreUsuario', v.nombreUsuario); // agrega nombre de usuario
    formData.append('password', v.password); // agrega password
    formData.append('fechaNacimiento', v.fechaNacimiento); // agrega fecha de nacimiento
    formData.append('descripcion', v.descripcion ?? ''); // agrega descripción
    formData.append('perfil', v.perfil); // agrega perfil
    if (this.archivo) formData.append('imagenPerfil', this.archivo); // agrega imagen si existe

    this.userService.crear(formData).subscribe({ // crea el usuario y se suscribe; extra?do de frontend/src/app/core/services/user.service.ts:48
      next: (usuario) => { // al responder
        this.guardando.set(false); // quita el estado de guardado
        this.usuarios.update((lista) => [usuario, ...lista]); // agrega el usuario al inicio de la lista
        this.form.reset({ // reinicia el formulario
          nombre: '', // nombre vacío
          apellido: '', // apellido vacío
          correo: '', // correo vacío
          nombreUsuario: '', // nombre de usuario vacío
          password: '', // password vacío
          repetirPassword: '', // repetición vacía
          fechaNacimiento: '', // fecha vacía
          descripcion: '', // descripción vacía
          perfil: 'usuario', // perfil por defecto
        }); // cierra el reset
        this.archivo = null; // limpia el archivo
        this.previsualizacion.set(null); // limpia la vista previa
        this.notificacion.success('Usuario creado correctamente'); // notifica éxito; extra?do de frontend/src/app/core/services/notification.service.ts:19
      }, // cierra el next
      error: (error: unknown) => { // si hay error
        this.guardando.set(false); // quita el estado de guardado
        this.notificacion.error(extraerMensajeError(error)); // muestra el error; extra?do de frontend/src/app/core/utils/error-message.ts:11
      }, // cierra el error
    }); // cierra la suscripción
  } // cierra el método

  // Habilita o deshabilita un usuario; se invoca desde la plantilla.
  cambiarEstado(usuario: User): void { // método que cambia el estado del usuario; extra?do de frontend/src/app/core/models/user.model.ts:13 (S4)
    const activo = usuario.activo !== false; // determina si está activo
    const accion = activo ? 'deshabilitar' : 'habilitar'; // define la acción
    this.confirmService // usa el servicio de confirmación
      .abrir({ // abre el diálogo
        titulo: activo ? 'Deshabilitar usuario' : 'Habilitar usuario', // título según la acción
        mensaje: `¿Seguro que querés ${accion} a @${usuario.nombreUsuario}?`, // mensaje con el usuario
        textoConfirmar: activo ? 'Deshabilitar' : 'Habilitar', // texto del botón confirmar
        peligro: activo, // marca peligro si deshabilita
      }) // cierra la configuración
      .subscribe((confirmado) => { // se suscribe a la respuesta
        if (!confirmado) return; // si no confirma, sale
        const peticion = activo // arma la petición
          ? this.userService.deshabilitar(usuario._id) // deshabilita si estaba activo; extra?do de frontend/src/app/core/services/user.service.ts:58
          : this.userService.habilitar(usuario._id); // habilita si estaba inactivo; extra?do de frontend/src/app/core/services/user.service.ts:63
        peticion.subscribe({ // se suscribe a la petición
          next: (actualizado) => { // al responder
            this.usuarios.update((lista) => // actualiza la lista
              lista.map((u) => (u._id === actualizado._id ? actualizado : u)), // reemplaza el usuario por el actualizado
            ); // cierra el update
            this.notificacion.success( // notifica el resultado; extra?do de frontend/src/app/core/services/notification.service.ts:19
              activo ? 'Usuario deshabilitado' : 'Usuario habilitado', // mensaje según la acción
            ); // cierra el mensaje
          }, // cierra el next
          error: (error: unknown) => // si hay error
            this.notificacion.error(extraerMensajeError(error)), // muestra el error; extra?do de frontend/src/app/core/utils/error-message.ts:11
        }); // cierra el error
      }); // cierra la suscripción del diálogo
  } // cierra el método
} // cierra la clase
