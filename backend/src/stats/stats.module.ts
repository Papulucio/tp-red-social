import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Ingreso, IngresoSchema } from '../auth/schemas/ingreso.schema.js';
import { Like, LikeSchema } from '../posts/schemas/like.schema.js';
import { Post, PostSchema } from '../posts/schemas/post.schema.js';
import { User, UserSchema } from '../users/schemas/user.schema.js';
import { Visita, VisitaSchema } from '../users/schemas/visita.schema.js';
import { StatsController } from './stats.controller.js';
import { StatsService } from './stats.service.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Post.name, schema: PostSchema },
      { name: User.name, schema: UserSchema },
      { name: Ingreso.name, schema: IngresoSchema },
      { name: Visita.name, schema: VisitaSchema },
      { name: Like.name, schema: LikeSchema },
    ]),
  ],
  controllers: [StatsController],
  providers: [StatsService],
})
export class StatsModule {}
