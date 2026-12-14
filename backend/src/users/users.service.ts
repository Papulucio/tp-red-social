/**
 * Archivo: users/users.service.ts
 * Propósito: acceso a datos y lógica de usuarios: crear, buscar, listar, actualizar, habilitar y armar perfiles.
 * Miembros y comunicación:
 *  - CreateUserData
 *  - UpdateUserData
 *  - create
 *  - findByCorreo
 *  - findByNombreUsuario
 *  - findByIdentifier
 *  - findById
 *  - obtenerPerfil
 *  - findAll
 *  - listarParaCompartir
 *  - setActivo
 *  - update
 * Se comunica con: users.controller.ts, auth.service.ts y posts.service.ts, que lo inyectan; y con los schemas User, Post y Visita.
 */
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId, Model, Types } from 'mongoose';
import { Post, PostDocument } from '../posts/schemas/post.schema.js';
import { Visita, VisitaDocument } from './schemas/visita.schema.js';
import { Perfil, User, UserDocument } from './schemas/user.schema.js';

const AUTOR_SELECT = 'nombre apellido nombreUsuario imagenPerfil'; // constante con los campos de autor a mostrar en los populate

// Interfaz de datos para crear usuario; usada en users.service.ts:61.
export interface CreateUserData { // interfaz de datos para crear usuario
  nombre: string; // nombre
  apellido: string; // apellido
  correo: string; // correo
  nombreUsuario: string; // nombre de usuario
  password: string; // contraseña hasheada
  fechaNacimiento: Date; // fecha de nacimiento
  descripcion?: string; // descripción opcional
  imagenPerfil?: string; // imagen de perfil opcional
  perfil?: Perfil; // perfil opcional
  activo?: boolean; // estado activo opcional
} // cierra la interfaz

// Interfaz de datos para actualizar usuario; usada en users.service.ts:161.
export interface UpdateUserData { // interfaz de datos para actualizar usuario
  nombre?: string; // nombre opcional
  apellido?: string; // apellido opcional
  descripcion?: string; // descripción opcional
  fechaNacimiento?: Date; // fecha de nacimiento opcional
  imagenPerfil?: string; // imagen de perfil opcional
} // cierra la interfaz

@Injectable() // @Injectable registra el servicio
// Clase del servicio de usuarios; usada en users.controller.ts:47, auth.service.ts:37 y posts.service.ts:71.
export class UsersService { // clase del servicio de usuarios
  constructor( // constructor con modelos inyectados
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>, // modelo Mongoose de User
    @InjectModel(Post.name) private readonly postModel: Model<PostDocument>, // modelo Mongoose de Post
    @InjectModel(Visita.name) private readonly visitaModel: Model<VisitaDocument>, // modelo Mongoose de Visita
  ) {} // cierra el constructor

  // Método create; llamado en users.controller.ts:90 y auth.service.ts:57.
  async create(data: CreateUserData): Promise<UserDocument> { // crea un usuario en la base
    const user = new this.userModel(data); // instancia un documento nuevo
    return user.save(); // lo guarda y lo devuelve
  } // cierra create

  // Método findByCorreo; llamado en users.controller.ts:81 y auth.service.ts:47.
  findByCorreo(correo: string): Promise<UserDocument | null> { // busca un usuario por correo
    return this.userModel.findOne({ correo: correo.toLowerCase() }).exec(); // consulta por correo normalizado
  } // cierra findByCorreo

  // Método findByNombreUsuario; llamado en users.controller.ts:85 y auth.service.ts:51.
  findByNombreUsuario(nombreUsuario: string): Promise<UserDocument | null> { // busca un usuario por nombre de usuario
    return this.userModel.findOne({ nombreUsuario }).exec(); // consulta por nombreUsuario
  } // cierra findByNombreUsuario

  // Método findByIdentifier; llamado en auth.service.ts:76.
  findByIdentifier(identifier: string): Promise<UserDocument | null> { // busca por correo o nombre de usuario
    return this.userModel // inicia la consulta
      .findOne({ // condición OR
        $or: [ // array de condiciones
          { correo: identifier.toLowerCase() }, // correo normalizado
          { nombreUsuario: identifier }, // nombre de usuario tal cual
        ], // cierra el array
      }) // cierra el filtro
      .exec(); // ejecuta la consulta
  } // cierra findByIdentifier

  // Método findById; llamado en users.service.ts:102, :125 y :131 y en posts.service.ts:295.
  async findById(id: string): Promise<UserDocument> { // busca por id validando el formato
    if (!isValidObjectId(id)) { // si el id no es válido
      throw new NotFoundException('Usuario no encontrado'); // lanza 404
    } // cierra el if
    const user = await this.userModel.findById(id).exec(); // consulta el usuario por id
    if (!user) { // si no existe
      throw new NotFoundException('Usuario no encontrado'); // lanza 404
    } // cierra el if
    return user; // devuelve el usuario
  } // cierra findById

  // Método obtenerPerfil; llamado en users.controller.ts:130.
  async obtenerPerfil(id: string, currentUserId: string) { // arma el perfil público y registra la visita
    const user = await this.findById(id); // busca al usuario

    if (currentUserId !== id) { // si el que mira no es el dueño del perfil
      await this.visitaModel.create({ // registra una visita
        visitorId: new Types.ObjectId(currentUserId), // id del visitante
        visitedUserId: user._id, // id del visitado
        timestamp: new Date(), // fecha actual
      }); // cierra la visita
    } // cierra el if

    const publicaciones = await this.postModel // busca las últimas publicaciones del usuario
      .find({ activo: true, autor: user._id }) // solo activas y del autor
      .sort({ createdAt: -1 }) // ordena de más nuevas a más viejas
      .limit(3) // limita a 3
      .populate({ path: 'autor', select: AUTOR_SELECT }) // trae datos del autor
      .populate({ path: 'comentarios.autor', select: AUTOR_SELECT }) // trae datos de los autores de comentarios
      .exec(); // ejecuta la consulta

    return { usuario: user.toJSON(), publicaciones }; // devuelve usuario serializado y publicaciones
  } // cierra obtenerPerfil

  // Método findAll; llamado en users.controller.ts:53.
  async findAll(): Promise<UserDocument[]> { // lista todos los usuarios
    return this.userModel.find().sort({ createdAt: -1 }).exec(); // consulta ordenada por fecha de creación
  } // cierra findAll

  // Método listarParaCompartir; llamado en users.controller.ts:63.
  async listarParaCompartir(currentUserId: string, texto = ''): Promise<UserDocument[]> { // lista usuarios para elegir destinatario al compartir
    const filtro: Record<string, unknown> = { // arma el filtro base
      activo: true, // solo usuarios activos
      _id: { $ne: new Types.ObjectId(currentUserId) }, // excluye al usuario actual
    }; // cierra el filtro

    const termino = texto.trim(); // normaliza el término de búsqueda
    if (termino) { // si hay término
      const regex = new RegExp(termino.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'); // arma una regex escapando caracteres especiales
      filtro.$or = [ // agrega condiciones OR
        { nombre: regex }, // busca por nombre
        { apellido: regex }, // busca por apellido
        { nombreUsuario: regex }, // busca por nombre de usuario
      ]; // cierra el array
    } // cierra el if

    return this.userModel // inicia la consulta
      .find(filtro) // aplica el filtro
      .select('nombre apellido nombreUsuario imagenPerfil') // selecciona solo campos públicos
      .sort({ nombreUsuario: 1 }) // ordena por nombre de usuario
      .limit(30) // limita a 30 resultados
      .exec(); // ejecuta la consulta
  } // cierra listarParaCompartir

  // Método setActivo; llamado en users.controller.ts:111 y :100.
  async setActivo(id: string, activo: boolean): Promise<UserDocument> { // activa o desactiva una cuenta
    const user = await this.findById(id); // busca al usuario
    user.activo = activo; // asigna el nuevo estado
    return user.save(); // guarda y devuelve
  } // cierra setActivo

  // Método update; llamado en users.controller.ts:148.
  async update(id: string, data: UpdateUserData): Promise<UserDocument> { // actualiza los campos enviados
    const user = await this.findById(id); // busca al usuario
    if (data.nombre !== undefined) user.nombre = data.nombre; // actualiza nombre si vino
    if (data.apellido !== undefined) user.apellido = data.apellido; // actualiza apellido si vino
    if (data.descripcion !== undefined) user.descripcion = data.descripcion; // actualiza descripción si vino
    if (data.fechaNacimiento !== undefined) user.fechaNacimiento = data.fechaNacimiento; // actualiza fecha de nacimiento si vino
    if (data.imagenPerfil !== undefined) user.imagenPerfil = data.imagenPerfil; // actualiza imagen de perfil si vino
    return user.save(); // guarda y devuelve
  } // cierra update
} // cierra la clase
