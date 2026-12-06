import { User } from './user.model';

export type AutorResumen = Pick<
  User,
  '_id' | 'nombre' | 'apellido' | 'nombreUsuario' | 'imagenPerfil'
>;

export interface Comentario {
  _id: string;
  autor: AutorResumen | string;
  texto: string;
  fecha: string;
  modificado: boolean;
}

export interface Post {
  _id: string;
  titulo: string;
  mensaje: string;
  imagenUrl: string;
  autor: AutorResumen | string;
  meGusta: string[];
  guardados?: string[];
  cantidadGuardados?: number;
  cantidadCompartidos?: number;
  guardadoPorUsuarioActual?: boolean;
  comentarios: Comentario[];
  activo: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PostListResponse {
  total: number;
  offset: number;
  limit: number;
  page?: number;
  hasMore: boolean;
  totalPages: number;
  publicaciones: Post[];
}

export interface ComentariosResponse {
  total: number;
  offset: number;
  limit: number;
  hasMore: boolean;
  comentarios: Comentario[];
}

export interface CompartidoItem {
  _id: string;
  fecha: string;
  emisor: AutorResumen | string;
  publicacion: Post;
}

export interface CompartidosResponse {
  total: number;
  offset: number;
  limit: number;
  page?: number;
  hasMore: boolean;
  totalPages: number;
  compartidos: CompartidoItem[];
}
