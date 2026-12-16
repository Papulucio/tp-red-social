/**
 * Archivo: posts/posts.service.ts
 * Propósito: lógica y acceso a datos de publicaciones: crear, listar con orden y paginación, ver, eliminar, likes, guardados, compartidos y comentarios. (S2)
 * Miembros y comunicación:
 *  - ComentarioResponse
 *  - create
 *  - findAll
 *  - findOne
 *  - remove
 *  - like
 *  - unlike
 *  - guardar
 *  - quitarGuardado
 *  - listarGuardadas
 *  - compartir
 *  - listarCompartidosConmigo
 *  - listComments
 *  - addComment
 *  - editComment
 *  - findOrdenado
 *  - getActivePost
 *  - getPostPorComentario
 *  - obtenerRespuesta
 *  - aComentarioResponse
 *  - aPostResponse
 *  - populateOne
 * Se comunica con: posts.controller.ts, que lo invoca; los schemas Post, Like y Compartido; users.service.ts para validar destinatarios; y el frontend a través de post.service.ts.
 */
import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId, Model, Types } from 'mongoose';
import type { AuthUser } from '../auth/interfaces/auth-user.interface.js';
import { UsersService } from '../users/users.service.js';
import { CreateCommentDto } from './dto/create-comment.dto.js';
import { CreatePostDto } from './dto/create-post.dto.js';
import { QueryCommentsDto } from './dto/query-comments.dto.js';
import { QueryPostsDto } from './dto/query-posts.dto.js';
import { SharePostDto } from './dto/share-post.dto.js';
import { UpdateCommentDto } from './dto/update-comment.dto.js';
import { Compartido, CompartidoDocument } from './schemas/compartido.schema.js';
import { Like, LikeDocument } from './schemas/like.schema.js';
import { Comentario, Post, PostDocument } from './schemas/post.schema.js';

const AUTOR_SELECT = 'nombre apellido nombreUsuario imagenPerfil'; // campos del autor que se traen en los populate ((S2))
const LIMITE_COMENTARIOS = 5; // límite por defecto de comentarios por página

type ComentarioConId = Comentario & { _id: Types.ObjectId }; // tipo de comentario con su _id; extra?do de backend/src/posts/schemas/post.schema.ts:20

// Interfaz de respuesta de comentario; usada como retorno en posts.service.ts:528.
export interface ComentarioResponse { // interfaz de respuesta de comentario
  _id: string; // _id como string (S2)
  autor: unknown; // autor poblado (S2)
  texto: string; // texto (S2)
  fecha: string; // fecha ISO (S2)
  modificado: boolean; // si fue editado (S2)
} // cierra la interfaz

@Injectable() // @Injectable registra el servicio
// Clase del servicio de publicaciones; inyectada en posts.controller.ts:55.
export class PostsService { // clase del servicio de publicaciones
  constructor( // constructor con modelos inyectados
    @InjectModel(Post.name) private readonly postModel: Model<PostDocument>, // modelo Post; extra?do de backend/src/posts/schemas/post.schema.ts:39, backend/src/posts/schemas/post.schema.ts:16
    @InjectModel(Like.name) private readonly likeModel: Model<LikeDocument>, // modelo Like; extra?do de backend/src/posts/schemas/like.schema.ts:18, backend/src/posts/schemas/like.schema.ts:14
    @InjectModel(Compartido.name) // @InjectModel del modelo Compartido; extra?do de backend/src/posts/schemas/compartido.schema.ts:18
    private readonly compartidoModel: Model<CompartidoDocument>, // modelo Compartido; extra?do de backend/src/posts/schemas/compartido.schema.ts:14
    private readonly usersService: UsersService, // UsersService para validar destinatarios; extra?do de backend/src/users/users.service.ts:53
  ) {} // cierra el constructor

  // Método create; llamado desde posts.controller.ts:66.
  async create( // crea una publicación (S2)
    dto: CreatePostDto, // DTO validado; extra?do de backend/src/posts/dto/create-post.dto.ts:12
    userId: string, // id del usuario autor
    file?: Express.Multer.File, // archivo opcional
  ) { // cierra la firma
    const post = new this.postModel({ // instancia el documento de publicación
      titulo: dto.titulo, // título
      mensaje: dto.mensaje, // mensaje
      imagenUrl: file ? `/uploads/${file.filename}` : '', // imagen o vacío
      autor: new Types.ObjectId(userId), // autor como ObjectId
    }); // cierra el objeto
    const saved = await post.save(); // guarda la publicación
    const poblado = await this.populateOne(saved._id.toString()); // vuelve a leerla con autor y comentarios poblados
    return this.aPostResponse(poblado, userId); // devuelve la respuesta normalizada
  } // cierra create

  // Método findAll; llamado desde posts.controller.ts:72.
  async findAll(query: QueryPostsDto, currentUserId?: string) { // lista publicaciones con filtros y orden; extra?do de backend/src/posts/dto/query-posts.dto.ts:23 (S2)
    const filter = query.userId // filtra por autor si se pidió, si no solo activas
      ? { activo: true, autor: new Types.ObjectId(query.userId) } // condición por autor
      : { activo: true }; // condición solo activas
 // cierra el filtro
    const limit = query.limit ?? 10; // límite por defecto 10
    const offset = query.page ? (query.page - 1) * limit : (query.offset ?? 0); // calcula offset desde page u offset
    const total = await this.postModel.countDocuments(filter).exec(); // cuenta el total de coincidencias

    let publicaciones: PostDocument[]; // declara el array de publicaciones; extra?do de backend/src/posts/schemas/post.schema.ts:16

    if (query.sort === 'likes') { // si ordena por likes
      publicaciones = await this.findOrdenado( // busca usando agregación por cantidad de likes (S2)
        filter, // filtro
        { cantidadLikes: -1, createdAt: -1 }, // ordena por cantidad de likes y fecha
        { cantidadLikes: { $size: '$meGusta' } }, // agrega el campo calculado cantidadLikes
        offset, // offset
        limit, // límite
      ); // cierra la llamada
    } else if (query.sort === 'guardados') { // si ordena por guardados
      publicaciones = await this.findOrdenado( // busca usando agregación por guardados (S2)
        filter, // filtro
        { cantidadGuardados: -1, createdAt: -1 }, // ordena por guardados y fecha
        { cantidadGuardados: { $size: '$guardados' } }, // agrega cantidadGuardados
        offset, // offset
        limit, // límite
      ); // cierra la llamada
    } else if (query.sort === 'compartidos') { // si ordena por compartidos
      publicaciones = await this.findOrdenado( // busca usando agregación por compartidos (S2)
        filter, // filtro
        { cantidadCompartidos: -1, createdAt: -1 }, // ordena por compartidos y fecha
        { cantidadCompartidos: { $ifNull: ['$cantidadCompartidos', 0] } }, // agrega cantidadCompartidos con ifNull
        offset, // offset
        limit, // límite
      ); // cierra la llamada
    } else { // si no hay orden especial
      publicaciones = await this.postModel // consulta normal (S2)
        .find(filter) // aplica filtro
        .sort({ createdAt: -1 }) // ordena por fecha descendente
        .skip(offset) // saltea offset
        .limit(limit) // limita resultados
        .populate({ path: 'autor', select: AUTOR_SELECT }) // popula autor
        .populate({ path: 'comentarios.autor', select: AUTOR_SELECT }) // popula autores de comentarios
        .exec(); // ejecuta la consulta
    } // cierra el else

    return { // devuelve resultado paginado
      total, // total
      offset, // offset
      limit, // limit
      page: query.page ?? Math.floor(offset / limit) + 1, // página calculada
      hasMore: offset + publicaciones.length < total, // si hay más resultados
      totalPages: Math.ceil(total / limit), // total de páginas
      publicaciones: publicaciones.map((post) => // mapea cada publicación (S2)
        this.aPostResponse(post, currentUserId), // a respuesta normalizada
      ), // cierra el map
    }; // cierra el retorno
  } // cierra findAll

  // Método findOne; llamado desde posts.controller.ts:102.
  async findOne(id: string, currentUserId?: string) { // obtiene una publicación por id (S3)
    const post = await this.populateOne(id); // la busca con populate
    if (!post || !post.activo) { // si no existe o no está activa
      throw new NotFoundException('Publicación no encontrada'); // lanza 404
    } // cierra el if
    const detalle = this.aPostResponse(post, currentUserId) as Record< // normaliza la publicación
      string, // tipo auxiliar
      unknown // clave
    >; // tipo
    detalle.comentarios = []; // quita los comentarios del detalle
    return detalle; // devuelve el detalle
  } // cierra findOne

  // Método remove; llamado desde posts.controller.ts:120.
  async remove(id: string, user: AuthUser) { // elimina lógicamente una publicación; extra?do de backend/src/auth/interfaces/auth-user.interface.ts:9 (S2)
    const post = await this.getActivePost(id); // busca la publicación activa

    const esAutor = post.autor.toString() === user.userId; // verifica si es el autor
    const esAdmin = user.perfil === 'administrador'; // verifica si es administrador

    if (!esAutor && !esAdmin) { // si no es autor ni admin
      throw new ForbiddenException( // lanza 403
        'No tenés permiso para eliminar esta publicación', // mensaje de permiso
      ); // cierra la excepción
    } // cierra el if

    post.activo = false; // marca como inactiva
    await post.save(); // guarda la publicación

    return { message: 'Publicación eliminada correctamente' }; // devuelve mensaje de éxito
  } // cierra remove

  // Método like; llamado desde posts.controller.ts:127.
  async like(id: string, user: AuthUser) { // da me gusta a una publicación; extra?do de backend/src/auth/interfaces/auth-user.interface.ts:9 (S2)
    const post = await this.getActivePost(id); // busca la publicación activa

    const yaDio = post.meGusta.some((u) => u.toString() === user.userId); // verifica si ya dio like
    if (yaDio) { // si ya dio like
      throw new BadRequestException('Ya le diste me gusta a esta publicación'); // lanza error
    } // cierra el if

    post.meGusta.push(new Types.ObjectId(user.userId)); // agrega el usuario al array meGusta
    await post.save(); // guarda la publicación
    await this.likeModel.create({ // registra el like histórico
      usuario: new Types.ObjectId(user.userId), // usuario
      publicacion: post._id, // publicación (S2)
      activo: true, // activo
      createdAt: new Date(), // fecha
    }); // cierra el objeto

    return this.obtenerRespuesta(id, user.userId); // devuelve la publicación actualizada
  } // cierra like

  // Método unlike; llamado desde posts.controller.ts:134.
  async unlike(id: string, user: AuthUser) { // quita el me gusta; extra?do de backend/src/auth/interfaces/auth-user.interface.ts:9 (S2)
    const post = await this.getActivePost(id); // busca la publicación activa

    const indice = post.meGusta.findIndex((u) => u.toString() === user.userId); // busca el índice del usuario en meGusta
    if (indice === -1) { // si no había like
      throw new BadRequestException( // lanza error
        'No le habías dado me gusta a esta publicación', // mensaje
      ); // cierra la excepción
    } // cierra el if

    post.meGusta.splice(indice, 1); // quita el usuario del array
    await post.save(); // guarda la publicación
    await this.likeModel.updateMany( // desactiva los likes históricos
      { // filtro por usuario
        usuario: new Types.ObjectId(user.userId), // publicación
        publicacion: post._id, // solo activos (S2)
        activo: true, // cierra el filtro
      }, // cierra la condición
      { $set: { activo: false } }, // marca como inactivo
    ); // cierra el update

    return this.obtenerRespuesta(id, user.userId); // devuelve la publicación actualizada
  } // cierra unlike

  // Método guardar; llamado desde posts.controller.ts:141.
  async guardar(id: string, user: AuthUser) { // guarda una publicación; extra?do de backend/src/auth/interfaces/auth-user.interface.ts:9 (S6)
    const post = await this.getActivePost(id); // busca la publicación activa
    const yaGuardada = post.guardados.some((u) => u.toString() === user.userId); // verifica si ya estaba guardada
    if (yaGuardada) { // si ya está guardada
      throw new BadRequestException('Ya guardaste esta publicación'); // lanza error
    } // cierra el if

    post.guardados.push(new Types.ObjectId(user.userId)); // agrega el usuario a guardados
    await post.save(); // guarda la publicación
    return this.obtenerRespuesta(id, user.userId); // devuelve la publicación actualizada
  } // cierra guardar

  // Método quitarGuardado; llamado desde posts.controller.ts:148 y :119.
  async quitarGuardado(id: string, user: AuthUser) { // quita una publicación de guardados; extra?do de backend/src/auth/interfaces/auth-user.interface.ts:9 (S6)
    const post = await this.getActivePost(id); // busca la publicación activa
    const indice = post.guardados.findIndex((u) => u.toString() === user.userId); // busca el índice del usuario en guardados
    if (indice === -1) { // si no estaba guardada
      throw new BadRequestException('No tenías guardada esta publicación'); // lanza error
    } // cierra el if

    post.guardados.splice(indice, 1); // quita el usuario del array
    await post.save(); // guarda la publicación
    return this.obtenerRespuesta(id, user.userId); // devuelve la publicación actualizada
  } // cierra quitarGuardado

  // Método listarGuardadas; llamado desde posts.controller.ts:78.
  async listarGuardadas(query: QueryPostsDto, user: AuthUser) { // lista las publicaciones guardadas por el usuario; extra?do de backend/src/auth/interfaces/auth-user.interface.ts:9, backend/src/posts/dto/query-posts.dto.ts:23 (S6)
    const filter = { // filtro de activas
      activo: true, // condición
      guardados: new Types.ObjectId(user.userId), // guardadas por el usuario
    }; // cierra el filtro
    const limit = query.limit ?? 10; // límite por defecto
    const offset = query.page ? (query.page - 1) * limit : (query.offset ?? 0); // calcula offset
    const total = await this.postModel.countDocuments(filter).exec(); // cuenta total
    const publicaciones = await this.postModel // inicia la consulta
      .find(filter) // aplica filtro
      .sort({ createdAt: -1 }) // ordena por fecha
      .skip(offset) // saltea
      .limit(limit) // limita
      .populate({ path: 'autor', select: AUTOR_SELECT }) // popula autor
      .populate({ path: 'comentarios.autor', select: AUTOR_SELECT }) // popula comentarios
      .exec(); // ejecuta

    return { // devuelve paginado
      total, // total
      offset, // offset
      limit, // limit
      page: query.page ?? Math.floor(offset / limit) + 1, // página
      hasMore: offset + publicaciones.length < total, // si hay más
      totalPages: Math.ceil(total / limit), // total páginas
      publicaciones: publicaciones.map((post) => this.aPostResponse(post, user.userId)), // mapea publicaciones a respuesta (S2)
    }; // cierra retorno
  } // cierra listarGuardadas

  // Método compartir; llamado desde posts.controller.ts:166.
  async compartir(id: string, user: AuthUser, dto: SharePostDto) { // comparte una publicación con otro usuario; extra?do de backend/src/auth/interfaces/auth-user.interface.ts:9, backend/src/posts/dto/share-post.dto.ts:11 (S6)
    const post = await this.getActivePost(id); // busca la publicación activa
    if (!isValidObjectId(dto.usuarioDestinoId)) { // valida el id del destinatario
      throw new BadRequestException('El usuario destino no es válido'); // lanza error
    } // cierra el if
    if (dto.usuarioDestinoId === user.userId) { // si intenta compartir consigo mismo
      throw new BadRequestException('No podés compartir una publicación con vos mismo'); // lanza error
    } // cierra el if

    const receptor = await this.usersService.findById(dto.usuarioDestinoId); // busca al usuario destinatario; extra?do de backend/src/users/users.service.ts:89
    if (!receptor.activo) { // si el destinatario no está activo
      throw new BadRequestException('El usuario destino no está disponible'); // lanza error
    } // cierra el if

    const existente = await this.compartidoModel // busca si ya se compartió
      .findOne({ // filtro
        publicacion: post._id, // publicación (S2)
        emisor: new Types.ObjectId(user.userId), // emisor
        receptor: receptor._id, // receptor
      }) // cierra filtro
      .exec(); // ejecuta
    if (existente) { // si ya existía
      throw new BadRequestException('Ya compartiste esta publicación con ese usuario'); // lanza error
    } // cierra el if

    await this.compartidoModel.create({ // crea el registro de compartido
      publicacion: post._id, // publicación (S2)
      emisor: new Types.ObjectId(user.userId), // emisor
      receptor: receptor._id, // receptor
    }); // cierra el objeto
    await this.postModel.updateOne( // incrementa el contador de compartidos
      { _id: post._id }, // filtro por id
      { $inc: { cantidadCompartidos: 1 } }, // incremento en 1
    ); // cierra el update

    return { message: 'Publicación compartida correctamente' }; // devuelve mensaje de éxito
  } // cierra compartir

  // Método listarCompartidosConmigo; llamado desde posts.controller.ts:87.
  async listarCompartidosConmigo(query: QueryPostsDto, user: AuthUser) { // lista publicaciones compartidas conmigo; extra?do de backend/src/auth/interfaces/auth-user.interface.ts:9, backend/src/posts/dto/query-posts.dto.ts:23 (S6)
    const filter = { receptor: new Types.ObjectId(user.userId) }; // filtro por receptor
    const limit = query.limit ?? 10; // límite
    const offset = query.page ? (query.page - 1) * limit : (query.offset ?? 0); // offset
    const total = await this.compartidoModel.countDocuments(filter).exec(); // cuenta total
    const compartidos = await this.compartidoModel // inicia consulta de compartidos
      .find(filter) // aplica filtro
      .sort({ createdAt: -1 }) // ordena por fecha
      .skip(offset) // saltea
      .limit(limit) // limita
      .populate({ path: 'emisor', select: AUTOR_SELECT }) // popula emisor
      .populate({ // popula publicación
        path: 'publicacion', // ruta publicación
        populate: [ // array de populate anidado
          { path: 'autor', select: AUTOR_SELECT }, // popula autor de la publicación
          { path: 'comentarios.autor', select: AUTOR_SELECT }, // popula comentarios
        ], // cierra el array
      }) // cierra el populate
      .exec(); // ejecuta

    const items = compartidos // mapea los compartidos
      .map((item) => { // por cada item
        const publicacion = item.publicacion as unknown as PostDocument | null; // toma la publicación poblada; extra?do de backend/src/posts/schemas/post.schema.ts:16
        if (!publicacion || (publicacion as unknown as { activo?: boolean }).activo === false) { // si no existe o está inactiva
          return null; // la descarta
        } // cierra el if
        return { // arma el item de respuesta
          _id: item._id.toString(), // id del compartido
          fecha: item.createdAt?.toISOString() ?? new Date().toISOString(), // fecha del compartido
          emisor: item.emisor, // emisor poblado
          publicacion: this.aPostResponse(publicacion, user.userId), // publicación normalizada (S2)
        }; // cierra el objeto
      }) // cierra el map
      .filter(Boolean); // quita los nulos

    return { // devuelve paginado
      total, // total
      offset, // offset
      limit, // limit
      page: query.page ?? Math.floor(offset / limit) + 1, // página
      hasMore: offset + compartidos.length < total, // si hay más
      totalPages: Math.ceil(total / limit), // total páginas
      compartidos: items, // compartidos
    }; // cierra el retorno
  } // cierra listarCompartidosConmigo

  // Método listComments; llamado desde posts.controller.ts:96.
  async listComments(id: string, query: QueryCommentsDto) { // lista comentarios paginados; extra?do de backend/src/posts/dto/query-comments.dto.ts:13 (S3)
    const post = await this.getActivePost(id); // busca la publicación activa
    await post.populate({ path: 'comentarios.autor', select: AUTOR_SELECT }); // popula autores de comentarios

    const comentarios = [...post.comentarios] as ComentarioConId[]; // copia los comentarios con tipo con id
    comentarios.sort( // ordena comentarios
      (a, b) => // por fecha descendente
        Number(new Date(b.fecha)) - Number(new Date(a.fecha)) || // resta de fechas
        b._id.toString().localeCompare(a._id.toString()), // desempata por id
    ); // cierra el orden

    const offset = query.offset ?? 0; // offset o 0
    const limit = query.limit ?? LIMITE_COMENTARIOS; // límite o constante
    const pagina = comentarios.slice(offset, offset + limit); // recorta la página

    return { // devuelve paginado
      total: comentarios.length, // total
      offset, // offset
      limit, // limit
      hasMore: offset + pagina.length < comentarios.length, // si hay más
      comentarios: pagina.map((comentario) => // mapea cada comentario
        this.aComentarioResponse(comentario), // a respuesta de comentario
      ), // cierra el map
    }; // cierra el retorno
  } // cierra listComments

  // Método addComment; llamado desde posts.controller.ts:177.
  async addComment(id: string, user: AuthUser, dto: CreateCommentDto) { // agrega un comentario; extra?do de backend/src/auth/interfaces/auth-user.interface.ts:9, backend/src/posts/dto/create-comment.dto.ts:11 (S3)
    const post = await this.getActivePost(id); // busca la publicación activa
    const comentarios = post.comentarios as Types.DocumentArray<ComentarioConId>; // toma el array de comentarios tipado

    const comentario = comentarios.create({ // crea el comentario
      autor: new Types.ObjectId(user.userId), // autor
      texto: dto.texto, // texto
      fecha: new Date(), // fecha
      modificado: false, // no modificado
    } as ComentarioConId); // cierra el objeto
    comentarios.push(comentario); // lo agrega al array
    await post.save(); // guarda la publicación
    await post.populate({ path: 'comentarios.autor', select: AUTOR_SELECT }); // popula autores de comentarios

    const guardado = comentarios.id(comentario._id.toString()); // recupera el comentario guardado por id
    if (!guardado) { // si no se encontró
      throw new NotFoundException('Comentario no encontrado'); // lanza 404; extra?do de backend/src/posts/schemas/post.schema.ts:20
    } // cierra el if
    return this.aComentarioResponse(guardado as ComentarioConId); // devuelve el comentario normalizado
  } // cierra addComment

  // Método editComment; llamado desde posts.controller.ts:113.
  async editComment( // edita un comentario (S3)
    pubId: string, // id de la publicación
    commentId: string, // id del comentario
    dto: UpdateCommentDto, // nuevo texto; extra?do de backend/src/posts/dto/update-comment.dto.ts:11
    user: AuthUser, // usuario; extra?do de backend/src/auth/interfaces/auth-user.interface.ts:9
  ) { // cierra la firma
    const post = await this.getPostPorComentario(pubId, commentId); // busca la publicación que contiene el comentario
    const comentarios = post.comentarios as Types.DocumentArray<ComentarioConId>; // toma el array de comentarios
    const comentario = comentarios.id(commentId); // busca el comentario por id

    if (!comentario) { // si no existe
      throw new NotFoundException('Comentario no encontrado'); // lanza 404; extra?do de backend/src/posts/schemas/post.schema.ts:20
    } // cierra el if
    if (comentario.autor.toString() !== user.userId) { // si no es el autor
      throw new ForbiddenException( // lanza 403
        'No tenés permiso para editar este comentario', // mensaje
      ); // cierra la excepción
    } // cierra el if

    comentario.texto = dto.texto; // actualiza el texto
    comentario.modificado = true; // marca como modificado
    await post.save(); // guarda la publicación
    await post.populate({ path: 'comentarios.autor', select: AUTOR_SELECT }); // popula autores

    const actualizado = comentarios.id(commentId); // recupera el comentario actualizado
    if (!actualizado) { // si no existe
      throw new NotFoundException('Comentario no encontrado'); // lanza 404; extra?do de backend/src/posts/schemas/post.schema.ts:20
    } // cierra el if
    return this.aComentarioResponse(actualizado as ComentarioConId); // devuelve el comentario normalizado
  } // cierra editComment

  // Método privado findOrdenado; se usa en este archivo en posts.service.ts:136, posts.service.ts:112 y posts.service.ts:120. (S2)
  private async findOrdenado( // búsqueda con orden por campo calculado
    filter: Record<string, unknown>, // filtro
    sort: Record<string, 1 | -1>, // orden
    addFields: Record<string, unknown>, // campos agregados
    offset: number, // offset
    limit: number, // límite
  ): Promise<PostDocument[]> { // cierra la firma; extra?do de backend/src/posts/schemas/post.schema.ts:16
    const ordenados = (await this.postModel.aggregate([ // agrega con pipeline
      { $match: filter }, // filtra
      { $addFields: addFields }, // agrega campos calculados
      { $sort: sort }, // ordena
      { $skip: offset }, // saltea
      { $limit: limit }, // limita
      { $project: { _id: 1 } }, // solo trae ids
    ])) as { _id: Types.ObjectId }[]; // cierra el aggregate

    const ids = ordenados.map((item) => item._id); // extrae los ids
    if (ids.length === 0) { // si no hay ids
      return []; // devuelve vacío
    } // cierra el if
    const encontrados = await this.postModel // busca los documentos de esos ids
      .find({ _id: { $in: ids } }) // filtro in
      .populate({ path: 'autor', select: AUTOR_SELECT }) // popula autor
      .populate({ path: 'comentarios.autor', select: AUTOR_SELECT }) // popula comentarios
      .exec(); // ejecuta
    const porId = new Map( // crea mapa id a documento
      encontrados.map((post) => [post._id.toString(), post]), // arma el mapa
    ); // cierra el mapa
    return ids // devuelve en el orden del aggregate
      .map((id) => porId.get(id.toString())) // mapea ids
      .filter(Boolean) as PostDocument[]; // filtra nulos; extra?do de backend/src/posts/schemas/post.schema.ts:16
  } // cierra findOrdenado

  // Método privado getActivePost; se usa en este archivo en posts.service.ts:202, posts.service.ts:186, posts.service.ts:207, posts.service.ts:232, posts.service.ts:245, posts.service.ts:287, posts.service.ts:373 y posts.service.ts:400. (S2)
  private async getActivePost(id: string): Promise<PostDocument> { // obtiene una publicación activa o lanza 404; extra?do de backend/src/posts/schemas/post.schema.ts:16
    if (!isValidObjectId(id)) { // valida el id
      throw new NotFoundException('Publicación no encontrada'); // lanza 404
    } // cierra el if
    const post = await this.postModel.findById(id).exec(); // busca la publicación
    if (!post || !post.activo) { // si no existe o está inactiva
      throw new NotFoundException('Publicación no encontrada'); // lanza 404
    } // cierra el if
    return post; // devuelve la publicación
  } // cierra getActivePost

  // Método privado getPostPorComentario; se usa en este archivo en posts.service.ts:472. (S3)
  private async getPostPorComentario( // busca la publicación que contiene un comentario
    pubId: string, // id de la publicación
    commentId: string, // id del comentario
  ): Promise<PostDocument> { // cierra la firma; extra?do de backend/src/posts/schemas/post.schema.ts:16
    if (!isValidObjectId(pubId) || !isValidObjectId(commentId)) { // valida ambos ids
      throw new NotFoundException('Comentario no encontrado'); // lanza 404; extra?do de backend/src/posts/schemas/post.schema.ts:20
    } // cierra el if

    const post = await this.postModel // busca la publicación
      .findOne({ // filtro
        activo: true, // activa
        _id: new Types.ObjectId(pubId), // por id
        'comentarios._id': new Types.ObjectId(commentId), // que contenga el comentario
      }) // cierra el filtro
      .exec(); // ejecuta

    if (!post) { // si no existe
      throw new NotFoundException('Comentario no encontrado'); // lanza 404; extra?do de backend/src/posts/schemas/post.schema.ts:20
    } // cierra el if
    return post; // devuelve la publicación
  } // cierra getPostPorComentario

  // Método privado obtenerRespuesta; se usa en este archivo en posts.service.ts:239, posts.service.ts:227, posts.service.ts:240 y posts.service.ts:253. ((S2))
  private async obtenerRespuesta(id: string, currentUserId?: string) { // devuelve la respuesta de una publicación
    const post = await this.populateOne(id); // la lee con populate
    return this.aPostResponse(post, currentUserId); // la normaliza
  } // cierra obtenerRespuesta

  // Método privado aComentarioResponse; se usa en este archivo en posts.service.ts:437, posts.service.ts:417 y posts.service.ts:449. (S3)
  private aComentarioResponse( // normaliza un comentario
    comentario: ComentarioConId, // comentario con id
  ): ComentarioResponse { // cierra la firma
    return { // devuelve el objeto
      _id: comentario._id.toString(), // id como string
      autor: comentario.autor, // autor poblado
      texto: comentario.texto, // texto
      fecha: new Date(comentario.fecha).toISOString(), // fecha ISO
      modificado: Boolean(comentario.modificado), // modificado booleano
    }; // cierra el objeto
  } // cierra aComentarioResponse

  // Método privado aPostResponse; se usa en este archivo en posts.service.ts:120, posts.service.ts:146, posts.service.ts:281, posts.service.ts:355 y posts.service.ts:524. (S2)
  private aPostResponse(post: PostDocument | null, currentUserId?: string) { // normaliza una publicación; extra?do de backend/src/posts/schemas/post.schema.ts:16
    if (!post) { // si no hay publicación
      return null; // devuelve null
    } // cierra el if
    const base = typeof (post as unknown as { toJSON?: () => unknown }).toJSON === 'function' // usa toJSON si existe
      ? (post as unknown as { toJSON: () => unknown }).toJSON() // llama a toJSON
      : post; // o usa el documento tal cual
    const obj = { ...(base as Record<string, unknown>) }; // copia el objeto base
    const guardados = (post.guardados ?? []) as Types.ObjectId[]; // toma el array de guardados
    obj.cantidadGuardados = guardados.length; // agrega cantidad de guardados
    obj.cantidadCompartidos = (post as unknown as { cantidadCompartidos?: number }).cantidadCompartidos ?? 0; // agrega cantidad de compartidos
    obj.guardadoPorUsuarioActual = currentUserId // calcula si el usuario actual la guardó
      ? guardados.some((u) => u.toString() === currentUserId) // verifica el usuario en guardados
      : false; // si no hay usuario, false
    return obj; // devuelve el objeto
  } // cierra aPostResponse

  // Método privado populateOne; se usa en este archivo en posts.service.ts:119, posts.service.ts:153 y posts.service.ts:523. (S2)
  private populateOne(id: string): Promise<PostDocument | null> { // lee una publicación con populate; extra?do de backend/src/posts/schemas/post.schema.ts:16
    return this.postModel // inicia consulta
      .findById(id) // busca por id
      .populate({ path: 'autor', select: AUTOR_SELECT }) // popula autor
      .populate({ path: 'comentarios.autor', select: AUTOR_SELECT }) // popula comentarios
      .exec(); // ejecuta
  } // cierra populateOne
} // cierra la clase
