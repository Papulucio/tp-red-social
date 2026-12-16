/**
 * Archivo: users/schemas/user.schema.ts
 * Propósito: define el schema de usuario, sus campos, el enum de perfiles y la serialización segura sin contraseña. (S1)
 * Miembros y comunicación:
 *  - Perfil
 *  - User
 *  - UserDocument
 *  - UserSchema
 * Se comunica con: users.service.ts, auth.service.ts, posts.service.ts, stats.service.ts, seed-admin.ts y admin.guard.ts, que usan User, UserDocument o Perfil.
 */
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type UserDocument = HydratedDocument<User>; // alias del documento hidratado de User

// Enum de perfiles; usado en create-user-admin.dto.ts:64, users.service.ts:38, admin.guard.ts:16 y stats.service.ts.
export enum Perfil { // enum con los perfiles disponibles
  USUARIO = 'usuario', // perfil usuario (S1)
  ADMINISTRADOR = 'administrador', // perfil administrador (S1)
} // cierra el enum

@Schema({ // define el schema con timestamps y transformación JSON
  timestamps: true, // agrega createdAt y updatedAt automáticamente (S1)
  toJSON: { // configura la serialización toJSON (S1)
    virtuals: true, // incluye los virtuals
    transform: (_doc, ret: Record<string, unknown>) => { // transforma el documento antes de serializarlo
      delete ret.password; // elimina el password del JSON
      return ret; // devuelve el objeto transformado
    }, // cierra el transform
  }, // cierra toJSON
}) // cierra el decorador Schema
// Clase del schema User; base de UserDocument, usada en users.service.ts, auth.service.ts, posts.service.ts, stats.service.ts y seed-admin.ts.
export class User { // clase que representa un usuario
  @Prop({ required: true, trim: true }) // campo obligatorio y recortado ((S1))
  nombre: string; // nombre (S1)

  @Prop({ required: true, trim: true }) // campo obligatorio y recortado
  apellido: string; // apellido (S1)

  @Prop({ required: true, unique: true, lowercase: true, trim: true }) // correo obligatorio, único, en minúsculas y recortado
  correo: string; // correo (S1)

  @Prop({ required: true, unique: true, trim: true }) // nombre de usuario obligatorio y único
  nombreUsuario: string; // nombre de usuario (S1)

  @Prop({ required: true }) // campo obligatorio
  password: string; // contraseña hasheada (S1)

  @Prop({ required: true }) // campo obligatorio
  fechaNacimiento: Date; // fecha de nacimiento (S1)

  @Prop({ default: '' }) // valor por defecto vacío
  descripcion: string; // descripción (S1)

  @Prop({ default: '' }) // valor por defecto vacío
  imagenPerfil: string; // ruta de la imagen de perfil (S1)

  @Prop({ type: String, enum: Perfil, default: Perfil.USUARIO }) // campo enum con valor por defecto usuario
  perfil: Perfil; // perfil (S1)

  @Prop({ default: true }) // valor por defecto activo
  activo: boolean; // indica si la cuenta está habilitada (S4)
} // cierra la clase

// Schema generado; registrado en users.module.ts:20.
export const UserSchema = SchemaFactory.createForClass(User); // genera el schema a partir de la clase
