import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class CreateLibraryDto {
  @ApiProperty({ example: 'Домашняя полка' })
  @IsString()
  title: string;

  @ApiPropertyOptional({ example: 'Книги и фильмы, которые хранятся у меня дома' })
  @IsOptional()
  @IsString()
  description?: string;
}
