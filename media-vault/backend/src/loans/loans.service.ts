import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Loan } from '../libraries/entities/loan.entity'; 
import { LibraryItem } from '../libraries/entities/library-item.entity';

@Injectable()
export class LoansService {
  constructor(
    @InjectRepository(Loan) private loanRepo: Repository<Loan>,
    @InjectRepository(LibraryItem) private libItemRepo: Repository<LibraryItem>,
  ) {}

  async findAll() {
    return this.loanRepo.find({
      // Исправленный формат связей (объектом)
      relations: {
        libraryItem: {
          item: true
        },
        borrower: true
      },
      order: { borrowed_at: 'DESC' }
    });
  }

  async create(itemId: number, borrowerId: number) {
    const libItem = await this.libItemRepo.findOne({ where: { id: itemId } });
    if (!libItem) throw new NotFoundException('Вещь не найдена');
    
    if (libItem.status === 'BORROWED') {
        throw new BadRequestException('Эта вещь уже кем-то одолжена');
    }

    const loan = this.loanRepo.create({
      // Внимание: тут мы используем названия колонок. 
      // Если TypeORM выдаст ошибку тут, проверь, как Никита назвал колонки в loan.entity.ts 
      // (например, library_item_id или libraryItemId)
      library_item_id: itemId,
      borrower_id: borrowerId,
    });
    await this.loanRepo.save(loan);

    libItem.status = 'BORROWED';
    await this.libItemRepo.save(libItem);

    return loan;
  }

  async returnLoan(id: number) {
    const loan = await this.loanRepo.findOne({ 
      where: { id }, 
      // Исправленный формат связей
      relations: { libraryItem: true } 
    });
    
    if (!loan) throw new NotFoundException('Запись о выдаче не найдена');

    loan.returned_at = new Date();
    await this.loanRepo.save(loan);

    // Исправляем library_item на libraryItem
    if (loan.libraryItem) {
      loan.libraryItem.status = 'IN_LIBRARY';
      await this.libItemRepo.save(loan.libraryItem);
    }
    return loan;
  }
}