/**
 * Archivo: stats/stats.controller.ts
 * Propósito: expone por HTTP las estadísticas de publicaciones, comentarios, ingresos, visitas y me gusta. (S4)
 * Miembros y comunicación:
 *  - publicacionesPorUsuario
 *  - comentariosPorPeriodo
 *  - comentariosPorPublicacion
 *  - ingresosPorUsuario
 *  - visitasMiPerfil
 *  - meGustaPorDia
 * Se comunica con: stats.service.ts, que contiene la lógica; los guards JwtAuthGuard y AdminGuard; y el frontend desde core/services/stats.service.ts.
 */
import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { GetUser } from '../auth/decorators/get-user.decorator.js';
import { AdminGuard } from '../auth/guards/admin.guard.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import type { AuthUser } from '../auth/interfaces/auth-user.interface.js';
import { StatsQueryDto } from './dto/stats-query.dto.js';
import { StatsService } from './stats.service.js';

// Controlador de estadísticas con ruta base estadisticas; protegido con JwtAuthGuard.
@Controller('estadisticas') // declara el controlador con prefijo estadisticas
@UseGuards(JwtAuthGuard) // aplica JwtAuthGuard a todas las rutas; extra?do de backend/src/auth/guards/jwt-auth.guard.ts:26
// Clase controlador; consumida por el frontend en stats.service.ts:31.
export class StatsController { // clase controlador de estadísticas
  constructor(private readonly statsService: StatsService) {} // inyecta StatsService; extra?do de backend/src/stats/stats.service.ts:26

  @Get('publicaciones-por-usuario') // define la ruta de publicaciones por usuario ((S4))
  @UseGuards(AdminGuard) // restringe a administradores; extra?do de backend/src/auth/guards/admin.guard.ts:20
  // Endpoint GET /estadisticas/publicaciones-por-usuario; lo llama el frontend en stats.service.ts:33.
  publicacionesPorUsuario(@Query() query: StatsQueryDto) { // manejador que recibe el rango; extra?do de backend/src/stats/dto/stats-query.dto.ts:12 (S4)
    return this.statsService.publicacionesPorUsuario(query); // delega en StatsService.publicacionesPorUsuario; extra?do de backend/src/stats/stats.service.ts:38
  } // cierra el método

  @Get('comentarios-por-periodo') // define la ruta de comentarios por período
  @UseGuards(AdminGuard) // restringe a administradores; extra?do de backend/src/auth/guards/admin.guard.ts:20
  // Endpoint GET /estadisticas/comentarios-por-periodo; lo llama el frontend en stats.service.ts:41.
  comentariosPorPeriodo(@Query() query: StatsQueryDto) { // manejador que recibe el rango; extra?do de backend/src/stats/dto/stats-query.dto.ts:12 (S4)
    return this.statsService.comentariosPorPeriodo(query); // delega en comentariosPorPeriodo; extra?do de backend/src/stats/stats.service.ts:88
  } // cierra el método

  @Get('comentarios-por-publicacion') // define la ruta de comentarios por publicación
  @UseGuards(AdminGuard) // restringe a administradores; extra?do de backend/src/auth/guards/admin.guard.ts:20
  // Endpoint GET /estadisticas/comentarios-por-publicacion; lo llama el frontend en stats.service.ts:48.
  comentariosPorPublicacion(@Query() query: StatsQueryDto) { // manejador que recibe el rango; extra?do de backend/src/stats/dto/stats-query.dto.ts:12 (S4)
    return this.statsService.comentariosPorPublicacion(query); // delega en comentariosPorPublicacion; extra?do de backend/src/stats/stats.service.ts:118
  } // cierra el método

  @Get('ingresos-por-usuario') // define la ruta de ingresos por usuario
  @UseGuards(AdminGuard) // restringe a administradores; extra?do de backend/src/auth/guards/admin.guard.ts:20
  // Endpoint GET /estadisticas/ingresos-por-usuario; lo llama el frontend en stats.service.ts:55.
  ingresosPorUsuario(@Query() query: StatsQueryDto) { // manejador que recibe el rango; extra?do de backend/src/stats/dto/stats-query.dto.ts:12 (S5)
    return this.statsService.ingresosPorUsuario(query); // delega en ingresosPorUsuario; extra?do de backend/src/stats/stats.service.ts:148
  } // cierra el método

  @Get('visitas-a-mi-perfil') // define la ruta de visitas a mi perfil
  // Endpoint GET /estadisticas/visitas-a-mi-perfil; lo llama el frontend en stats.service.ts:62. (S5)
  visitasMiPerfil( // manejador de visitas propias
    @Query() query: StatsQueryDto, // rango de fechas; extra?do de backend/src/stats/dto/stats-query.dto.ts:12
    @GetUser() user: AuthUser, // usuario autenticado; extra?do de backend/src/auth/decorators/get-user.decorator.ts:12, backend/src/auth/interfaces/auth-user.interface.ts:9
  ) { // cierra la firma
    return this.statsService.visitasMiPerfil(query, user.userId); // delega en visitasMiPerfil con el id del usuario; extra?do de backend/src/stats/stats.service.ts:189
  } // cierra el método

  @Get('me-gusta-por-dia') // define la ruta de me gusta por día ((S4))
  @UseGuards(AdminGuard) // restringe a administradores; extra?do de backend/src/auth/guards/admin.guard.ts:20
  // Endpoint GET /estadisticas/me-gusta-por-dia; lo llama el frontend en stats.service.ts:69.
  meGustaPorDia(@Query() query: StatsQueryDto) { // manejador que recibe el rango; extra?do de backend/src/stats/dto/stats-query.dto.ts:12 (S5)
    return this.statsService.meGustaPorDia(query); // delega en meGustaPorDia; extra?do de backend/src/stats/stats.service.ts:215
  } // cierra el método
} // cierra la clase
