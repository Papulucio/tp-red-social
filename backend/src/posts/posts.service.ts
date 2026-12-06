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

const AUTOR_SELECT = 'nombre apellido nombreUsuario imagenPerfil';
const LIMITE_COMENTARIOS = 5;

type ComentarioConId = Comentario & { _id: Types.ObjectId };

export interface ComentarioResponse {
  _id: string;
  autor: unknown;
  texto: string;
  fecha: string;
  modificado: boolean;
}

@Injectable()
export class PostsService {
  constructor(
    @InjectModel(Post.name) private readonly postModel: Model<PostDocument>,
    @InjectModel(Like.name) private readonly likeModel: Model<LikeDocument>,
    @InjectModel(Compartido.name)
    private readonly compartidoModel: Model<CompartidoDocument>,
    private readonly usersService: UsersService,
  ) {}

  async create(
    dto: CreatePostDto,
    userId: string,
    file?: Express.Multer.File,
  ) {
    const post = new this.postModel({
      titulo: dto.titulo,
      mensaje: dto.mensaje,
      imagenUrl: file ? `/uploads/${file.filename}` : '',
      autor: new Types.ObjectId(userId),
    });
    const saved = await post.save();
    const poblado = await this.populateOne(saved._id.toString());
    return this.aPostResponse(poblado, userId);
  }

  async findAll(query: QueryPostsDto, currentUserId?: string) {
    const filter = query.userId
      ? { activo: true, autor: new Types.ObjectId(query.userId) }
      : { activo: true };

    const limit = query.limit ?? 10;
    const offset = query.page ? (query.page - 1) * limit : (query.offset ?? 0);
    const total = await this.postModel.countDocuments(filter).exec();

    let publicaciones: PostDocument[];

    if (query.sort === 'likes') {
      publicaciones = await this.findOrdenado(
        filter,
        { cantidadLikes: -1, createdAt: -1 },
        { cantidadLikes: { $size: '$meGusta' } },
        offset,
        limit,
      );
    } else if (query.sort === 'guardados') {
      publicaciones = await this.findOrdenado(
        filter,
        { cantidadGuardados: -1, createdAt: -1 },
        { cantidadGuardados: { $size: '$guardados' } },
        offset,
        limit,
      );
    } else if (query.sort === 'compartidos') {
      publicaciones = await this.findOrdenado(
        filter,
        { cantidadCompartidos: -1, createdAt: -1 },
        { cantidadCompartidos: { $ifNull: ['$cantidadCompartidos', 0] } },
        offset,
        limit,
      );
    } else {
      publicaciones = await this.postModel
        .find(filter)
        .sort({ createdAt: -1 })
        .skip(offset)
        .limit(limit)
        .populate({ path: 'autor', select: AUTOR_SELECT })
        .populate({ path: 'comentarios.autor', select: AUTOR_SELECT })
        .exec();
    }

    return {
      total,
      offset,
      limit,
      page: query.page ?? Math.floor(offset / limit) + 1,
      hasMore: offset + publicaciones.length < total,
      totalPages: Math.ceil(total / limit),
      publicaciones: publicaciones.map((post) =>
        this.aPostResponse(post, currentUserId),
      ),
    };
  }

  async findOne(id: string, currentUserId?: string) {
    const post = await this.populateOne(id);
    if (!post || !post.activo) {
      throw new NotFoundException('Publicación no encontrada');
    }
    const detalle = this.aPostResponse(post, currentUserId) as Record<
      string,
      unknown
    >;
    detalle.comentarios = [];
    return detalle;
  }

  async remove(id: string, user: AuthUser) {
    const post = await this.getActivePost(id);

    const esAutor = post.autor.toString() === user.userId;
    const esAdmin = user.perfil === 'administrador';

    if (!esAutor && !esAdmin) {
      throw new ForbiddenException(
        'No tenés permiso para eliminar esta publicación',
      );
    }

    post.activo = false;
    await post.save();

    return { message: 'Publicación eliminada correctamente' };
  }

  async like(id: string, user: AuthUser) {
    const post = await this.getActivePost(id);

    const yaDio = post.meGusta.some((u) => u.toString() === user.userId);
    if (yaDio) {
      throw new BadRequestException('Ya le diste me gusta a esta publicación');
    }

    post.meGusta.push(new Types.ObjectId(user.userId));
    await post.save();
    await this.likeModel.create({
      usuario: new Types.ObjectId(user.userId),
      publicacion: post._id,
      activo: true,
      createdAt: new Date(),
    });

    return this.obtenerRespuesta(id, user.userId);
  }

  async unlike(id: string, user: AuthUser) {
    const post = await this.getActivePost(id);

    const indice = post.meGusta.findIndex((u) => u.toString() === user.userId);
    if (indice === -1) {
      throw new BadRequestException(
        'No le habías dado me gusta a esta publicación',
      );
    }

    post.meGusta.splice(indice, 1);
    await post.save();
    await this.likeModel.updateMany(
      {
        usuario: new Types.ObjectId(user.userId),
        publicacion: post._id,
        activo: true,
      },
      { $set: { activo: false } },
    );

    return this.obtenerRespuesta(id, user.userId);
  }

  async guardar(id: string, user: AuthUser) {
    const post = await this.getActivePost(id);
    const yaGuardada = post.guardados.some((u) => u.toString() === user.userId);
    if (yaGuardada) {
      throw new BadRequestException('Ya guardaste esta publicación');
    }

    post.guardados.push(new Types.ObjectId(user.userId));
    await post.save();
    return this.obtenerRespuesta(id, user.userId);
  }

  async quitarGuardado(id: string, user: AuthUser) {
    const post = await this.getActivePost(id);
    const indice = post.guardados.findIndex((u) => u.toString() === user.userId);
    if (indice === -1) {
      throw new BadRequestException('No tenías guardada esta publicación');
    }

    post.guardados.splice(indice, 1);
    await post.save();
    return this.obtenerRespuesta(id, user.userId);
  }

  async listarGuardadas(query: QueryPostsDto, user: AuthUser) {
    const filter = {
      activo: true,
      guardados: new Types.ObjectId(user.userId),
    };
    const limit = query.limit ?? 10;
    const offset = query.page ? (query.page - 1) * limit : (query.offset ?? 0);
    const total = await this.postModel.countDocuments(filter).exec();
    const publicaciones = await this.postModel
      .find(filter)
      .sort({ createdAt: -1 })
      .skip(offset)
      .limit(limit)
      .populate({ path: 'autor', select: AUTOR_SELECT })
      .populate({ path: 'comentarios.autor', select: AUTOR_SELECT })
      .exec();

    return {
      total,
      offset,
      limit,
      page: query.page ?? Math.floor(offset / limit) + 1,
      hasMore: offset + publicaciones.length < total,
      totalPages: Math.ceil(total / limit),
      publicaciones: publicaciones.map((post) => this.aPostResponse(post, user.userId)),
    };
  }

  async compartir(id: string, user: AuthUser, dto: SharePostDto) {
    const post = await this.getActivePost(id);
    if (!isValidObjectId(dto.usuarioDestinoId)) {
      throw new BadRequestException('El usuario destino no es válido');
    }
    if (dto.usuarioDestinoId === user.userId) {
      throw new BadRequestException('No podés compartir una publicación con vos mismo');
    }

    const receptor = await this.usersService.findById(dto.usuarioDestinoId);
    if (!receptor.activo) {
      throw new BadRequestException('El usuario destino no está disponible');
    }

    const existente = await this.compartidoModel
      .findOne({
        publicacion: post._id,
        emisor: new Types.ObjectId(user.userId),
        receptor: receptor._id,
      })
      .exec();
    if (existente) {
      throw new BadRequestException('Ya compartiste esta publicación con ese usuario');
    }

    await this.compartidoModel.create({
      publicacion: post._id,
      emisor: new Types.ObjectId(user.userId),
      receptor: receptor._id,
    });
    await this.postModel.updateOne(
      { _id: post._id },
      { $inc: { cantidadCompartidos: 1 } },
    );

    return { message: 'Publicación compartida correctamente' };
  }

  async listarCompartidosConmigo(query: QueryPostsDto, user: AuthUser) {
    const filter = { receptor: new Types.ObjectId(user.userId) };
    const limit = query.limit ?? 10;
    const offset = query.page ? (query.page - 1) * limit : (query.offset ?? 0);
    const total = await this.compartidoModel.countDocuments(filter).exec();
    const compartidos = await this.compartidoModel
      .find(filter)
      .sort({ createdAt: -1 })
      .skip(offset)
      .limit(limit)
      .populate({ path: 'emisor', select: AUTOR_SELECT })
      .populate({
        path: 'publicacion',
        populate: [
          { path: 'autor', select: AUTOR_SELECT },
          { path: 'comentarios.autor', select: AUTOR_SELECT },
        ],
      })
      .exec();

    const items = compartidos
      .map((item) => {
        const publicacion = item.publicacion as unknown as PostDocument | null;
        if (!publicacion || (publicacion as unknown as { activo?: boolean }).activo === false) {
          return null;
        }
        return {
          _id: item._id.toString(),
          fecha: item.createdAt?.toISOString() ?? new Date().toISOString(),
          emisor: item.emisor,
          publicacion: this.aPostResponse(publicacion, user.userId),
        };
      })
      .filter(Boolean);

    return {
      total,
      offset,
      limit,
      page: query.page ?? Math.floor(offset / limit) + 1,
      hasMore: offset + compartidos.length < total,
      totalPages: Math.ceil(total / limit),
      compartidos: items,
    };
  }

  async listComments(id: string, query: QueryCommentsDto) {
    const post = await this.getActivePost(id);
    await post.populate({ path: 'comentarios.autor', select: AUTOR_SELECT });

    const comentarios = [...post.comentarios] as ComentarioConId[];
    comentarios.sort(
      (a, b) =>
        Number(new Date(b.fecha)) - Number(new Date(a.fecha)) ||
        b._id.toString().localeCompare(a._id.toString()),
    );

    const offset = query.offset ?? 0;
    const limit = query.limit ?? LIMITE_COMENTARIOS;
    const pagina = comentarios.slice(offset, offset + limit);

    return {
      total: comentarios.length,
      offset,
      limit,
      hasMore: offset + pagina.length < comentarios.length,
      comentarios: pagina.map((comentario) =>
        this.aComentarioResponse(comentario),
      ),
    };
  }

  async addComment(id: string, user: AuthUser, dto: CreateCommentDto) {
    const post = await this.getActivePost(id);
    const comentarios = post.comentarios as Types.DocumentArray<ComentarioConId>;

    const comentario = comentarios.create({
      autor: new Types.ObjectId(user.userId),
      texto: dto.texto,
      fecha: new Date(),
      modificado: false,
    } as ComentarioConId);
    comentarios.push(comentario);
    await post.save();
    await post.populate({ path: 'comentarios.autor', select: AUTOR_SELECT });

    const guardado = comentarios.id(comentario._id.toString());
    if (!guardado) {
      throw new NotFoundException('Comentario no encontrado');
    }
    return this.aComentarioResponse(guardado as ComentarioConId);
  }

  async editComment(
    pubId: string,
    commentId: string,
    dto: UpdateCommentDto,
    user: AuthUser,
  ) {
    const post = await this.getPostPorComentario(pubId, commentId);
    const comentarios = post.comentarios as Types.DocumentArray<ComentarioConId>;
    const comentario = comentarios.id(commentId);

    if (!comentario) {
      throw new NotFoundException('Comentario no encontrado');
    }
    if (comentario.autor.toString() !== user.userId) {
      throw new ForbiddenException(
        'No tenés permiso para editar este comentario',
      );
    }

    comentario.texto = dto.texto;
    comentario.modificado = true;
    await post.save();
    await post.populate({ path: 'comentarios.autor', select: AUTOR_SELECT });

    const actualizado = comentarios.id(commentId);
    if (!actualizado) {
      throw new NotFoundException('Comentario no encontrado');
    }
    return this.aComentarioResponse(actualizado as ComentarioConId);
  }

  private async findOrdenado(
    filter: Record<string, unknown>,
    sort: Record<string, 1 | -1>,
    addFields: Record<string, unknown>,
    offset: number,
    limit: number,
  ): Promise<PostDocument[]> {
    const ordenados = (await this.postModel.aggregate([
      { $match: filter },
      { $addFields: addFields },
      { $sort: sort },
      { $skip: offset },
      { $limit: limit },
      { $project: { _id: 1 } },
    ])) as { _id: Types.ObjectId }[];

    const ids = ordenados.map((item) => item._id);
    if (ids.length === 0) {
      return [];
    }
    const encontrados = await this.postModel
      .find({ _id: { $in: ids } })
      .populate({ path: 'autor', select: AUTOR_SELECT })
      .populate({ path: 'comentarios.autor', select: AUTOR_SELECT })
      .exec();
    const porId = new Map(
      encontrados.map((post) => [post._id.toString(), post]),
    );
    return ids
      .map((id) => porId.get(id.toString()))
      .filter(Boolean) as PostDocument[];
  }

  private async getActivePost(id: string): Promise<PostDocument> {
    if (!isValidObjectId(id)) {
      throw new NotFoundException('Publicación no encontrada');
    }
    const post = await this.postModel.findById(id).exec();
    if (!post || !post.activo) {
      throw new NotFoundException('Publicación no encontrada');
    }
    return post;
  }

  private async getPostPorComentario(
    pubId: string,
    commentId: string,
  ): Promise<PostDocument> {
    if (!isValidObjectId(pubId) || !isValidObjectId(commentId)) {
      throw new NotFoundException('Comentario no encontrado');
    }

    const post = await this.postModel
      .findOne({
        activo: true,
        _id: new Types.ObjectId(pubId),
        'comentarios._id': new Types.ObjectId(commentId),
      })
      .exec();

    if (!post) {
      throw new NotFoundException('Comentario no encontrado');
    }
    return post;
  }

  private async obtenerRespuesta(id: string, currentUserId?: string) {
    const post = await this.populateOne(id);
    return this.aPostResponse(post, currentUserId);
  }

  private aComentarioResponse(
    comentario: ComentarioConId,
  ): ComentarioResponse {
    return {
      _id: comentario._id.toString(),
      autor: comentario.autor,
      texto: comentario.texto,
      fecha: new Date(comentario.fecha).toISOString(),
      modificado: Boolean(comentario.modificado),
    };
  }

  private aPostResponse(post: PostDocument | null, currentUserId?: string) {
    if (!post) {
      return null;
    }
    const base = typeof (post as unknown as { toJSON?: () => unknown }).toJSON === 'function'
      ? (post as unknown as { toJSON: () => unknown }).toJSON()
      : post;
    const obj = { ...(base as Record<string, unknown>) };
    const guardados = (post.guardados ?? []) as Types.ObjectId[];
    obj.cantidadGuardados = guardados.length;
    obj.cantidadCompartidos = (post as unknown as { cantidadCompartidos?: number }).cantidadCompartidos ?? 0;
    obj.guardadoPorUsuarioActual = currentUserId
      ? guardados.some((u) => u.toString() === currentUserId)
      : false;
    return obj;
  }

  private populateOne(id: string): Promise<PostDocument | null> {
    return this.postModel
      .findById(id)
      .populate({ path: 'autor', select: AUTOR_SELECT })
      .populate({ path: 'comentarios.autor', select: AUTOR_SELECT })
      .exec();
  }
}
