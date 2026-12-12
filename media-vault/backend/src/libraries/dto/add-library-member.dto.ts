import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsIn, IsOptional } from 'class-validator';

export class AddLibraryMemberDto {
  @ApiProperty({ example: 'friend@example.com', description: 'Email приглашаемого пользователя' })
  @IsEmail()
  email: string;

  @ApiPropertyOptional({
    example: 'MEMBER',
    enum: ['MEMBER', 'VIEWER'],
    default: 'MEMBER',
  })
  @IsOptional()
  @IsIn(['MEMBER', 'VIEWER'])
  role?: string;
}
