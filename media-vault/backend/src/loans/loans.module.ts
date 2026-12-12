import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LoansService } from './loans.service';
import { LoansController } from './loans.controller';
import { Loan } from '../libraries/entities/loan.entity';
import { LibraryItem } from '../libraries/entities/library-item.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Loan, LibraryItem])],
  controllers: [LoansController],
  providers: [LoansService],
})
export class LoansModule {}