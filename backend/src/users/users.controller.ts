/**
 * Archivo: users/users.controller.ts
 * Propósito: expone por HTTP la gestión de usuarios y perfiles: listar, buscar para compartir, crear, habilitar, deshabilitar, ver perfil y actualizar. (S1)
 * Miembros y comunicación:
 *  - findAll
 *  - listarParaCompartir
 *  - create
 *  - disable
 *  - enable
 *  - findOne
 *  - update
 * Se comunica con: users.service.ts, que contiene la lógica; multer.config.ts para imágenes; y los guards JwtAuthGuard y AdminGuard; el frontend lo consume desde core/services/user.service.ts.
 */
import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import * as bcrypt from 'bcrypt';
import { multerOptions } from '../common/multer.config.js';
import { GetUser } from '../auth/decorators/get-user.decorator.js';
import { AdminGuard } from '../auth/guards/admin.guard.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import type { AuthUser } from '../auth/interfaces/auth-user.interface.js';
import { CreateUserAdminDto } from './dto/create-user-admin.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { UsersService } from './users.service.js';

// Controlador de usuarios con ruta base usuarios; protegido con JwtAuthGuard.
@Controller('usuarios') // declara el controlador con prefijo usuarios
@UseGuards(JwtAuthGuard) // aplica JwtAuthGuard a todas las rutas; extra?do de backend/src/auth/guards/jwt-auth.guard.ts:26
// Clase controlador; consumida por el frontend en user.service.ts:26.
export class UsersController { // clase controlador de usuarios
  constructor(private readonly usersService: UsersService) {} // inyecta UsersService; extra?do de backend/src/users/users.service.ts:53

  @Get() // define la ruta GET /usuarios (S4)
  @UseGuards(AdminGuard) // restringe a administradores; extra?do de backend/src/auth/guards/admin.guard.ts:20
  // Endpoint GET /usuarios solo admin; lo llama el frontend en user.service.ts listar.
  async findAll() { // manejador que lista usuarios (S4)
    const users = await this.usersService.findAll(); // pide todos los usuarios al servicio; extra?do de backend/src/users/users.service.ts:124
    return users.map((user) => user.toJSON()); // devuelve los usuarios serializados
  } // cierra el método

  @Get('compartir') // define la ruta GET /usuarios/compartir
  // Endpoint GET /usuarios/compartir; lo llama el frontend en user.service.ts:39.
  async listarParaCompartir( // manejador para elegir destinatario al compartir (S6)
    @GetUser() currentUser: AuthUser, // usuario autenticado inyectado por GetUser; extra?do de backend/src/auth/decorators/get-user.decorator.ts:12, backend/src/auth/interfaces/auth-user.interface.ts:9
    @Query('buscar') buscar?: string, // texto de búsqueda opcional
  ) { // cierra la firma
    const users = await this.usersService.listarParaCompartir( // busca usuarios para compartir excluyendo al actual; extra?do de backend/src/users/users.service.ts:129
      currentUser.userId, // id del usuario actual
      buscar ?? '', // texto de búsqueda o vacío
    ); // cierra la llamada
    return users.map((user) => user.toJSON()); // devuelve los usuarios serializados
  } // cierra el método

  @Post() // define la ruta POST /usuarios (S4)
  @UseGuards(AdminGuard) // restringe a administradores; extra?do de backend/src/auth/guards/admin.guard.ts:20
  @HttpCode(HttpStatus.CREATED) // responde 201
  @UseInterceptors(FileInterceptor('imagenPerfil', multerOptions)) // interceptor para subir imagenPerfil; extra?do de backend/src/common/multer.config.ts:24
  // Endpoint POST /usuarios solo admin; lo llama el frontend en user.service.ts crear.
  async create( // manejador de creación de usuario (S4)
    @Body() dto: CreateUserAdminDto, // recibe el DTO validado; extra?do de backend/src/users/dto/create-user-admin.dto.ts:28
    @UploadedFile() file?: Express.Multer.File, // recibe el archivo opcional
  ) { // cierra la firma
    const correo = dto.correo.toLowerCase(); // normaliza el correo

    if (await this.usersService.findByCorreo(correo)) { // si el correo ya existe; extra?do de backend/src/users/users.service.ts:67
      throw new BadRequestException('El correo ya está registrado'); // lanza error de correo repetido
    } // cierra el if

    if (await this.usersService.findByNombreUsuario(dto.nombreUsuario)) { // si el nombre de usuario ya existe; extra?do de backend/src/users/users.service.ts:72
      throw new BadRequestException('El nombre de usuario ya está en uso'); // lanza error de nombre de usuario en uso
    } // cierra el if

    const password = await bcrypt.hash(dto.password, 10); // hashea la contraseña
    const user = await this.usersService.create({ // crea el usuario en la base; extra?do de backend/src/users/users.service.ts:61
      nombre: dto.nombre, // nombre
      apellido: dto.apellido, // apellido
      correo, // correo
      nombreUsuario: dto.nombreUsuario, // nombre de usuario
      password, // contraseña hasheada
      fechaNacimiento: new Date(dto.fechaNacimiento), // fecha de nacimiento convertida
      descripcion: dto.descripcion ?? '', // descripción o vacío
      imagenPerfil: file ? `/uploads/${file.filename}` : '', // imagen o vacío
      perfil: dto.perfil, // perfil
      activo: true, // activo en true
    }); // cierra el objeto

    return user.toJSON(); // devuelve el usuario serializado
  } // cierra el método

  @Delete(':id') // define la ruta DELETE /usuarios/:id (S4)
  @UseGuards(AdminGuard) // restringe a administradores; extra?do de backend/src/auth/guards/admin.guard.ts:20
  @HttpCode(HttpStatus.OK) // responde 200
  // Endpoint DELETE /usuarios/:id solo admin; lo llama el frontend en user.service.ts deshabilitar.
  async disable(@Param('id') id: string) { // manejador que deshabilita un usuario (S4)
    const user = await this.usersService.setActivo(id, false); // marca al usuario como inactivo; extra?do de backend/src/users/users.service.ts:154
    return user.toJSON(); // devuelve el usuario serializado
  } // cierra el método

  @Post(':id/habilitar') // define la ruta POST /usuarios/:id/habilitar
  @UseGuards(AdminGuard) // restringe a administradores; extra?do de backend/src/auth/guards/admin.guard.ts:20
  @HttpCode(HttpStatus.OK) // responde 200 (S4)
  // Endpoint POST /usuarios/:id/habilitar solo admin; lo llama el frontend en user.service.ts habilitar.
  async enable(@Param('id') id: string) { // manejador que habilita un usuario (S4)
    const user = await this.usersService.setActivo(id, true); // marca al usuario como activo; extra?do de backend/src/users/users.service.ts:154
    return user.toJSON(); // devuelve el usuario serializado
  } // cierra el método

  @Get(':id') // define la ruta GET /usuarios/:id
  // Endpoint GET /usuarios/:id; lo llama el frontend en user.service.ts obtenerPerfil.
  async findOne( // manejador que obtiene un perfil (S5)
    @Param('id') id: string, // id del usuario pedido
    @GetUser() currentUser: AuthUser, // usuario autenticado; extra?do de backend/src/auth/decorators/get-user.decorator.ts:12, backend/src/auth/interfaces/auth-user.interface.ts:9
  ) { // cierra la firma
    return this.usersService.obtenerPerfil(id, currentUser.userId); // delega en obtenerPerfil y registra visita si corresponde; extra?do de backend/src/users/users.service.ts:101
  } // cierra el método

  @Patch(':id') // define la ruta PATCH /usuarios/:id (S4)
  @UseInterceptors(FileInterceptor('imagenPerfil', multerOptions)) // interceptor para subir imagenPerfil; extra?do de backend/src/common/multer.config.ts:24
  // Endpoint PATCH /usuarios/:id; lo llama el frontend en user.service.ts actualizar.
  async update( // manejador de actualización (S5)
    @Param('id') id: string, // id del usuario a editar
    @Body() dto: UpdateUserDto, // DTO con campos opcionales; extra?do de backend/src/users/dto/update-user.dto.ts:19
    @GetUser() currentUser: AuthUser, // usuario autenticado; extra?do de backend/src/auth/decorators/get-user.decorator.ts:12, backend/src/auth/interfaces/auth-user.interface.ts:9
    @UploadedFile() file?: Express.Multer.File, // archivo opcional
  ) { // cierra la firma
    const esPropietario = currentUser.userId === id; // verifica si es el propio perfil
    const esAdmin = currentUser.perfil === 'administrador'; // verifica si es administrador
    if (!esPropietario && !esAdmin) { // si no es propietario ni admin
      throw new ForbiddenException('No podés editar el perfil de otro usuario'); // lanza 403
    } // cierra el if

    const user = await this.usersService.update(id, { // actualiza el usuario con los campos enviados
      nombre: dto.nombre, // nombre
      apellido: dto.apellido, // apellido
      descripcion: dto.descripcion, // descripción
      fechaNacimiento: dto.fechaNacimiento ? new Date(dto.fechaNacimiento) : undefined, // fecha convertida o undefined
      imagenPerfil: file ? `/uploads/${file.filename}` : undefined, // imagen o undefined
    }); // cierra el objeto
    return user.toJSON(); // devuelve el usuario serializado
  } // cierra el método
} // cierra la clase
