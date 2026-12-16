/**
 * Archivo: common/multer.config.ts
 * Propósito: centraliza la configuración de subida de archivos con multer: carpeta destino, nombre único y filtro de imágenes.
 * Miembros y comunicación:
 *  - UPLOAD_DIR
 *  - multerOptions
 * Se comunica con: auth.controller.ts, users.controller.ts y posts.controller.ts, que importan multerOptions para FileInterceptor.
 */
import { BadRequestException } from '@nestjs/common';
import { randomBytes } from 'node:crypto';
import { existsSync, mkdirSync } from 'node:fs';
import { extname, join } from 'node:path';
import { diskStorage } from 'multer';
import type { MulterOptions } from '@nestjs/platform-express/multer/interfaces/multer-options.interface.js';

// Ruta de la carpeta de subidas; se usa en multer.config.ts:19, multer.config.ts:20 y multer.config.ts:26. ((S1))
export const UPLOAD_DIR = join(process.cwd(), 'uploads'); // construye la ruta absoluta uploads dentro del directorio de trabajo

if (!existsSync(UPLOAD_DIR)) { // si la carpeta uploads no existe todavía
  mkdirSync(UPLOAD_DIR, { recursive: true }); // la crea de forma recursiva
} // cierra el bloque condicional

// Opciones de multer exportadas; importadas en auth.controller.ts:23, users.controller.ts:33 y posts.controller.ts:38. ((S1))
export const multerOptions: MulterOptions = { // objeto con la configuración que consume FileInterceptor
  storage: diskStorage({ // define el almacenamiento en disco (S1)
    destination: UPLOAD_DIR, // carpeta destino donde se guardan los archivos
    filename: (_req, file, callback) => { // función que decide el nombre final del archivo
      const ext = extname(file.originalname).toLowerCase(); // extrae y normaliza en minúsculas la extensión original
      const nombre = `${Date.now()}-${randomBytes(6).toString('hex')}${ext}`; // arma un nombre único con timestamp, 6 bytes aleatorios y extensión
      callback(null, nombre); // entrega el nombre generado a multer
    }, // cierra la función filename
  }), // cierra diskStorage
  fileFilter: (_req, file, callback) => { // filtro que valida el tipo de archivo (S1)
    if (!file.mimetype.match(/\/(jpg|jpeg|png|gif|webp)$/)) { // si el mime no es una imagen permitida
      callback(new BadRequestException('Solo se permiten imágenes (jpg, jpeg, png, gif, webp)'), false); // rechaza la subida lanzando BadRequestException
      return; // corta la ejecución del filtro
    } // cierra el if del filtro
    callback(null, true); // acepta el archivo
  }, // cierra fileFilter
  limits: { fileSize: 5 * 1024 * 1024 }, // establece el límite máximo de 5 MB por archivo (S1)
}; // cierra el objeto de configuración exportado
