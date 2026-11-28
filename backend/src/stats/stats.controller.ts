import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { GetUser } from '../auth/decorators/get-user.decorator.js';
import { AdminGuard } from '../auth/guards/admin.guard.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import type { AuthUser } from '../auth/interfaces/auth-user.interface.js';
import { StatsQueryDto } from './dto/stats-query.dto.js';
import { StatsService } from './stats.service.js';

@Controller('estadisticas')
@UseGuards(JwtAuthGuard)
export class StatsController {
  constructor(private readonly statsService: StatsService) {}

  @Get('publicaciones-por-usuario')
  @UseGuards(AdminGuard)
  publicacionesPorUsuario(@Query() query: StatsQueryDto) {
    return this.statsService.publicacionesPorUsuario(query);
  }

  @Get('comentarios-por-periodo')
  @UseGuards(AdminGuard)
  comentariosPorPeriodo(@Query() query: StatsQueryDto) {
    return this.statsService.comentariosPorPeriodo(query);
  }

  @Get('comentarios-por-publicacion')
  @UseGuards(AdminGuard)
  comentariosPorPublicacion(@Query() query: StatsQueryDto) {
    return this.statsService.comentariosPorPublicacion(query);
  }

  @Get('ingresos-por-usuario')
  @UseGuards(AdminGuard)
  ingresosPorUsuario(@Query() query: StatsQueryDto) {
    return this.statsService.ingresosPorUsuario(query);
  }

  @Get('visitas-a-mi-perfil')
  visitasMiPerfil(
    @Query() query: StatsQueryDto,
    @GetUser() user: AuthUser,
  ) {
    return this.statsService.visitasMiPerfil(query, user.userId);
  }

  @Get('me-gusta-por-dia')
  @UseGuards(AdminGuard)
  meGustaPorDia(@Query() query: StatsQueryDto) {
    return this.statsService.meGustaPorDia(query);
  }
}
