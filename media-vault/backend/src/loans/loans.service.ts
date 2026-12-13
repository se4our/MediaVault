import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Loan } from './entities/loan.entity';
import { LibraryItem } from '../libraries/entities/library-item.entity';
import { User } from '../users/entities/user.entity';
import { CreateLoanDto } from './dto/create-loan.dto';

@Injectable()
export class LoansService {
  constructor(
    @InjectRepository(Loan) private readonly loanRepo: Repository<Loan>,
    @InjectRepository(LibraryItem)
    private readonly libItemRepo: Repository<LibraryItem>,
    @InjectRepository(User) private readonly userRepo: Repository<User>,
  ) {}

  async findAllByUser(userId: number) {
    const loans = await this.loanRepo.find({
      relations: {
        libraryItem: {
          item: true,
          library: true,
        },
        borrower: true,
      },
      order: { borrowed_at: 'DESC' },
    });

    return loans
      .filter(
        (loan) =>
          loan.borrower_id === userId ||
          loan.libraryItem?.library?.owner_id === userId,
      )
      .map((loan) => {
        if (loan.borrower) {
          delete (loan.borrower as any).password_hash;
        }
        return loan;
      });
  }

  async findOne(id: number, userId: number): Promise<Loan> {
    const loan = await this.loanRepo.findOne({
      where: { id },
      relations: {
        libraryItem: {
          item: true,
          library: true,
        },
        borrower: true,
      },
    });

    if (!loan) {
      throw new NotFoundException('Запись о выдаче не найдена');
    }

    const isOwner = loan.libraryItem?.library?.owner_id === userId;
    const isBorrower = loan.borrower_id === userId;
    if (!isOwner && !isBorrower) {
      throw new ForbiddenException('Нет доступа к этой записи о выдаче');
    }

    if (loan.borrower) {
      delete (loan.borrower as any).password_hash;
    }

    return loan;
  }

  async create(userId: number, dto: CreateLoanDto) {
    const libItem = await this.libItemRepo.findOne({
      where: { id: dto.itemId },
      relations: { library: true },
    });
    if (!libItem) {
      throw new NotFoundException('Вещь на полке не найдена');
    }

    if (libItem.library?.owner_id !== userId) {
      throw new ForbiddenException('Одалживать вещи может только владелец библиотеки');
    }

    if (libItem.availability === 'BORROWED') {
      throw new BadRequestException('Эта вещь уже кем-то одолжена');
    }

    let borrower: User | null = null;
    if (dto.borrowerId) {
      borrower = await this.userRepo.findOne({ where: { id: dto.borrowerId } });
    } else if (dto.borrowerEmail) {
      borrower = await this.userRepo.findOne({
        where: { email: dto.borrowerEmail },
      });
    } else {
      throw new BadRequestException('Укажите borrowerId или borrowerEmail');
    }

    if (!borrower) {
      throw new NotFoundException('Пользователь-заёмщик не найдена');
    }

    if (borrower.id === userId) {
      throw new BadRequestException('Нельзя одолжить вещь самому себе');
    }

    const loan = this.loanRepo.create({
      library_item_id: dto.itemId,
      borrower_id: borrower.id,
    });
    await this.loanRepo.save(loan);

    libItem.availability = 'BORROWED';
    await this.libItemRepo.save(libItem);

    return loan;
  }

  async returnLoan(id: number, userId: number) {
    const loan = await this.findOne(id, userId);

    if (loan.returned_at) {
      throw new BadRequestException('Эта вещь уже была возвращена');
    }

    loan.returned_at = new Date();
    await this.loanRepo.save(loan);

    if (loan.libraryItem) {
      loan.libraryItem.availability = 'IN_LIBRARY';
      await this.libItemRepo.save(loan.libraryItem);
    }

    return loan;
  }

  async remove(id: number, userId: number): Promise<void> {
    const loan = await this.findOne(id, userId);

    if (loan.libraryItem?.library?.owner_id !== userId) {
      throw new ForbiddenException('Удалять запись о выдаче может только владелец библиотеки');
    }

    if (!loan.returned_at && loan.libraryItem) {
      loan.libraryItem.availability = 'IN_LIBRARY';
      await this.libItemRepo.save(loan.libraryItem);
    }

    await this.loanRepo.remove(loan);
  }

  async findAllGlobal() {
    return this.loanRepo.find({
      relations: { libraryItem: { item: true, library: true }, borrower: true },
      order: { borrowed_at: 'DESC' },
    });
  }
}
