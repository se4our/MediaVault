import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

export class AddLibraryItemDto {
  @ApiProperty({ example: 1, description: 'ID элемента из общего каталога (items)' })
  @IsInt()
  item_id: number;

  @ApiPropertyOptional({
    example: 'PLANNING',
    enum: ['PLANNING', 'IN_PROGRESS', 'COMPLETED', 'DROPPED'],
    default: 'PLANNING',
  })
  @IsOptional()
  @IsIn(['PLANNING', 'IN_PROGRESS', 'COMPLETED', 'DROPPED'])
  status?: string;

  @ApiPropertyOptional({ example: 5, minimum: 1, maximum: 10 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(10)
  rating?: number;

  @ApiPropertyOptional({ example: 'Отличная книга, перечитаю ещё раз' })
  @IsOptional()
  @IsString()
  review?: string;
}
