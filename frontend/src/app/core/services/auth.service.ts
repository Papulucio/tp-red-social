/**
 * Archivo: core/services/auth.service.ts
 * Propósito: gestiona login, registro, autorización, refresco de token y el estado global de la sesión. (S1)
 * Miembros y comunicación:
 *  - login
 *  - registro
 *  - inicializar
 *  - autorizar
 *  - refrescar
 *  - logout
 *  - getToken
 *  - updateCurrentUser
 *  - marcarInicializado
 *  - guardarToken
 *  - setSession
 *  - loadUser
 * Se comunica con: backend /auth (login, registro, autorizar, refrescar), SessionService, Router, los guards y los componentes de auth y perfil.
 */
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import {
  BehaviorSubject,
  Observable,
  catchError,
  filter,
  finalize,
  of,
  take,
  tap,
  throwError,
} from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  AuthResponse,
  AutorizarResponse,
} from '../models/auth-response.model';
import { User } from '../models/user.model';
import { SessionService } from './session.service';

const TOKEN_KEY = 'rs_token'; // clave del token en localStorage ((S1))
const USER_KEY = 'rs_usuario'; // clave del usuario en localStorage

@Injectable({ providedIn: 'root' }) // @Injectable del servicio como singleton
// Clase del servicio de autenticación; inyectado en app.ts, en los guards, en el interceptor y en los componentes.
export class AuthService { // clase del servicio de autenticación
  // Cliente HTTP. ((S1))
  private readonly http = inject(HttpClient); // cliente HTTP inyectado
  // Router para redirecciones.
  private readonly router = inject(Router); // router inyectado
  // Servicio de temporizadores de sesión.
  private readonly session = inject(SessionService); // servicio de sesión inyectado; extra?do de frontend/src/app/core/services/session.service.ts:22
  // URL base del recurso /auth. ((S1))
  private readonly apiUrl = `${environment.apiUrl}/auth`; // url base /auth; extra?do de frontend/src/environments/environment.ts:9

  // Señal con el usuario actual, cargada desde localStorage.
  private readonly _currentUser = signal<User | null>(this.loadUser()); // señal del usuario actual; extra?do de frontend/src/app/core/models/user.model.ts:13
  // Señal que indica si la sesión ya se inicializó.
  private readonly _inicializado = signal(false); // señal de inicialización completada
  // Subject que avisa cuando termina la inicialización. ((S1))
  private readonly inicializadoSubject = new BehaviorSubject<boolean>(false); // subject de inicialización

  // Usuario actual expuesto al resto de la app.
  readonly currentUser = this._currentUser.asReadonly(); // expone el usuario actual como solo lectura (S1)
  // Indica si hay sesión iniciada.
  readonly isLoggedIn = computed(() => this._currentUser() !== null); // estado de sesión derivado (S3)
  // Indica si el usuario es administrador.
  readonly isAdmin = computed( // estado de administrador derivado (S1)
    () => this._currentUser()?.perfil === 'administrador', // compara el perfil
  ); // cierra el computed
  // Indica si ya se inicializó.
  readonly inicializado = this._inicializado.asReadonly(); // expone la señal de inicializado (S3)
  // Indica si la inicialización está en curso.
  readonly inicializando = signal(false); // señal de inicialización en curso (S1)
  // Observable que emite una vez inicializada la sesión.
  readonly cuandoInicializado$ = this.inicializadoSubject.pipe( // observable de inicialización
    filter(Boolean), // emite solo valores verdaderos
    take(1), // toma solo la primera emisión
  ); // cierra el pipe

  // Constructor que reacciona a la expiración de la sesión.
  constructor() { // constructor
    this.session.expirado$.subscribe(() => { // escucha la expiración de la sesión
      this.logout(); // cierra la sesión
      void this.router.navigate(['/login']); // navega al login
    }); // cierra la suscripción
  } // cierra el constructor

  // Inicia sesión; llamado desde login.component.ts:86.
  login(identificador: string, password: string): Observable<AuthResponse> { // método de login (S1)
    return this.http // realiza la petición HTTP
      .post<AuthResponse>(`${this.apiUrl}/login`, { identificador, password }) // POST a /auth/login con credenciales
      .pipe(tap((res) => this.setSession(res))); // guarda la sesión al recibir la respuesta
  } // cierra el método

  // Registra un usuario; llamado desde registro.component.ts:175.
  registro(formData: FormData): Observable<AuthResponse> { // método de registro (S1)
    return this.http // realiza la petición HTTP
      .post<AuthResponse>(`${this.apiUrl}/registro`, formData) // POST a /auth/registro con FormData
      .pipe(tap((res) => this.setSession(res))); // guarda la sesión al recibir la respuesta
  } // cierra el método

  // Inicializa la sesión al arrancar; llamado desde app.ts:59.
  inicializar(): void { // inicializa la sesión existente (S1)
    if (this._inicializado()) { // si ya se inicializó
      return; // no hace nada
    } // cierra el if

    this.inicializando.set(true); // marca inicialización en curso
    this.autorizar() // llama a autorizar
      .pipe( // encadena operadores
        finalize(() => { // al finalizar
          this.inicializando.set(false); // quita el estado de inicializando
          this.marcarInicializado(); // marca como inicializado
        }), // cierra el finalize
      ) // cierra el pipe
      .subscribe({ // se suscribe
        next: (res) => // si autoriza
          this.setSession({ token: this.getToken() ?? '', usuario: res.usuario }), // guarda la sesión con el usuario recibido
        error: () => this.logout(), // si falla cierra la sesión
      }); // cierra la suscripción
  } // cierra el método

  // Autoriza al usuario contra el backend; llamado en auth.service.ts:110.
  autorizar(): Observable<AutorizarResponse> { // método de autorización (S3)
    return this.http // realiza la petición HTTP
      .post<AutorizarResponse>(`${this.apiUrl}/autorizar`, {}) // POST a /auth/autorizar
      .pipe( // encadena operadores
        catchError((error: HttpErrorResponse) => { // captura errores HTTP
          const usuario = this.loadUser(); // carga el usuario guardado
          if (error.status === 404 && usuario) { // si el endpoint no existe y hay usuario
            return of({ // devuelve un objeto simulado
              uuid: usuario._id, // id del usuario
              correo: usuario.correo, // correo
              nombreUsuario: usuario.nombreUsuario, // nombre de usuario
              rol: usuario.perfil, // rol
              usuario, // usuario
            }); // cierra el objeto
          } // cierra el if
          return throwError(() => error); // repropaga otros errores
        }), // cierra el catchError
      ); // cierra el pipe
  } // cierra el método

  // Refresca el token; llamado desde session-expiry.service.ts:43.
  refrescar(): Observable<{ token: string }> { // método para refrescar el token (S3)
    return this.http // realiza la petición HTTP
      .post<{ token: string }>(`${this.apiUrl}/refrescar`, {}) // POST a /auth/refrescar
      .pipe( // encadena operadores
        catchError((error: HttpErrorResponse) => { // captura errores HTTP
          const token = this.getToken(); // obtiene el token actual
          if (error.status === 404 && token) { // si el endpoint no existe y hay token
            return of({ token }); // devuelve el mismo token
          } // cierra el if
          return throwError(() => error); // repropaga otros errores
        }), // cierra el catchError
        tap((res) => { // al recibir el token
          this.guardarToken(res.token); // guarda el nuevo token
          this.session.start(); // reinicia el temporizador de sesión; extra?do de frontend/src/app/core/services/session.service.ts:34
        }), // cierra el tap
      ); // cierra el pipe
  } // cierra el método

  // Cierra la sesión; llamado desde app.ts:64 y auth.interceptor.ts:33.
  logout(): void { // cierra la sesión (S3)
    this.session.clear(); // detiene los temporizadores; extra?do de frontend/src/app/core/services/session.service.ts:53
    localStorage.removeItem(TOKEN_KEY); // borra el token
    localStorage.removeItem(USER_KEY); // borra el usuario
    this._currentUser.set(null); // limpia el usuario actual
  } // cierra el método

  // Devuelve el token guardado; llamado desde auth.interceptor.ts:22.
  getToken(): string | null { // devuelve el token (S3)
    return localStorage.getItem(TOKEN_KEY); // lee el token de localStorage
  } // cierra el método

  // Actualiza el usuario actual; llamado desde perfil.component.ts:121 y mi-perfil.component.ts:76 y :97.
  updateCurrentUser(user: User): void { // actualiza el usuario actual; extra?do de frontend/src/app/core/models/user.model.ts:13 (S1)
    localStorage.setItem(USER_KEY, JSON.stringify(user)); // guarda el usuario en localStorage
    this._currentUser.set(user); // actualiza la señal
  } // cierra el método

  // Marca la sesión como inicializada; llamado en auth.service.ts:114.
  private marcarInicializado(): void { // marca la sesión como inicializada
    if (!this._inicializado()) { // si aún no lo estaba
      this._inicializado.set(true); // setea la señal
      this.inicializadoSubject.next(true); // emite en el subject
    } // cierra el if
  } // cierra el método

  // Guarda el token; llamado en auth.service.ts:158 y :154. (S3)
  private guardarToken(token: string): void { // guarda el token
    localStorage.setItem(TOKEN_KEY, token); // escribe en localStorage
  } // cierra el método

  // Guarda la sesión completa; llamado en auth.service.ts:93, :65 y :83. (S3)
  private setSession(res: AuthResponse): void { // guarda la sesión completa
    this.guardarToken(res.token); // guarda el token
    localStorage.setItem(USER_KEY, JSON.stringify(res.usuario)); // guarda el usuario en localStorage
    this._currentUser.set(res.usuario); // actualiza la señal del usuario
    this.session.start(); // inicia el temporizador de sesión; extra?do de frontend/src/app/core/services/session.service.ts:34
  } // cierra el método

  // Carga el usuario desde localStorage; llamado en auth.service.ts:57 y :93. (S3)
  private loadUser(): User | null { // carga el usuario desde localStorage; extra?do de frontend/src/app/core/models/user.model.ts:13
    const raw = localStorage.getItem(USER_KEY); // lee el valor crudo
    if (!raw) { // si no hay valor
      return null; // devuelve null
    } // cierra el if
    try { // intenta parsear
      return JSON.parse(raw) as User; // devuelve el usuario parseado; extra?do de frontend/src/app/core/models/user.model.ts:13
    } catch { // si falla el parseo
      return null; // devuelve null
    } // cierra el try
  } // cierra el método
} // cierra la clase
