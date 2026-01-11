import { IsString, IsNumber, IsOptional, Min, Max } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateMovieDto {
  @ApiProperty({ example: 'The Shawshank Redemption', required: false })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiProperty({ example: 'Updated description...', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ example: 1994, required: false })
  @IsOptional()
  @IsNumber()
  @Min(1888)
  @Max(2100)
  year?: number;

  @ApiProperty({ example: 'https://example.com/poster.jpg', required: false })
  @IsOptional()
  @IsString()
  poster?: string;
}