import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { Movie } from '../movies/entities/movie.entity';
import { Review } from '../reviews/entities/review.entity';

export const databaseConfig: TypeOrmModuleOptions = {
  type: 'sqlite',
  database: process.env.DATABASE_PATH || './database.sqlite',
  entities: [Movie, Review],
  synchronize: true,
  logging: false,
};