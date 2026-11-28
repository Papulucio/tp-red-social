import { Post } from './post.model';
import { User } from './user.model';

export interface PerfilPublicoResponse {
  usuario: User;
  publicaciones: Post[];
}
