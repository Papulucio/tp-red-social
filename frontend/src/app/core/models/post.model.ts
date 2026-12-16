/**
 * Archivo: core/models/post.model.ts
 * Propósito: tipa publicaciones, comentarios and listados que usa el módulo de publicaciones. (S2)
 * Miembros y comunicación:
 *  - AutorResumen
 *  - Comentario
 *  - Post
 *  - PostListResponse
 *  - ComentariosResponse
 *  - CompartidoItem
 *  - CompartidosResponse
 * Se comunica con: post.service.ts, que los usa en sus llamadas HTTP, y con los componentes de publicaciones.
 */
import { User } from './user.model';

// Resumen de autor reutilizado en publicaciones y comentarios.
export type AutorResumen = Pick< // tipo con los datos mínimos del autor
  User, // toma del tipo User; extra?do de frontend/src/app/core/models/user.model.ts:13
  '_id' | 'nombre' | 'apellido' | 'nombreUsuario' | 'imagenPerfil' // campos elegidos del usuario
>; // cierra el Pick
 // cierra el tipo
// Comentario de una publicación; usado por post.service.ts.
export interface Comentario { // comentario de una publicación
  _id: string; // identificador del comentario (S2)
  autor: AutorResumen | string; // autor del comentario (S2)
  texto: string; // texto del comentario (S2)
  fecha: string; // fecha del comentario (S2)
  modificado: boolean; // indica si fue editado (S2)
} // cierra la interfaz

// Publicación completa; usada por post.service.ts y las tarjetas.
export interface Post { // publicación
  _id: string; // identificador de la publicación (S2)
  titulo: string; // título (S2)
  mensaje: string; // mensaje o cuerpo (S2)
  imagenUrl: string; // url de la imagen (S2)
  autor: AutorResumen | string; // autor de la publicación (S2)
  meGusta: string[]; // ids de usuarios que dieron me gusta (S2)
  guardados?: string[]; // ids de usuarios que la guardaron (S2)
  cantidadGuardados?: number; // cantidad de guardados (S6)
  cantidadCompartidos?: number; // cantidad de veces compartida (S6)
  guardadoPorUsuarioActual?: boolean; // si el usuario actual la guardó (S6)
  comentarios: Comentario[]; // lista de comentarios (S3)
  activo: boolean; // si está activa (S2)
  createdAt: string; // fecha de creación (S2)
  updatedAt: string; // fecha de actualización (S2)
} // cierra la interfaz

// Respuesta paginada de publicaciones; usada en post.service.ts.listar.
export interface PostListResponse { // respuesta paginada de publicaciones
  total: number; // total de publicaciones (S2)
  offset: number; // desplazamiento (S2)
  limit: number; // límite de la página (S2)
  page?: number; // número de página opcional (S2)
  hasMore: boolean; // si hay más resultados (S2)
  totalPages: number; // total de páginas (S2)
  publicaciones: Post[]; // arreglo de publicaciones (S2)
} // cierra la interfaz

// Respuesta paginada de comentarios; usada en post.service.ts.listarComentarios.
export interface ComentariosResponse { // respuesta paginada de comentarios
  total: number; // total de comentarios (S2)
  offset: number; // desplazamiento (S2)
  limit: number; // límite de la página (S2)
  hasMore: boolean; // si hay más resultados (S2)
  comentarios: Comentario[]; // arreglo de comentarios (S3)
} // cierra la interfaz

// Elemento de publicación compartida; usado en las compartidas.
export interface CompartidoItem { // publicación compartida recibida
  _id: string; // identificador del compartido (S2)
  fecha: string; // fecha del compartido (S2)
  emisor: AutorResumen | string; // usuario que compartió (S2)
  publicacion: Post; // publicación compartida (S2)
} // cierra la interfaz

// Respuesta paginada de compartidas; usada en post.service.ts.listarCompartidasConmigo.
export interface CompartidosResponse { // respuesta paginada de compartidas
  total: number; // total de compartidas (S2)
  offset: number; // desplazamiento (S2)
  limit: number; // límite de la página (S2)
  page?: number; // número de página opcional (S2)
  hasMore: boolean; // si hay más resultados (S2)
  totalPages: number; // total de páginas (S2)
  compartidos: CompartidoItem[]; // arreglo de compartidos (S2)
} // cierra la interfaz
