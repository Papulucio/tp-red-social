import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { Types } from 'mongoose';
import { vi } from 'vitest';
import { Ingreso } from '../auth/schemas/ingreso.schema.js';
import { Like } from '../posts/schemas/like.schema.js';
import { Post } from '../posts/schemas/post.schema.js';
import { User } from '../users/schemas/user.schema.js';
import { Visita } from '../users/schemas/visita.schema.js';
import { StatsService } from './stats.service.js';

describe('StatsService - nuevas métricas', () => {
  const query = { fechaInicio: '2024-01-01', fechaFin: '2024-01-31' };
  const userId = new Types.ObjectId();

  let service: StatsService;
  let ingresos: { aggregate: ReturnType<typeof vi.fn> };
  let visitas: { aggregate: ReturnType<typeof vi.fn> };
  let likes: { aggregate: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    ingresos = { aggregate: vi.fn().mockResolvedValue([]) };
    visitas = { aggregate: vi.fn().mockResolvedValue([]) };
    likes = { aggregate: vi.fn().mockResolvedValue([]) };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        StatsService,
        { provide: getModelToken(Post.name), useValue: { aggregate: vi.fn() } },
        { provide: getModelToken(User.name), useValue: {} },
        { provide: getModelToken(Ingreso.name), useValue: ingresos },
        { provide: getModelToken(Visita.name), useValue: visitas },
        { provide: getModelToken(Like.name), useValue: likes },
      ],
    }).compile();

    service = module.get<StatsService>(StatsService);
  });

  it('agrupa los ingresos por usuario', async () => {
    await service.ingresosPorUsuario(query);

    expect(ingresos.aggregate).toHaveBeenCalledWith(
      expect.arrayContaining([
        expect.objectContaining({ $group: { _id: '$usuario', cantidad: { $sum: 1 } } }),
      ]),
    );
  });

  it('cuenta las visitas del usuario autenticado excluyendo autovisitas', async () => {
    await service.visitasMiPerfil(query, userId.toString());

    expect(visitas.aggregate).toHaveBeenCalledWith(
      expect.arrayContaining([
        expect.objectContaining({
          $match: expect.objectContaining({
            visitedUserId: userId,
            visitorId: { $ne: userId },
          }),
        }),
      ]),
    );
  });

  it('agrupa los likes otorgados por día', async () => {
    await service.meGustaPorDia(query);

    expect(likes.aggregate).toHaveBeenCalledWith(
      expect.arrayContaining([
        expect.objectContaining({
          $group: expect.objectContaining({
            _id: {
              $dateToString: { format: '%Y-%m-%d', date: '$createdAt' },
            },
          }),
        }),
      ]),
    );
  });
});
