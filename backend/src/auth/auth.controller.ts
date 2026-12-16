/**
 * Archivo: auth/auth.controller.ts
 * Propósito: expone por HTTP los endpoints de autenticación: registro, login, autorizar y refrescar. (S1)
 * Miembros y comunicación:
 *  - registro
 *  - login
 *  - autorizar
 *  - refrescar
 * Se comunica con: auth.service.ts, que contiene la lógica; multer.config.ts para la subida de imagen; y token.util.ts para extraer el Bearer; el frontend lo consume desde core/services/auth.service.ts.
 */
import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Request } from 'express';
import { multerOptions } from '../common/multer.config.js';
import { AuthService } from './auth.service.js';
import { LoginDto } from './dto/login.dto.js';
import { RegistroDto } from './dto/registro.dto.js';
import { extraerBearer } from './utils/token.util.js';

@Controller('auth') // declara el controlador con prefijo de ruta auth
// Clase controlador con ruta base auth; consumida por el frontend en auth.service.ts:45.
export class AuthController { // clase controlador de autenticación
  constructor(private readonly authService: AuthService) {} // inyecta AuthService

  @Post('registro') // define la ruta POST registro ((S1))
  @HttpCode(HttpStatus.CREATED) // responde con código 201
  @UseInterceptors(FileInterceptor('imagenPerfil', multerOptions)) // interceptor de archivo para imagenPerfil con multer
  // Endpoint POST /auth/registro; lo llama el frontend en auth.service.ts:79.
  registro( // manejador del registro
    @Body() dto: RegistroDto, // recibe el cuerpo validado como RegistroDto
    @UploadedFile() file?: Express.Multer.File, // recibe el archivo subido opcional
  ) { // cierra la firma del método
    return this.authService.registro(dto, file); // delega en AuthService.registro y devuelve usuario y token
  } // cierra el método

  @Post('login') // define la ruta POST login ((S1))
  @HttpCode(HttpStatus.OK) // responde con código 200
  // Endpoint POST /auth/login; lo llama el frontend en auth.service.ts:72.
  login(@Body() dto: LoginDto) { // manejador del login; recibe el cuerpo validado (S1)
    return this.authService.login(dto); // delega en AuthService.login
  } // cierra el método

  @Post('autorizar') // define la ruta POST autorizar
  @HttpCode(HttpStatus.OK) // responde con código 200
  // Endpoint POST /auth/autorizar; lo llama el frontend en auth.service.ts:106.
  autorizar(@Req() req: Request) { // manejador de autorizar; recibe el request (S3)
    return this.authService.autorizar( // delega en AuthService.autorizar
      extraerBearer(req.headers.authorization), // extrae el token Bearer del header con token.util.ts
    ); // cierra la llamada a autorizar
  } // cierra el método

  @Post('refrescar') // define la ruta POST refrescar
  @HttpCode(HttpStatus.OK) // responde con código 200 ((S1))
  // Endpoint POST /auth/refrescar; lo llama el frontend en auth.service.ts:126.
  refrescar(@Req() req: Request) { // manejador de refrescar; recibe el request (S3)
    return this.authService.refrescar( // delega en AuthService.refrescar
      extraerBearer(req.headers.authorization), // extrae el token Bearer del header
    ); // cierra la llamada
  } // cierra el método
} // cierra la clase
