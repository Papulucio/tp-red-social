/**
 * Archivo: posts/dto/share-post.dto.ts
 * Propósito: valida el usuario destino al compartir una publicación. (S6)
 * Miembros y comunicación:
 *  - usuarioDestinoId
 * Se comunica con: posts.controller.ts:164, que lo recibe en el cuerpo; y posts.service.ts:286, que lo consume en compartir.
 */
import { IsMongoId } from 'class-validator';

// DTO para compartir; usado en posts.controller.ts:164 y posts.service.ts:286.
export class SharePostDto { // clase con el destinatario
  @IsMongoId({ message: 'El usuario destino no es válido' }) // valida que sea un ObjectId de Mongo ((S6))
  usuarioDestinoId: string; // id del usuario que recibe la publicación (S6)
} // cierra la clase
