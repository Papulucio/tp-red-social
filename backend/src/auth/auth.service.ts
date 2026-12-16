/**
 * Archivo: auth/auth.service.ts
 * Propósito: lógica de autenticación: registro, login, autorización, refresco de token y firma de JWT. (S1)
 * Miembros y comunicación:
 *  - registro
 *  - login
 *  - autorizar
 *  - refrescar
 *  - signToken
 *  - verificar
 * Se comunica con: users.service.ts para buscar y crear usuarios, ingreso.schema.ts para registrar logins, token.util.ts para normalizar el payload y auth.controller.ts, que expone los métodos por HTTP.
 */
import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import * as bcrypt from 'bcrypt';
import { Model } from 'mongoose';
import { UserDocument } from '../users/schemas/user.schema.js';
import { UsersService } from '../users/users.service.js';
import { LoginDto } from './dto/login.dto.js';
import { RegistroDto } from './dto/registro.dto.js';
import { Ingreso, IngresoDocument } from './schemas/ingreso.schema.js';
import {
  type JwtPayload,
  type PayloadSinNormalizar,
  normalizarPayload,
} from './utils/token.util.js';

@Injectable() // @Injectable registra el servicio
// Clase del servicio de autenticación; usada por auth.controller.ts:32.
export class AuthService { // clase con la lógica de autenticación
  constructor( // constructor con dependencias inyectadas
    private readonly usersService: UsersService, // UsersService para buscar y crear usuarios; extra?do de backend/src/users/users.service.ts:53
    private readonly jwtService: JwtService, // JwtService para firmar y verificar tokens
    @InjectModel(Ingreso.name) // @InjectModel inyecta el modelo de Ingreso; extra?do de backend/src/auth/schemas/ingreso.schema.ts:18
    private readonly ingresoModel: Model<IngresoDocument>, // modelo Mongoose de ingresos; extra?do de backend/src/auth/schemas/ingreso.schema.ts:14
  ) {} // cierra el constructor

  // Método de registro; llamado desde auth.controller.ts:42.
  async registro(dto: RegistroDto, file?: Express.Multer.File) { // recibe el DTO de registro y un archivo opcional; extra?do de backend/src/auth/dto/registro.dto.ts:11 (S1)
    const correo = dto.correo.toLowerCase(); // normaliza el correo a minúsculas

    if (await this.usersService.findByCorreo(correo)) { // si ya existe un usuario con ese correo; extra?do de backend/src/users/users.service.ts:67
      throw new BadRequestException('El correo ya está registrado'); // lanza error de correo repetido
    } // cierra el if

    if (await this.usersService.findByNombreUsuario(dto.nombreUsuario)) { // si ya existe el nombre de usuario; extra?do de backend/src/users/users.service.ts:72
      throw new BadRequestException('El nombre de usuario ya está en uso'); // lanza error de nombre de usuario en uso
    } // cierra el if

    const password = await bcrypt.hash(dto.password, 10); // hashea la contraseña con bcrypt y salt 10

    const user = await this.usersService.create({ // crea el usuario con los datos normalizados; extra?do de backend/src/users/users.service.ts:61
      nombre: dto.nombre, // nombre
      apellido: dto.apellido, // apellido
      correo, // correo normalizado
      nombreUsuario: dto.nombreUsuario, // nombre de usuario
      password, // contraseña hasheada
      fechaNacimiento: new Date(dto.fechaNacimiento), // fecha de nacimiento convertida a Date
      descripcion: dto.descripcion ?? '', // descripción o cadena vacía
      imagenPerfil: file ? `/uploads/${file.filename}` : '', // ruta del archivo subido o vacía
    }); // cierra el objeto de creación

    return { // devuelve usuario y token
      usuario: user.toJSON(), // usuario serializado sin password
      token: this.signToken(user), // token JWT firmado para el usuario
    }; // cierra el retorno
  } // cierra registro

  // Método de login; llamado desde auth.controller.ts:49.
  async login(dto: LoginDto) { // recibe el DTO con identificador y contraseña; extra?do de backend/src/auth/dto/login.dto.ts:12 (S1)
    const user = await this.usersService.findByIdentifier(dto.identificador); // busca al usuario por correo o nombre de usuario; extra?do de backend/src/users/users.service.ts:77

    if (!user) { // si no se encontró
      throw new UnauthorizedException('Credenciales inválidas'); // lanza 401 por credenciales inválidas
    } // cierra el if

    if (user.activo === false) { // si la cuenta está deshabilitada
      throw new UnauthorizedException( // lanza 401 explicando que está deshabilitada
        'Tu cuenta está deshabilitada. Contactá al administrador.', // mensaje para el usuario
      ); // cierra la excepción
    } // cierra el if

    const coincide = await bcrypt.compare(dto.password, user.password); // compara la contraseña enviada con el hash guardado

    if (!coincide) { // si no coincide
      throw new UnauthorizedException('Credenciales inválidas'); // lanza 401 por credenciales inválidas
    } // cierra el if

    await this.ingresoModel.create({ // registra el ingreso del usuario
      usuario: user._id, // referencia al usuario
      createdAt: new Date(), // fecha del ingreso
    }); // cierra el objeto de ingreso

    return { // devuelve usuario y token
      usuario: user.toJSON(), // usuario serializado
      token: this.signToken(user), // token JWT firmado
    }; // cierra el retorno
  } // cierra login

  // Método que valida un token y devuelve el usuario; llamado desde auth.controller.ts:56.
  async autorizar(token: string) { // recibe el token y valida la sesión (S3)
    const payload = this.verificar(token); // verifica y normaliza el token

    let usuario: UserDocument; // declara la variable usuario; extra?do de backend/src/users/schemas/user.schema.ts:14
    try { // intenta buscar al usuario del token
      usuario = await this.usersService.findById(payload.uuid); // busca por uuid del payload; extra?do de backend/src/users/users.service.ts:89
    } catch { // si la búsqueda falla
      throw new UnauthorizedException('Token inválido o expirado'); // lanza 401 por token inválido o expirado
    } // cierra el catch

    if (usuario.activo === false) { // si la cuenta está deshabilitada
      throw new UnauthorizedException( // lanza 401 explicando que está deshabilitada
        'Tu cuenta está deshabilitada. Contactá al administrador.', // mensaje para el usuario
      ); // cierra la excepción
    } // cierra el if

    return { // devuelve los datos de sesión
      uuid: payload.uuid, // uuid del usuario
      correo: payload.correo, // correo
      nombreUsuario: payload.nombreUsuario, // nombre de usuario
      rol: payload.rol, // rol
      usuario: usuario.toJSON(), // usuario serializado
    }; // cierra el objeto
  } // cierra autorizar

  // Método que renueva el token; llamado desde auth.controller.ts:65.
  refrescar(token: string) { // recibe un token válido (S3)
    const payload = this.verificar(token); // lo verifica y normaliza
    return { token: this.jwtService.sign(payload) }; // firma un nuevo token con el mismo payload y lo devuelve
  } // cierra refrescar

  // Método privado que firma un JWT; se usa en este archivo en auth.service.ts:70 y auth.service.ts:101. (S3)
  private signToken(user: UserDocument): string { // recibe el documento de usuario y devuelve el token; extra?do de backend/src/users/schemas/user.schema.ts:14
    return this.jwtService.sign({ // firma el payload con JwtService
      uuid: user._id.toString(), // uuid del usuario como string
      nombreUsuario: user.nombreUsuario, // nombre de usuario
      correo: user.correo, // correo
      rol: user.perfil, // perfil como rol
    }); // cierra el payload firmado
  } // cierra signToken

  // Método privado que verifica un token; se usa en este archivo en auth.service.ts:107 y auth.service.ts:133. (S3)
  private verificar(token: string): JwtPayload { // recibe el token y devuelve el payload normalizado
    try { // intenta verificar el token
      return normalizarPayload( // normaliza el payload verificado
        this.jwtService.verify<PayloadSinNormalizar>(token), // verifica firma y expiración con JwtService
      ); // cierra la llamada a normalizarPayload
    } catch (error) { // captura cualquier error de verificación
      if (error instanceof UnauthorizedException) { // si el error ya es UnauthorizedException
        throw error; // lo vuelve a lanzar tal cual
      } // cierra el if
      throw new UnauthorizedException('Token inválido o expirado'); // lanza 401 por token inválido o expirado
    } // cierra el catch
  } // cierra verificar
} // cierra la clase
