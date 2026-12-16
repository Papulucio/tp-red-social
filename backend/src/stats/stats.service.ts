/**
 * Archivo: stats/stats.service.ts
 * Propósito: calcula estadísticas con agregaciones de Mongo: publicaciones, comentarios, ingresos, visitas y me gusta por rango de fechas. (S4)
 * Miembros y comunicación:
 *  - publicacionesPorUsuario
 *  - comentariosPorPeriodo
 *  - comentariosPorPublicacion
 *  - ingresosPorUsuario
 *  - visitasMiPerfil
 *  - meGustaPorDia
 *  - rango
 * Se comunica con: stats.controller.ts, que lo invoca; los modelos Post, User, Ingreso, Visita y Like; y el frontend por stats.service.ts.
 */
import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Ingreso, IngresoDocument } from '../auth/schemas/ingreso.schema.js';
import { Like, LikeDocument } from '../posts/schemas/like.schema.js';
import { Post, PostDocument } from '../posts/schemas/post.schema.js';
import { User, UserDocument } from '../users/schemas/user.schema.js';
import { Visita, VisitaDocument } from '../users/schemas/visita.schema.js';
import { StatsQueryDto } from './dto/stats-query.dto.js';

@Injectable() // @Injectable registra el servicio
// Clase del servicio de estadísticas; inyectada en stats.controller.ts:26.
export class StatsService { // clase del servicio de estadísticas
  constructor( // constructor con modelos inyectados
    @InjectModel(Post.name) private readonly postModel: Model<PostDocument>, // modelo Post; extra?do de backend/src/posts/schemas/post.schema.ts:39, backend/src/posts/schemas/post.schema.ts:16
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>, // modelo User; extra?do de backend/src/users/schemas/user.schema.ts:33, backend/src/users/schemas/user.schema.ts:14
    @InjectModel(Ingreso.name) // @InjectModel del modelo Ingreso; extra?do de backend/src/auth/schemas/ingreso.schema.ts:18
    private readonly ingresoModel: Model<IngresoDocument>, // modelo Ingreso; extra?do de backend/src/auth/schemas/ingreso.schema.ts:14
    @InjectModel(Visita.name) // @InjectModel del modelo Visita; extra?do de backend/src/users/schemas/visita.schema.ts:18
    private readonly visitaModel: Model<VisitaDocument>, // modelo Visita; extra?do de backend/src/users/schemas/visita.schema.ts:14
    @InjectModel(Like.name) private readonly likeModel: Model<LikeDocument>, // modelo Like; extra?do de backend/src/posts/schemas/like.schema.ts:18, backend/src/posts/schemas/like.schema.ts:14
  ) {} // cierra el constructor

  // Método publicacionesPorUsuario; llamado desde stats.controller.ts:32.
  async publicacionesPorUsuario(query: StatsQueryDto) { // cuenta publicaciones por usuario en el rango; extra?do de backend/src/stats/dto/stats-query.dto.ts:12 (S4)
    const { desde, hasta } = this.rango(query); // obtiene el rango de fechas validado

    return this.postModel.aggregate([ // agrega sobre publicaciones
      { // etapa del pipeline
        $match: { // filtra por fecha de creación
          createdAt: { $gte: desde, $lte: hasta }, // entre desde y hasta
        }, // cierra el match
      }, // cierra la etapa
      { // etapa de agrupación
        $group: { // agrupa
          _id: '$autor', // por autor
          cantidad: { $sum: 1 }, // cuenta cantidad
        }, // cierra el grupo
      }, // cierra la etapa
      { // etapa de lookup
        $lookup: { // une con la colección users
          from: 'users', // colección de usuarios
          localField: '_id', // campo local
          foreignField: '_id', // campo externo
          as: 'usuario', // resultado en usuario
        }, // cierra el lookup
      }, // cierra la etapa
      { $unwind: { path: '$usuario', preserveNullAndEmptyArrays: true } }, // desanida el usuario
      { // etapa de proyección
        $project: { // proyecta
          _id: 0, // oculta _id
          usuarioId: '$_id', // devuelve el id del usuario
          nombreUsuario: { // nombre de usuario calculado
            $ifNull: ['$usuario.nombreUsuario', 'Usuario eliminado'], // usa el nombre o un texto por defecto
          }, // cierra nombreUsuario
          nombre: { // nombre completo calculado
            $trim: { // recorta espacios
              input: { // entrada del trim
                $concat: [ // concatena nombre y apellido
                  { $ifNull: ['$usuario.nombre', ''] }, // nombre o vacío
                  ' ', // espacio separador
                  { $ifNull: ['$usuario.apellido', ''] }, // apellido o vacío
                ], // cierra el concat
              }, // cierra el input
            }, // cierra el trim
          }, // cierra nombre
          cantidad: 1, // incluye cantidad
        }, // cierra el project
      }, // cierra la etapa
      { $sort: { cantidad: -1, nombreUsuario: 1 } }, // ordena por cantidad y nombre
    ]); // cierra el aggregate
  } // cierra el método

  // Método comentariosPorPeriodo; llamado desde stats.controller.ts:39.
  async comentariosPorPeriodo(query: StatsQueryDto) { // cuenta comentarios por día en el rango; extra?do de backend/src/stats/dto/stats-query.dto.ts:12 (S4)
    const { desde, hasta } = this.rango(query); // obtiene el rango validado

    return this.postModel.aggregate([ // agrega sobre publicaciones
      { $unwind: '$comentarios' }, // desanida comentarios
      { // etapa de match
        $match: { // filtra comentarios
          'comentarios.fecha': { $gte: desde, $lte: hasta }, // por fecha del comentario en el rango
        }, // cierra el match
      }, // cierra la etapa
      { // etapa de grupo
        $group: { // agrupa
          _id: { // por fecha formateada
            $dateToString: { format: '%Y-%m-%d', date: '$comentarios.fecha' }, // formato año-mes-día
          }, // cuenta cantidad
          cantidad: { $sum: 1 }, // cierra el grupo
        }, // cierra la etapa
      }, // etapa de proyección
      { // proyecta
        $project: { // oculta _id
          _id: 0, // fecha
          fecha: '$_id', // cantidad
          cantidad: 1, // cierra el project
        }, // cierra la etapa
      }, // ordena por fecha
      { $sort: { fecha: 1 } }, // cierra el aggregate
    ]); // cierra el método
  }

  // Método comentariosPorPublicacion; llamado desde stats.controller.ts:46.
  async comentariosPorPublicacion(query: StatsQueryDto) { // cuenta comentarios por publicación en el rango; extra?do de backend/src/stats/dto/stats-query.dto.ts:12 (S4)
    const { desde, hasta } = this.rango(query); // obtiene el rango validado

    return this.postModel.aggregate([ // agrega sobre publicaciones
      { $unwind: '$comentarios' }, // desanida comentarios
      { // etapa de match
        $match: { // filtra comentarios
          'comentarios.fecha': { $gte: desde, $lte: hasta }, // por fecha en el rango
        }, // cierra el match
      }, // cierra la etapa
      { // etapa de grupo
        $group: { // agrupa
          _id: '$_id', // por id de publicación
          titulo: { $first: '$titulo' }, // toma el título
          cantidad: { $sum: 1 }, // cuenta cantidad
        }, // cierra el grupo
      }, // cierra la etapa
      { // etapa de proyección
        $project: { // proyecta
          _id: 0, // oculta _id
          publicacionId: '$_id', // id de la publicación (S4)
          titulo: 1, // título
          cantidad: 1, // cantidad
        }, // cierra el project
      }, // cierra la etapa
      { $sort: { cantidad: -1, titulo: 1 } }, // ordena por cantidad y título
    ]); // cierra el aggregate
  } // cierra el método

  // Método ingresosPorUsuario; llamado desde stats.controller.ts:53.
  async ingresosPorUsuario(query: StatsQueryDto) { // cuenta ingresos por usuario en el rango; extra?do de backend/src/stats/dto/stats-query.dto.ts:12 (S5)
    const { desde, hasta } = this.rango(query); // obtiene el rango validado

    return this.ingresoModel.aggregate([ // agrega sobre ingresos
      { $match: { createdAt: { $gte: desde, $lte: hasta } } }, // filtra por fecha en el rango
      { $group: { _id: '$usuario', cantidad: { $sum: 1 } } }, // agrupa por usuario y cuenta
      { // etapa de lookup
        $lookup: { // une con users
          from: 'users', // colección de usuarios
          localField: '_id', // campo local
          foreignField: '_id', // campo externo
          as: 'usuario', // resultado en usuario
        }, // cierra el lookup
      }, // cierra la etapa
      { $unwind: { path: '$usuario', preserveNullAndEmptyArrays: true } }, // desanida el usuario
      { // etapa de proyección
        $project: { // proyecta
          _id: 0, // oculta _id
          usuarioId: '$_id', // id del usuario
          nombreUsuario: { // nombre de usuario calculado
            $ifNull: ['$usuario.nombreUsuario', 'Usuario eliminado'], // usa el nombre o un texto por defecto
          }, // cierra nombreUsuario
          nombre: { // nombre completo calculado
            $trim: { // recorta espacios
              input: { // entrada del trim
                $concat: [ // concatena nombre y apellido
                  { $ifNull: ['$usuario.nombre', ''] }, // nombre o vacío
                  ' ', // espacio separador
                  { $ifNull: ['$usuario.apellido', ''] }, // apellido o vacío
                ], // cierra el concat
              }, // cierra el input
            }, // cierra el trim
          }, // cierra nombre
          cantidad: 1, // incluye cantidad
        }, // cierra el project
      }, // cierra la etapa
      { $sort: { cantidad: -1, nombreUsuario: 1 } }, // ordena por cantidad y nombre
    ]); // cierra el aggregate
  } // cierra el método

  // Método visitasMiPerfil; llamado desde stats.controller.ts:62.
  async visitasMiPerfil(query: StatsQueryDto, userId: string) { // cuenta visitas al perfil del usuario por día; extra?do de backend/src/stats/dto/stats-query.dto.ts:12 (S5)
    const { desde, hasta } = this.rango(query); // obtiene el rango validado
    const id = new Types.ObjectId(userId); // convierte el id a ObjectId

    return this.visitaModel.aggregate([ // agrega sobre visitas
      { // etapa de match
        $match: { // visitas al usuario
          visitedUserId: id, // excluye autovisitas
          visitorId: { $ne: id }, // dentro del rango
          timestamp: { $gte: desde, $lte: hasta }, // cierra el match
        }, // cierra la etapa
      }, // etapa de grupo
      { // agrupa
        $group: { // por fecha formateada
          _id: { // formato año-mes-día
            $dateToString: { format: '%Y-%m-%d', date: '$timestamp' }, // cuenta cantidad
          }, // cierra el grupo
          cantidad: { $sum: 1 }, // cierra la etapa
        }, // proyecta
      }, // fecha
      { $project: { _id: 0, fecha: '$_id', cantidad: 1 } }, // cantidad
      { $sort: { fecha: 1 } }, // ordena por fecha
    ]); // cierra el aggregate
  } // cierra el método

  // Método meGustaPorDia; llamado desde stats.controller.ts:69.
  async meGustaPorDia(query: StatsQueryDto) { // cuenta me gusta por día en el rango; extra?do de backend/src/stats/dto/stats-query.dto.ts:12 (S5)
    const { desde, hasta } = this.rango(query); // obtiene el rango validado

    return this.likeModel.aggregate([ // agrega sobre likes
      { $match: { createdAt: { $gte: desde, $lte: hasta } } }, // filtra por fecha en el rango
      { // etapa de grupo
        $group: { // agrupa
          _id: { // por fecha formateada
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' }, // formato año-mes-día
          }, // cuenta cantidad
          cantidad: { $sum: 1 }, // cierra el grupo
        }, // cierra la etapa
      }, // proyecta
      { $project: { _id: 0, fecha: '$_id', cantidad: 1 } }, // fecha
      { $sort: { fecha: 1 } }, // cantidad
    ]); // ordena por fecha
  } // cierra el aggregate
 // cierra el método
  // Método privado rango; se usa en este archivo en stats.service.ts:54, stats.service.ts:89, stats.service.ts:119, stats.service.ts:149, stats.service.ts:190 y stats.service.ts:216. ((S4))
  private rango(query: StatsQueryDto): { desde: Date; hasta: Date } { // convierte y valida el rango de fechas; extra?do de backend/src/stats/dto/stats-query.dto.ts:12
    const desde = new Date(query.fechaInicio); // fecha de inicio como Date
    const hasta = new Date(query.fechaFin); // fecha de fin como Date

    if (Number.isNaN(desde.getTime()) || Number.isNaN(hasta.getTime())) { // si alguna fecha es inválida
      throw new BadRequestException('El rango de fechas no es válido'); // lanza error de rango inválido
    } // cierra el if

    if (desde > hasta) { // si el inicio es posterior al fin
      throw new BadRequestException('fechaInicio no puede ser mayor a fechaFin'); // lanza error de rango invertido
    } // cierra el if

    if (query.fechaInicio.length <= 10) { // si la fecha de inicio no trae hora
      desde.setUTCHours(0, 0, 0, 0); // la ajusta a las 00:00
    } // cierra el if
    if (query.fechaFin.length <= 10) { // si la fecha de fin no trae hora
      hasta.setUTCHours(23, 59, 59, 999); // la ajusta al final del día
    } // cierra el if

    return { desde, hasta }; // devuelve el rango
  } // cierra rango
} // cierra la clase
