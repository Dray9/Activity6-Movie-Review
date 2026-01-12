import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Movie } from './entities/movie.entity';
import { CreateMovieDto } from './dto/create-movie.dto';
import { UpdateMovieDto } from './dto/update-movie.dto';

@Injectable()
export class MoviesService {
  constructor(
    @InjectRepository(Movie)
    private moviesRepository: Repository<Movie>,
  ) {}

  async create(createMovieDto: CreateMovieDto) {
    const movie = this.moviesRepository.create(createMovieDto);
    const newMovie = await this.moviesRepository.save(movie);
    console.log('Movie added:', newMovie);
    return newMovie;
  }

  async findAll() {
    const movies = await this.moviesRepository.find({
      relations: ['reviews'],
    });

    return movies.map(movie => ({
      ...movie,
      averageRating: this.calculateAverageRating(movie.reviews),
      reviewCount: movie.reviews.length,
    }));
  }

  async findOne(id: number) {
    const movie = await this.moviesRepository.findOne({
      where: { id },
      relations: ['reviews'],
    });

    if (!movie) {
      throw new NotFoundException(`Movie with ID ${id} not found`);
    }

    return {
      ...movie,
      averageRating: this.calculateAverageRating(movie.reviews),
      reviewCount: movie.reviews.length,
    };
  }

  async update(id: number, updateMovieDto: UpdateMovieDto) {
    const movie = await this.findOne(id);
    Object.assign(movie, updateMovieDto);
    return this.moviesRepository.save(movie);
  }

  async remove(id: number) {
    const movie = await this.findOne(id);
    await this.moviesRepository.remove(movie);
    return { message: 'Movie deleted successfully' };
  }

  private calculateAverageRating(reviews: any[]): number {
    if (!reviews || reviews.length === 0) {
      return 0;
    }
    const sum = reviews.reduce((acc, review) => acc + review.rating, 0);
    return Math.round((sum / reviews.length) * 10) / 10;
  }
}