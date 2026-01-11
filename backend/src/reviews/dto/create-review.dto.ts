import { IsString, IsNumber, Min, Max } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateReviewDto {
  @ApiProperty({ example: 1 })
  @IsNumber()
  movieId: number;

  @ApiProperty({ example: 'John Doe' })
  @IsString()
  reviewerName: string;

  @ApiProperty({ example: 5, minimum: 1, maximum: 5 })
  @IsNumber()
  @Min(1)
  @Max(5)
  rating: number;

  @ApiProperty({ example: 'Amazing movie! Highly recommended.' })
  @IsString()
  comment: string;
}