import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsInt, IsOptional, IsString, Min } from 'class-validator';
import { ItemType } from '../entities/item.entity';

export class CreateItemDto {
  @ApiProperty({ enum: ItemType, example: ItemType.BOOK })
  @IsEnum(ItemType)
  type: ItemType;

  @ApiProperty({ example: 'Дюна' })
  @IsString()
  title: string;

  @ApiPropertyOptional({ example: 1965 })
  @IsOptional()
  @IsInt()
  year?: number;

  @ApiPropertyOptional({ example: 'Фантастика' })
  @IsOptional()
  @IsString()
  genre?: string;

  @ApiPropertyOptional({ example: 'Роман о планете Арракис' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ example: 'Фрэнк Герберт' })
  @IsOptional()
  @IsString()
  author?: string;

  @ApiPropertyOptional({ example: 704 })
  @IsOptional()
  @IsInt()
  @Min(1)
  pages?: number;

  @ApiPropertyOptional({ example: 'Дени Вильнёв' })
  @IsOptional()
  @IsString()
  director?: string;

  @ApiPropertyOptional({ example: 155 })
  @IsOptional()
  @IsInt()
  @Min(1)
  duration_minutes?: number;
}
