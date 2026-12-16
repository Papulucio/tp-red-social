/**
 * Archivo: scripts/seed-admin.ts
 * Propósito: script de consola que crea un administrador o promueve a uno existente usando variables de entorno. (S4)
 * Miembros y comunicación:
 *  - seedAdmin
 * Se comunica con: app.module.ts para levantar el contexto, y con user.schema.ts para obtener el modelo User.
 */
import { NestFactory } from '@nestjs/core';
import { getModelToken } from '@nestjs/mongoose';
import * as bcrypt from 'bcrypt';
import { Model } from 'mongoose';
import { AppModule } from '../app.module.js';
import { Perfil, User, UserDocument } from '../users/schemas/user.schema.js';

// Función que crea o promueve al administrador; se ejecuta al correr el script.
async function seedAdmin(): Promise<void> { // define la función de seed (S4)
  const app = await NestFactory.createApplicationContext(AppModule, { // crea un contexto de aplicación Nest; extra?do de backend/src/app.module.ts:43
    logger: false, // desactiva los logs de Nest
  }); // cierra las opciones del contexto

  try { // inicia el bloque try
    const userModel = app.get<Model<UserDocument>>(getModelToken(User.name)); // obtiene el modelo User del contenedor; extra?do de backend/src/users/schemas/user.schema.ts:33, backend/src/users/schemas/user.schema.ts:14

    const nombre = process.env.ADMIN_NOMBRE ?? 'Administrador'; // nombre desde entorno o por defecto
    const apellido = process.env.ADMIN_APELLIDO ?? 'Red Social'; // apellido desde entorno o por defecto
    const correo = ( // inicia el correo
      process.env.ADMIN_EMAIL ?? 'admin@redsocial.com' // correo desde entorno o por defecto
    ).toLowerCase(); // lo normaliza a minúsculas
    const nombreUsuario = process.env.ADMIN_USERNAME ?? 'admin'; // nombre de usuario desde entorno o por defecto
    const password = process.env.ADMIN_PASSWORD ?? 'Admin1234'; // contraseña desde entorno o por defecto

    const existente = await userModel.findOne({ // busca si ya existe por correo o usuario
      $or: [{ correo }, { nombreUsuario }], // condición OR
    }); // cierra el filtro

    if (existente) { // si ya existe
      existente.perfil = Perfil.ADMINISTRADOR; // lo promueve a administrador; extra?do de backend/src/users/schemas/user.schema.ts:17
      await existente.save(); // guarda el cambio
      console.log( // imprime el resultado
        `Usuario promovido a administrador: ${existente.correo} (usuario: ${existente.nombreUsuario})`, // mensaje con correo y usuario
      ); // cierra el log
    } else { // si no existe
      const hash = await bcrypt.hash(password, 10); // hashea la contraseña
      await userModel.create({ // crea el usuario administrador
        nombre, // nombre
        apellido, // apellido
        correo, // correo
        nombreUsuario, // nombre de usuario
        password: hash, // contraseña hasheada
        fechaNacimiento: new Date('1990-01-01'), // fecha de nacimiento fija
        descripcion: 'Cuenta de administrador', // descripción de la cuenta
        imagenPerfil: '', // sin imagen de perfil
        perfil: Perfil.ADMINISTRADOR, // perfil administrador; extra?do de backend/src/users/schemas/user.schema.ts:17
      }); // cierra el objeto de creación
      console.log( // imprime el resultado
        `Administrador creado -> correo: ${correo} | usuario: ${nombreUsuario} | contraseña: ${password}`, // mensaje con credenciales
      ); // cierra el log
    } // cierra el if else
  } finally { // bloque finally
    await app.close(); // cierra el contexto de Nest
  } // cierra el finally
} // cierra la función

seedAdmin() // ejecuta el seed
  .then(() => process.exit(0)) // si termina bien, sale con código 0
  .catch((error: unknown) => { // si falla
    console.error('Error al crear el administrador:', error); // muestra el error
    process.exit(1); // sale con código 1
  }); // cierra el catch
