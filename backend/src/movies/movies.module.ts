import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MoviesController } from './movies.controller';
import { MoviesService } from './movies.service';
import { Movie } from './entities/movie.entity';
import { AuthModule } from '../auth.module';
import { AdminGuard } from '../admin.guard';

@Module({
  imports: [TypeOrmModule.forFeature([Movie]), forwardRef(() => AuthModule)],
  controllers: [MoviesController],
  providers: [MoviesService, AdminGuard],
  exports: [MoviesService],
})
export class MoviesModule {}