/**
 * Archivo: posts/posts.controller.ts
 * Propósito: expone por HTTP las publicaciones: crear, listar, ver detalle, eliminar, like, guardado, compartir y comentarios. (S2)
 * Miembros y comunicación:
 *  - create
 *  - findAll
 *  - listarGuardadas
 *  - listarCompartidasConmigo
 *  - listComments
 *  - findOne
 *  - editComment
 *  - remove
 *  - like
 *  - unlike
 *  - guardar
 *  - quitarGuardado
 *  - quitarGuardadoPost
 *  - compartir
 *  - addComment
 * Se comunica con: posts.service.ts, que contiene la lógica; multer.config.ts para imágenes; los guards y decoradores de auth; y el frontend desde core/services/post.service.ts.
 */
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Put,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { multerOptions } from '../common/multer.config.js';
import { GetUser } from '../auth/decorators/get-user.decorator.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import type { AuthUser } from '../auth/interfaces/auth-user.interface.js';
import { CreateCommentDto } from './dto/create-comment.dto.js';
import { CreatePostDto } from './dto/create-post.dto.js';
import { QueryCommentsDto } from './dto/query-comments.dto.js';
import { QueryPostsDto } from './dto/query-posts.dto.js';
import { SharePostDto } from './dto/share-post.dto.js';
import { UpdateCommentDto } from './dto/update-comment.dto.js';
import { PostsService } from './posts.service.js';

// Controlador de publicaciones con ruta base publicaciones; protegido con JwtAuthGuard.
@Controller('publicaciones') // declara el controlador con prefijo publicaciones
@UseGuards(JwtAuthGuard) // aplica JwtAuthGuard a todas las rutas
// Clase controlador; consumida por el frontend en post.service.ts:57.
export class PostsController { // clase controlador de publicaciones
  constructor(private readonly postsService: PostsService) {} // inyecta PostsService

  @Post() // define la ruta POST /publicaciones ((S2))
  @HttpCode(HttpStatus.CREATED) // responde 201
  @UseInterceptors(FileInterceptor('imagen', multerOptions)) // interceptor para subir la imagen
  // Endpoint POST /publicaciones; lo llama el frontend en post.service.ts:119. (S2)
  create( // manejador de creación
    @Body() dto: CreatePostDto, // recibe el DTO validado
    @GetUser() user: AuthUser, // usuario autenticado
    @UploadedFile() file?: Express.Multer.File, // archivo opcional
  ) { // cierra la firma
    return this.postsService.create(dto, user.userId, file); // delega en PostsService.create
  } // cierra el método

  @Get() // define la ruta GET /publicaciones ((S2))
  // Endpoint GET /publicaciones; lo llama el frontend en post.service.ts:60.
  findAll(@Query() query: QueryPostsDto, @GetUser() user: AuthUser) { // manejador del listado con filtros y paginación (S2)
    return this.postsService.findAll(query, user.userId); // delega en PostsService.findAll
  } // cierra el método

  @Get('guardadas') // define la ruta GET /publicaciones/guardadas
  // Endpoint GET /publicaciones/guardadas; lo llama el frontend en post.service.ts:81.
  listarGuardadas(@Query() query: QueryPostsDto, @GetUser() user: AuthUser) { // manejador de publicaciones guardadas (S6)
    return this.postsService.listarGuardadas(query, user); // delega en PostsService.listarGuardadas
  } // cierra el método

  @Get('compartidas-conmigo') // define la ruta GET /publicaciones/compartidas-conmigo
  // Endpoint GET /publicaciones/compartidas-conmigo; lo llama el frontend en post.service.ts:90. (S6)
  listarCompartidasConmigo( // manejador de compartidas conmigo
    @Query() query: QueryPostsDto, // recibe filtros y paginación
    @GetUser() user: AuthUser, // usuario autenticado
  ) { // cierra la firma
    return this.postsService.listarCompartidosConmigo(query, user); // delega en listarCompartidosConmigo
  } // cierra el método

  @Get(':id/comentarios') // define la ruta GET /publicaciones/:id/comentarios ((S2))
  // Endpoint GET /publicaciones/:id/comentarios; lo llama el frontend en post.service.ts:156. (S3)
  listComments( // manejador del listado de comentarios
    @Param('id') id: string, // id de la publicación
    @Query() query: QueryCommentsDto, // paginación de comentarios
  ) { // cierra la firma
    return this.postsService.listComments(id, query); // delega en listComments
  } // cierra el método

  @Get(':id') // define la ruta GET /publicaciones/:id ((S2))
  // Endpoint GET /publicaciones/:id; lo llama el frontend en post.service.ts:99.
  findOne(@Param('id') id: string, @GetUser() user: AuthUser) { // manejador del detalle (S3)
    return this.postsService.findOne(id, user.userId); // delega en findOne
  } // cierra el método

  @Put(':pubId/comentarios/:commentId') // define la ruta PUT de comentario
  // Endpoint PUT /publicaciones/:pubId/comentarios/:commentId; lo llama el frontend en post.service.ts:196. (S3)
  editComment( // manejador de edición de comentario
    @Param('pubId') pubId: string, // id de la publicación
    @Param('commentId') commentId: string, // id del comentario
    @GetUser() user: AuthUser, // usuario autenticado
    @Body() dto: UpdateCommentDto, // nuevo texto validado
  ) { // cierra la firma
    return this.postsService.editComment(pubId, commentId, dto, user); // delega en editComment
  } // cierra el método

  @Delete(':id') // define la ruta DELETE /publicaciones/:id ((S2))
  @HttpCode(HttpStatus.OK) // responde 200
  // Endpoint DELETE /publicaciones/:id; lo llama el frontend en post.service.ts:124.
  remove(@Param('id') id: string, @GetUser() user: AuthUser) { // manejador de eliminación lógica (S2)
    return this.postsService.remove(id, user); // delega en remove
  } // cierra el método

  @Post(':id/like') // define la ruta POST /publicaciones/:id/like
  @HttpCode(HttpStatus.CREATED) // responde 201
  // Endpoint POST /publicaciones/:id/like; lo llama el frontend en post.service.ts:129.
  like(@Param('id') id: string, @GetUser() user: AuthUser) { // manejador de dar like (S2)
    return this.postsService.like(id, user); // delega en like
  } // cierra el método

  @Delete(':id/like') // define la ruta DELETE /publicaciones/:id/like
  @HttpCode(HttpStatus.OK) // responde 200
  // Endpoint DELETE /publicaciones/:id/like; lo llama el frontend en post.service.ts:134.
  unlike(@Param('id') id: string, @GetUser() user: AuthUser) { // manejador de quitar like (S2)
    return this.postsService.unlike(id, user); // delega en unlike
  } // cierra el método

  @Post(':id/guardar') // define la ruta POST /publicaciones/:id/guardar
  @HttpCode(HttpStatus.CREATED) // responde 201
  // Endpoint POST /publicaciones/:id/guardar; lo llama el frontend en post.service.ts:139.
  guardar(@Param('id') id: string, @GetUser() user: AuthUser) { // manejador de guardar (S6)
    return this.postsService.guardar(id, user); // delega en guardar
  } // cierra el método

  @Delete(':id/guardar') // define la ruta DELETE /publicaciones/:id/guardar
  @HttpCode(HttpStatus.OK) // responde 200
  // Endpoint DELETE /publicaciones/:id/guardar; lo llama el frontend en post.service.ts:144.
  quitarGuardado(@Param('id') id: string, @GetUser() user: AuthUser) { // manejador de quitar guardado (S6)
    return this.postsService.quitarGuardado(id, user); // delega en quitarGuardado
  } // cierra el método

  @Post(':id/quitar-guardado') // define la ruta POST /publicaciones/:id/quitar-guardado
  @HttpCode(HttpStatus.OK) // responde 200
  // Endpoint POST /publicaciones/:id/quitar-guardado; alternativa usada para quitar guardado.
  quitarGuardadoPost(@Param('id') id: string, @GetUser() user: AuthUser) { // manejador alternativo para quitar guardado (S6)
    return this.postsService.quitarGuardado(id, user); // delega en quitarGuardado
  } // cierra el método

  @Post(':id/compartir') // define la ruta POST /publicaciones/:id/compartir
  @HttpCode(HttpStatus.CREATED) // responde 201
  // Endpoint POST /publicaciones/:id/compartir; lo llama el frontend en post.service.ts:149. (S6)
  compartir( // manejador de compartir
    @Param('id') id: string, // id de la publicación
    @GetUser() user: AuthUser, // usuario autenticado
    @Body() dto: SharePostDto, // destinatario validado
  ) { // cierra la firma
    return this.postsService.compartir(id, user, dto); // delega en compartir
  } // cierra el método

  @Post(':id/comentarios') // define la ruta POST /publicaciones/:id/comentarios ((S2))
  @HttpCode(HttpStatus.CREATED) // responde 201
  // Endpoint POST /publicaciones/:id/comentarios; lo llama el frontend en post.service.ts:183. (S3)
  addComment( // manejador de agregar comentario
    @Param('id') id: string, // id de la publicación
    @GetUser() user: AuthUser, // usuario autenticado
    @Body() dto: CreateCommentDto, // texto validado
  ) { // cierra la firma
    return this.postsService.addComment(id, user, dto); // delega en addComment
  } // cierra el método
} // cierra la clase
