import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsInt, IsOptional } from 'class-validator';

export class CreateLoanDto {
  @ApiProperty({ example: 1, description: 'ID записи на полке (library_items.id)' })
  @IsInt()
  itemId: number;

  @ApiPropertyOptional({ example: 2, description: 'ID пользователя, которому одалживают' })
  @IsOptional()
  @IsInt()
  borrowerId?: number;

  @ApiPropertyOptional({ example: 'friend@example.com', description: 'Email пользователя, которому одалживают' })
  @IsOptional()
  @IsEmail()
  borrowerEmail?: string;
}
