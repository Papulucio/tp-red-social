/**
 * Archivo: core/services/user.service.ts
 * Propósito: encapsula las llamadas HTTP al recurso de usuarios (listar, perfiles y administración). (S4)
 * Miembros y comunicación:
 *  - listar
 *  - listarParaCompartir
 *  - obtenerPerfil
 *  - crear
 *  - actualizar
 *  - deshabilitar
 *  - habilitar
 * Se comunica con: backend /usuarios y con los componentes de usuarios, perfil, mi-perfil y compartir.
 */
import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { PerfilPublicoResponse } from '../models/perfil.model';
import { AutorResumen } from '../models/post.model';
import { User } from '../models/user.model';

@Injectable({ providedIn: 'root' }) // @Injectable del servicio como singleton
// Clase del servicio de usuarios; inyectado en componentes de administración y perfil.
export class UserService { // clase del servicio de usuarios
  private readonly http = inject(HttpClient); // cliente HTTP inyectado ((S4))
  private readonly apiUrl = `${environment.apiUrl}/usuarios`; // url base /usuarios

  // Lista todos los usuarios; llamado desde usuarios.component.ts:123.
  listar(): Observable<User[]> { // lista todos los usuarios (S4)
    return this.http.get<User[]>(this.apiUrl); // GET al recurso
  } // cierra el método

  // Lista usuarios para compartir; llamado desde compartir-dialog.component.ts:84.
  listarParaCompartir(buscar = ''): Observable<AutorResumen[]> { // lista usuarios para compartir (S6)
    let params = new HttpParams(); // inicia los parámetros
    if (buscar.trim()) { // si hay texto de búsqueda
      params = params.set('buscar', buscar.trim()); // agrega el filtro
    } // cierra el if
    return this.http.get<AutorResumen[]>(`${this.apiUrl}/compartir`, { params }); // GET a /compartir
  } // cierra el método

  // Obtiene el perfil público; llamado desde perfil.component.ts:87 y mi-perfil.component.ts:75.
  obtenerPerfil(id: string): Observable<PerfilPublicoResponse> { // obtiene el perfil público (S5)
    return this.http.get<PerfilPublicoResponse>(`${this.apiUrl}/${id}`); // GET por id
  } // cierra el método

  // Crea un usuario; llamado desde usuarios.component.ts:187.
  crear(formData: FormData): Observable<User> { // crea un usuario (S4)
    return this.http.post<User>(this.apiUrl, formData); // POST con FormData
  } // cierra el método

  // Actualiza un usuario; llamado desde perfil-form-dialog.component.ts:146.
  actualizar(id: string, formData: FormData): Observable<User> { // actualiza un usuario (S5)
    return this.http.patch<User>(`${this.apiUrl}/${id}`, formData); // PATCH por id
  } // cierra el método

  // Deshabilita un usuario; llamado desde usuarios.component.ts:227.
  deshabilitar(id: string): Observable<User> { // deshabilita un usuario (S4)
    return this.http.delete<User>(`${this.apiUrl}/${id}`); // DELETE por id
  } // cierra el método

  // Habilita un usuario; llamado desde usuarios.component.ts:228.
  habilitar(id: string): Observable<User> { // habilita un usuario (S4)
    return this.http.post<User>(`${this.apiUrl}/${id}/habilitar`, {}); // POST a /habilitar
  } // cierra el método
} // cierra la clase
