import { IsMongoId } from 'class-validator';

export class SharePostDto {
  @IsMongoId({ message: 'El usuario destino no es válido' })
  usuarioDestinoId: string;
}
