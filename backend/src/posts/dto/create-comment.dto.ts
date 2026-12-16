/**
 * Archivo: posts/dto/create-comment.dto.ts
 * Propósito: valida el texto al crear un comentario.
 * Miembros y comunicación:
 *  - texto
 * Se comunica con: posts.controller.ts:175, que lo recibe en el cuerpo; y posts.service.ts:399, que lo consume en addComment.
 */
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

// DTO de comentario; usado en posts.controller.ts:175 y posts.service.ts:399.
export class CreateCommentDto { // clase con la validación del comentario
  @IsString() // valida que sea string ((S3))
  @IsNotEmpty({ message: 'El comentario no puede estar vacío' }) // valida que no esté vacío
  @MaxLength(500, { message: 'El comentario no puede superar los 500 caracteres' }) // máximo 500 caracteres con mensaje
  texto: string; // texto del comentario (S3)
} // cierra la clase
