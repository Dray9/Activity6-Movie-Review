import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Review } from './entities/review.entity';
import { Movie } from '../movies/entities/movie.entity';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';

@Injectable()
export class ReviewsService {
  constructor(
    @InjectRepository(Review)
    private reviewsRepository: Repository<Review>,
    @InjectRepository(Movie)
    private moviesRepository: Repository<Movie>,
  ) {}

  async getAverageRating(movieId: number) {
    const { avg } = await this.reviewsRepository
      .createQueryBuilder('review')
      .select('AVG(review.rating)', 'avg')
      .where('review.movieId = :movieId', { movieId })
      .getRawOne();
    return { movieId, averageRating: avg ? parseFloat(avg).toFixed(2) : null };
  }

  async create(createReviewDto: CreateReviewDto) {
    const movie = await this.moviesRepository.findOne({
      where: { id: createReviewDto.movieId },
    });

    if (!movie) {
      throw new NotFoundException('Movie not found');
    }

    const review = this.reviewsRepository.create(createReviewDto);
    return this.reviewsRepository.save(review);
  }

  async findAll() {
    return this.reviewsRepository.find({
      relations: ['movie'],
      order: { createdAt: 'DESC' },
    });
  }

  async findByMovie(movieId: number) {
    return this.reviewsRepository.find({
      where: { movieId },
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: number) {
    const review = await this.reviewsRepository.findOne({
      where: { id },
      relations: ['movie'],
    });

    if (!review) {
      throw new NotFoundException(`Review with ID ${id} not found`);
    }

    return review;
  }

  async update(id: number, updateReviewDto: UpdateReviewDto) {
    const review = await this.findOne(id);
    Object.assign(review, updateReviewDto);
    return this.reviewsRepository.save(review);
  }

  async remove(id: number) {
    const review = await this.findOne(id);
    await this.reviewsRepository.remove(review);
    return { message: 'Review deleted successfully' };
  }
}