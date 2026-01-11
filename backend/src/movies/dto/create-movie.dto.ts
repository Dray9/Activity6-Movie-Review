import { IsString, IsNumber, IsOptional, Min, Max } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateMovieDto {
  @ApiProperty({ example: 'The Shawshank Redemption' })
  @IsString()
  title: string;

  @ApiProperty({ example: 'Two imprisoned men bond over a number of years...' })
  @IsString()
  description: string;

  @ApiProperty({ example: 1994 })
  @IsNumber()
  @Min(1888)
  @Max(2100)
  year: number;

  @ApiProperty({ example: 'https://example.com/poster.jpg', required: false })
  @IsOptional()
  @IsString()
  poster?: string;
}