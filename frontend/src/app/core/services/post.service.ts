/**
 * Archivo: core/services/post.service.ts
 * Propósito: encapsula todas las llamadas HTTP al recurso de publicaciones y comentarios del backend. (S2)
 * Miembros y comunicación:
 *  - PostQuery
 *  - CommentQuery
 *  - listar
 *  - listarGuardadas
 *  - listarCompartidasConmigo
 *  - obtener
 *  - crear
 *  - eliminar
 *  - darLike
 *  - quitarLike
 *  - guardar
 *  - quitarGuardado
 *  - compartir
 *  - listarComentarios
 *  - comentar
 *  - editarComentario
 *  - ultimoComentario
 *  - comentariosDesdePost
 *  - normalizarComentario
 * Se comunica con: backend /publicaciones y con los componentes de la carpeta features/publicaciones.
 */
import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, catchError, map, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  Comentario,
  ComentariosResponse,
  CompartidosResponse,
  Post,
  PostListResponse,
} from '../models/post.model';

// Parámetros de listado de publicaciones.
export interface PostQuery { // parámetros de consulta de publicaciones
  sort?: 'fecha' | 'likes' | 'guardados' | 'compartidos'; // orden de los resultados (S2)
  userId?: string; // filtra por usuario (S2)
  page?: number; // número de página (S2)
  offset?: number; // desplazamiento (S2)
  limit?: number; // límite de resultados (S2)
} // cierra la interfaz

// Parámetros de listado de comentarios.
export interface CommentQuery { // parámetros de consulta de comentarios
  offset?: number; // desplazamiento (S2)
  limit?: number; // límite de resultados (S2)
} // cierra la interfaz

@Injectable({ providedIn: 'root' }) // @Injectable del servicio como singleton
// Clase del servicio de publicaciones; inyectado en los componentes de publicaciones y perfil.
export class PostService { // clase del servicio de publicaciones
  private readonly http = inject(HttpClient); // cliente HTTP inyectado
  private readonly apiUrl = `${environment.apiUrl}/publicaciones`; // url base /publicaciones ((S2)); extra?do de frontend/src/environments/environment.ts:9

  // Lista publicaciones; llamado desde publicaciones.component.ts:126 y mi-perfil.component.ts:91.
  listar(query: PostQuery = {}): Observable<PostListResponse> { // lista publicaciones con filtros
    let params = new HttpParams(); // inicia los parámetros
    if (query.sort) { // si hay orden
      params = params.set('sort', query.sort); // agrega el orden
    } // cierra el if
    if (query.userId) { // si hay usuario
      params = params.set('userId', query.userId); // agrega el usuario
    } // cierra el if
    if (query.page !== undefined) { // si hay página
      params = params.set('page', query.page); // agrega la página
    } // cierra el if
    if (query.offset !== undefined) { // si hay offset
      params = params.set('offset', query.offset); // agrega el offset
    } // cierra el if
    if (query.limit !== undefined) { // si hay límite
      params = params.set('limit', query.limit); // agrega el límite
    } // cierra el if
    return this.http.get<PostListResponse>(this.apiUrl, { params }); // GET al recurso con los parámetros
  } // cierra el método

  // Lista publicaciones guardadas; llamado desde guardadas.component.ts:65. (S6)
  listarGuardadas(query: PostQuery = {}): Observable<PostListResponse> { // lista publicaciones guardadas
    let params = new HttpParams(); // inicia los parámetros
    if (query.page !== undefined) params = params.set('page', query.page); // agrega la página si existe
    if (query.offset !== undefined) params = params.set('offset', query.offset); // agrega el offset si existe
    if (query.limit !== undefined) params = params.set('limit', query.limit); // agrega el límite si existe
    return this.http.get<PostListResponse>(`${this.apiUrl}/guardadas`, { params }); // GET a /guardadas
  } // cierra el método

  // Lista publicaciones compartidas conmigo; llamado desde compartidas.component.ts:68. (S6)
  listarCompartidasConmigo(query: PostQuery = {}): Observable<CompartidosResponse> { // lista compartidas conmigo
    let params = new HttpParams(); // inicia los parámetros
    if (query.page !== undefined) params = params.set('page', query.page); // agrega la página si existe
    if (query.offset !== undefined) params = params.set('offset', query.offset); // agrega el offset si existe
    if (query.limit !== undefined) params = params.set('limit', query.limit); // agrega el límite si existe
    return this.http.get<CompartidosResponse>(`${this.apiUrl}/compartidas-conmigo`, { params }); // GET a /compartidas-conmigo
  } // cierra el método

  // Obtiene una publicación; llamado desde publicacion-detalle.component.ts:107 y post.service.ts:173.
  obtener(id: string): Observable<Post> { // obtiene una publicación por id (S3)
    return this.http.get<Post>(`${this.apiUrl}/${id}`).pipe( // GET y manejo de error
      catchError((error: HttpErrorResponse) => { // captura el error HTTP
        if (error.status === 404) { // si es 404
          return this.listar({ limit: 50 }).pipe( // busca en el listado como respaldo
            map((res) => { // transforma la respuesta
              const post = res.publicaciones.find((item) => item._id === id); // busca la publicación en el listado
              if (!post) { // si no la encuentra
                throw error; // relanza el error
              } // cierra el if
              return { ...post, comentarios: [] }; // devuelve la publicación sin comentarios
            }), // cierra el map
          ); // cierra el pipe
        } // cierra el if
        return throwError(() => error); // repropaga otros errores
      }), // cierra el catchError
    ); // cierra el pipe
  } // cierra el método

  // Crea una publicación; llamado desde publicacion-form-dialog.component.ts:136.
  crear(formData: FormData): Observable<Post> { // crea una publicación (S2)
    return this.http.post<Post>(this.apiUrl, formData); // POST con FormData
  } // cierra el método

  // Elimina una publicación; llamado desde publicacion-card.component.ts:291.
  eliminar(id: string): Observable<{ message: string }> { // elimina una publicación (S2)
    return this.http.delete<{ message: string }>(`${this.apiUrl}/${id}`); // DELETE por id
  } // cierra el método

  // Da me gusta; llamado desde publicacion-card.component.ts:198.
  darLike(id: string): Observable<Post> { // da me gusta (S2)
    return this.http.post<Post>(`${this.apiUrl}/${id}/like`, {}); // POST a /like
  } // cierra el método

  // Quita el me gusta; llamado desde publicacion-card.component.ts:197.
  quitarLike(id: string): Observable<Post> { // quita el me gusta (S2)
    return this.http.delete<Post>(`${this.apiUrl}/${id}/like`); // DELETE a /like
  } // cierra el método

  // Guarda una publicación; llamado desde publicacion-card.component.ts:220.
  guardar(id: string): Observable<Post> { // guarda una publicación (S6)
    return this.http.post<Post>(`${this.apiUrl}/${id}/guardar`, {}); // POST a /guardar
  } // cierra el método

  // Quita el guardado; llamado desde publicacion-card.component.ts:219.
  quitarGuardado(id: string): Observable<Post> { // quita el guardado (S6)
    return this.http.delete<Post>(`${this.apiUrl}/${id}/guardar`); // DELETE a /guardar
  } // cierra el método

  // Comparte una publicación; llamado desde compartir-dialog.component.ts:111.
  compartir(id: string, usuarioDestinoId: string): Observable<{ message: string }> { // comparte una publicación (S6)
    return this.http.post<{ message: string }>(`${this.apiUrl}/${id}/compartir`, { // POST a /compartir
      usuarioDestinoId, // id del usuario destino
    }); // cierra el objeto
  } // cierra el método

  // Lista comentarios; llamado desde publicacion-detalle.component.ts:108 y :138. (S3)
  listarComentarios( // lista comentarios de una publicación
    id: string, // id de la publicación
    query: CommentQuery = {}, // parámetros de consulta
  ): Observable<ComentariosResponse> { // cierra la firma
    let params = new HttpParams(); // inicia los parámetros
    if (query.offset !== undefined) { // si hay offset
      params = params.set('offset', query.offset); // agrega el offset
    } // cierra el if
    if (query.limit !== undefined) { // si hay límite
      params = params.set('limit', query.limit); // agrega el límite
    } // cierra el if

    return this.http // realiza la petición HTTP
      .get<ComentariosResponse>(`${this.apiUrl}/${id}/comentarios`, { params }) // GET a /comentarios
      .pipe( // encadena operadores
        catchError((error: HttpErrorResponse) => { // captura el error HTTP
          if (error.status === 404) { // si es 404
            return this.obtener(id).pipe( // usa la publicación como respaldo
              map((post) => this.comentariosDesdePost(post, query)), // construye comentarios desde la publicación
            ); // cierra el map
          } // cierra el if
          return throwError(() => error); // repropaga otros errores
        }), // cierra el catchError
      ); // cierra el pipe
  } // cierra el método

  // Agrega un comentario; llamado desde publicacion-card.component.ts:258 y publicacion-detalle.component.ts:208.
  comentar(id: string, texto: string): Observable<Comentario> { // agrega un comentario (S3)
    return this.http // realiza la petición HTTP
      .post<Comentario | Post>(`${this.apiUrl}/${id}/comentarios`, { texto }) // POST con el texto
      .pipe( // encadena operadores
        map((res) => // transforma la respuesta
          'texto' in res // si la respuesta trae el comentario
            ? this.normalizarComentario(res) // lo normaliza
            : this.ultimoComentario(res), // si no, toma el último del post
        ), // cierra la condición
      ); // cierra el pipe
  } // cierra el método

  // Edita un comentario; llamado desde publicacion-detalle.component.ts:252. (S3)
  editarComentario( // edita un comentario
    pubId: string, // id de la publicación
    commentId: string, // id del comentario
    texto: string, // nuevo texto
  ): Observable<Comentario> { // cierra la firma
    return this.http // realiza la petición HTTP
      .put<Comentario>( // PUT al comentario
        `${this.apiUrl}/${pubId}/comentarios/${commentId}`, // url del comentario
        { texto }, // cuerpo con el texto
      ) // cierra la llamada
      .pipe(map((res) => this.normalizarComentario(res))); // normaliza la respuesta
  } // cierra el método

  // Obtiene el último comentario de una publicación; llamado en post.service.ts:190. (S3)
  private ultimoComentario(post: Post): Comentario { // obtiene el último comentario del post
    const ordenados = [...post.comentarios].sort( // ordena por fecha descendente
      (a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime(), // compara por fecha
    ); // cierra el sort
    const comentario = ordenados[0]; // toma el primero
    if (!comentario) { // si no hay comentario
      throw new Error('No se pudo obtener el comentario creado'); // lanza un error
    } // cierra el if
    return this.normalizarComentario(comentario); // lo normaliza y devuelve
  } // cierra el método

  // Construye comentarios paginados desde una publicación; llamado en post.service.ts:174. (S3)
  private comentariosDesdePost( // construye comentarios paginados
    post: Post, // publicación de origen
    query: CommentQuery, // parámetros de consulta
  ): ComentariosResponse { // cierra la firma
    const offset = query.offset ?? 0; // desplazamiento por defecto 0
    const limit = query.limit ?? 5; // límite por defecto 5
    const ordenados = [...post.comentarios].sort( // ordena por fecha y id
      (a, b) => // compara fecha
        new Date(b.fecha).getTime() - new Date(a.fecha).getTime() || // o por id si empatan
        (b._id ?? '').localeCompare(a._id ?? ''), // compara ids
    ); // cierra el sort
    const pagina = ordenados // toma la página
      .slice(offset, offset + limit) // recorta el rango
      .map((comentario) => this.normalizarComentario(comentario)); // normaliza cada comentario
 // cierra el return
    return { // arma la respuesta
      total: ordenados.length, // total de comentarios
      offset, // desplazamiento
      limit, // límite
      hasMore: offset + pagina.length < ordenados.length, // si hay más resultados
      comentarios: pagina, // comentarios de la página
    }; // cierra el objeto
  } // cierra el método

  // Normaliza un comentario parcial; llamado en post.service.ts:189, :164, :175 y :191. (S3)
  private normalizarComentario(comentario: Partial<Comentario>): Comentario { // normaliza un comentario parcial
    return { // arma el comentario completo
      _id: comentario._id ?? '', // id o vacío
      autor: comentario.autor ?? '', // autor o vacío
      texto: comentario.texto ?? '', // texto o vacío
      fecha: comentario.fecha ?? new Date().toISOString(), // fecha o la actual
      modificado: Boolean(comentario.modificado), // marca de modificado
    }; // cierra el objeto
  } // cierra el método
} // cierra la clase
