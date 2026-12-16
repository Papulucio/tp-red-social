/**
 * Archivo: posts/dto/create-post.dto.ts
 * Propósito: valida el título y el mensaje al crear una publicación. (S2)
 * Miembros y comunicación:
 *  - titulo
 *  - mensaje
 * Se comunica con: posts.controller.ts:62, que lo recibe en el cuerpo; y posts.service.ts:76, que lo consume en create.
 */
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

// DTO de publicación; usado en posts.controller.ts:62 y posts.service.ts:76.
export class CreatePostDto { // clase con las validaciones de la publicación
  @IsString() // valida que sea string ((S2))
  @IsNotEmpty({ message: 'El título es obligatorio' }) // valida que no esté vacío
  @MaxLength(120, { message: 'El título no puede superar los 120 caracteres' }) // máximo 120 caracteres con mensaje
  titulo: string; // título de la publicación (S2)

  @IsString() // valida que sea string
  @IsNotEmpty({ message: 'El mensaje es obligatorio' }) // valida que no esté vacío
  @MaxLength(2000, { message: 'El mensaje no puede superar los 2000 caracteres' }) // máximo 2000 caracteres con mensaje
  mensaje: string; // mensaje o cuerpo de la publicación (S2)
} // cierra la clase
