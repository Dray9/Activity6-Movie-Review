import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  HttpCode,
} from '@nestjs/common';
import { ReviewsService } from './reviews.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

@ApiTags('Reviews')
@Controller('reviews')
export class ReviewsController {
  constructor(private reviewsService: ReviewsService) {}

  @Get('movie/:movieId/average-rating')
  @ApiOperation({ summary: 'Get average rating for a movie' })
  async getAverageRating(@Param('movieId') movieId: string) {
    return this.reviewsService.getAverageRating(parseInt(movieId));
  }

  @Post()
  @HttpCode(201)
  @ApiOperation({ summary: 'Create a new review' })
  @ApiResponse({ status: 201, description: 'Review created successfully' })
  async create(@Body() createReviewDto: CreateReviewDto) {
    return this.reviewsService.create(createReviewDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all reviews' })
  async findAll() {
    return this.reviewsService.findAll();
  }

  @Get('movie/:movieId')
  @ApiOperation({ summary: 'Get all reviews for a specific movie' })
  async findByMovie(@Param('movieId') movieId: string) {
    return this.reviewsService.findByMovie(parseInt(movieId));
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a specific review' })
  async findOne(@Param('id') id: string) {
    return this.reviewsService.findOne(parseInt(id));
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a review' })
  async update(
    @Param('id') id: string,
    @Body() updateReviewDto: UpdateReviewDto,
  ) {
    return this.reviewsService.update(parseInt(id), updateReviewDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a review' })
  async remove(@Param('id') id: string) {
    return this.reviewsService.remove(parseInt(id));
  }
}