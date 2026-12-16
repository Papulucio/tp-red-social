/**
 * Archivo: posts/dto/update-comment.dto.ts
 * Propósito: valida el nuevo texto al editar un comentario. (S3)
 * Miembros y comunicación:
 *  - texto
 * Se comunica con: posts.controller.ts:111, que lo recibe en el cuerpo; y posts.service.ts:424, que lo consume en editComment.
 */
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

// DTO de edición de comentario; usado en posts.controller.ts:111 y posts.service.ts:424.
export class UpdateCommentDto { // clase con la validación del texto editado
  @IsString() // valida que sea string ((S3))
  @IsNotEmpty({ message: 'El comentario no puede estar vacío' }) // valida que no esté vacío
  @MaxLength(500, { // máximo 500 caracteres
    message: 'El comentario no puede superar los 500 caracteres', // mensaje de error
  }) // cierra el objeto de mensaje
  texto: string; // nuevo texto del comentario (S3)
} // cierra la clase
