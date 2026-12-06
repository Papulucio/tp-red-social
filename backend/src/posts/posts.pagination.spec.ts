import { type Model } from 'mongoose';
import { vi } from 'vitest';
import type { PostDocument } from './schemas/post.schema.js';
import { PostsService } from './posts.service.js';
import { UsersService } from '../users/users.service.js';

describe('PostsService - paginación', () => {
  let consulta: {
    sort: ReturnType<typeof vi.fn>;
    skip: ReturnType<typeof vi.fn>;
    limit: ReturnType<typeof vi.fn>;
    populate: ReturnType<typeof vi.fn>;
    exec: ReturnType<typeof vi.fn>;
  };
  let model: {
    countDocuments: ReturnType<typeof vi.fn>;
    find: ReturnType<typeof vi.fn>;
    aggregate: ReturnType<typeof vi.fn>;
  };
  let service: PostsService;

  beforeEach(() => {
    consulta = {
      sort: vi.fn().mockReturnThis(),
      skip: vi.fn().mockReturnThis(),
      limit: vi.fn().mockReturnThis(),
      populate: vi.fn().mockReturnThis(),
      exec: vi.fn().mockResolvedValue([{ _id: 'post-1' }]),
    };
    model = {
      countDocuments: vi.fn().mockReturnValue({
        exec: vi.fn().mockResolvedValue(25),
      }),
      find: vi.fn().mockReturnValue(consulta),
      aggregate: vi.fn().mockResolvedValue([]),
    };
    service = new PostsService(
      model as unknown as Model<PostDocument>,
      {} as any,
      {} as any,
      {} as unknown as UsersService,
    );
  });

  it('devuelve hasMore y totalPages usando paginación en base de datos', async () => {
    const resultado = await service.findAll({ page: 2, limit: 10 });

    expect(resultado).toMatchObject({
      total: 25,
      offset: 10,
      limit: 10,
      page: 2,
      hasMore: true,
      totalPages: 3,
    });
    expect(consulta.skip).toHaveBeenCalledWith(10);
    expect(consulta.limit).toHaveBeenCalledWith(10);
  });

  it('ordena por likes con una agregación paginada', async () => {
    model.aggregate.mockResolvedValue([{ _id: 'post-1' }]);
    consulta.exec.mockResolvedValue([{ _id: { toString: () => 'post-1' } }]);

    const resultado = await service.findAll({ sort: 'likes', page: 1, limit: 5 });

    expect(model.aggregate).toHaveBeenCalledWith(
      expect.arrayContaining([
        expect.objectContaining({
          $addFields: { cantidadLikes: { $size: '$meGusta' } },
        }),
      ]),
    );
    expect(resultado.publicaciones).toHaveLength(1);
  });

  it('ordena por guardados con una agregación paginada', async () => {
    model.aggregate.mockResolvedValue([{ _id: 'post-1' }]);
    consulta.exec.mockResolvedValue([{ _id: { toString: () => 'post-1' }, guardados: [] }]);

    await service.findAll({ sort: 'guardados', page: 1, limit: 5 });

    expect(model.aggregate).toHaveBeenCalledWith(
      expect.arrayContaining([
        expect.objectContaining({
          $addFields: { cantidadGuardados: { $size: '$guardados' } },
        }),
      ]),
    );
  });

  it('ordena por compartidos con una agregación paginada', async () => {
    model.aggregate.mockResolvedValue([{ _id: 'post-1' }]);
    consulta.exec.mockResolvedValue([{ _id: { toString: () => 'post-1' }, guardados: [] }]);

    await service.findAll({ sort: 'compartidos', page: 1, limit: 5 });

    expect(model.aggregate).toHaveBeenCalledWith(
      expect.arrayContaining([
        expect.objectContaining({
          $addFields: { cantidadCompartidos: { $ifNull: ['$cantidadCompartidos', 0] } },
        }),
      ]),
    );
  });
});
