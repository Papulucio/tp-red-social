import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { Types } from 'mongoose';
import { vi } from 'vitest';
import { Post } from '../posts/schemas/post.schema.js';
import { User } from './schemas/user.schema.js';
import { Visita } from './schemas/visita.schema.js';
import { UsersService } from './users.service.js';

describe('UsersService - perfil público', () => {
  const targetId = new Types.ObjectId();
  const visitorId = new Types.ObjectId();

  let service: UsersService;
  let visitas: { create: ReturnType<typeof vi.fn> };
  let posts: { find: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    const user = {
      _id: targetId,
      toJSON: () => ({ _id: targetId.toString(), nombre: 'Ana' }),
    };
    const usuarios = {
      findById: vi.fn().mockReturnValue({
        exec: vi.fn().mockResolvedValue(user),
      }),
    };
    posts = {
      find: vi.fn().mockReturnValue({
        sort: vi.fn().mockReturnThis(),
        limit: vi.fn().mockReturnThis(),
        populate: vi.fn().mockReturnThis(),
        exec: vi.fn().mockResolvedValue([{ _id: new Types.ObjectId() }]),
      }),
    };
    visitas = { create: vi.fn() };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: getModelToken(User.name), useValue: usuarios },
        { provide: getModelToken(Post.name), useValue: posts },
        { provide: getModelToken(Visita.name), useValue: visitas },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  it('registra la visita ajena y devuelve las últimas publicaciones', async () => {
    const resultado = await service.obtenerPerfil(
      targetId.toString(),
      visitorId.toString(),
    );

    expect(visitas.create).toHaveBeenCalledWith(
      expect.objectContaining({ visitorId, visitedUserId: targetId }),
    );
    expect(posts.find).toHaveBeenCalledWith({
      activo: true,
      autor: targetId,
    });
    expect(resultado.usuario).toMatchObject({ nombre: 'Ana' });
    expect(resultado.publicaciones).toHaveLength(1);
  });

  it('no registra la visita cuando el usuario ve su propio perfil', async () => {
    await service.obtenerPerfil(targetId.toString(), targetId.toString());

    expect(visitas.create).not.toHaveBeenCalled();
  });
});
