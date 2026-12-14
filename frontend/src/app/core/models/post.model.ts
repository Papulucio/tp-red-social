/**
 * Archivo: core/models/post.model.ts
 * Propósito: tipa publicaciones, comentarios and listados que usa el módulo de publicaciones.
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
  User, // toma del tipo User
  '_id' | 'nombre' | 'apellido' | 'nombreUsuario' | 'imagenPerfil' // campos elegidos del usuario
>; // cierra el Pick
 // cierra el tipo
// Comentario de una publicación; usado por post.service.ts.
export interface Comentario { // comentario de una publicación
  _id: string; // identificador del comentario
  autor: AutorResumen | string; // autor del comentario
  texto: string; // texto del comentario
  fecha: string; // fecha del comentario
  modificado: boolean; // indica si fue editado
} // cierra la interfaz

// Publicación completa; usada por post.service.ts y las tarjetas.
export interface Post { // publicación
  _id: string; // identificador de la publicación
  titulo: string; // título
  mensaje: string; // mensaje o cuerpo
  imagenUrl: string; // url de la imagen
  autor: AutorResumen | string; // autor de la publicación
  meGusta: string[]; // ids de usuarios que dieron me gusta
  guardados?: string[]; // ids de usuarios que la guardaron
  cantidadGuardados?: number; // cantidad de guardados
  cantidadCompartidos?: number; // cantidad de veces compartida
  guardadoPorUsuarioActual?: boolean; // si el usuario actual la guardó
  comentarios: Comentario[]; // lista de comentarios
  activo: boolean; // si está activa
  createdAt: string; // fecha de creación
  updatedAt: string; // fecha de actualización
} // cierra la interfaz

// Respuesta paginada de publicaciones; usada en post.service.ts.listar.
export interface PostListResponse { // respuesta paginada de publicaciones
  total: number; // total de publicaciones
  offset: number; // desplazamiento
  limit: number; // límite de la página
  page?: number; // número de página opcional
  hasMore: boolean; // si hay más resultados
  totalPages: number; // total de páginas
  publicaciones: Post[]; // arreglo de publicaciones
} // cierra la interfaz

// Respuesta paginada de comentarios; usada en post.service.ts.listarComentarios.
export interface ComentariosResponse { // respuesta paginada de comentarios
  total: number; // total de comentarios
  offset: number; // desplazamiento
  limit: number; // límite de la página
  hasMore: boolean; // si hay más resultados
  comentarios: Comentario[]; // arreglo de comentarios
} // cierra la interfaz

// Elemento de publicación compartida; usado en las compartidas.
export interface CompartidoItem { // publicación compartida recibida
  _id: string; // identificador del compartido
  fecha: string; // fecha del compartido
  emisor: AutorResumen | string; // usuario que compartió
  publicacion: Post; // publicación compartida
} // cierra la interfaz

// Respuesta paginada de compartidas; usada en post.service.ts.listarCompartidasConmigo.
export interface CompartidosResponse { // respuesta paginada de compartidas
  total: number; // total de compartidas
  offset: number; // desplazamiento
  limit: number; // límite de la página
  page?: number; // número de página opcional
  hasMore: boolean; // si hay más resultados
  totalPages: number; // total de páginas
  compartidos: CompartidoItem[]; // arreglo de compartidos
} // cierra la interfaz
