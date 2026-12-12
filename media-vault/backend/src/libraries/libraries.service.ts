import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Library } from './entities/library.entity';
import { LibraryItem } from './entities/library-item.entity';
import { LibraryMember } from './entities/library-member.entity';
import { Item } from '../items/entities/item.entity';
import { User } from '../users/entities/user.entity';
import { CreateLibraryDto } from './dto/create-library.dto';
import { UpdateLibraryDto } from './dto/update-library.dto';
import { AddLibraryItemDto } from './dto/add-library-item.dto';
import { UpdateLibraryItemDto } from './dto/update-library-item.dto';
import { AddLibraryMemberDto } from './dto/add-library-member.dto';

@Injectable()
export class LibrariesService {
  constructor(
    @InjectRepository(Library)
    private readonly librariesRepository: Repository<Library>,
    @InjectRepository(LibraryItem)
    private readonly libraryItemsRepository: Repository<LibraryItem>,
    @InjectRepository(LibraryMember)
    private readonly libraryMembersRepository: Repository<LibraryMember>,
    @InjectRepository(Item)
    private readonly itemsRepository: Repository<Item>,
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {}

  create(userId: number, dto: CreateLibraryDto): Promise<Library> {
    const library = this.librariesRepository.create({
      ...dto,
      owner_id: userId,
    });
    return this.librariesRepository.save(library);
  }

  async findAllByUser(userId: number): Promise<Library[]> {
    return this.librariesRepository
      .createQueryBuilder('library')
      .leftJoin('library.members', 'member')
      .where('library.owner_id = :userId OR member.user_id = :userId', { userId })
      .orderBy('library.created_at', 'DESC')
      .distinct(true)
      .getMany();
  }

 async findOne(id: number, userId: number): Promise<Library> {
    const library = await this.librariesRepository.findOne({
      where: { id },
      relations: {
        owner: true,
        items: {
          item: true,
        },
        members: {
          user: true,
        },
      },
    });
    if (!library) {
      throw new NotFoundException(`Библиотека с id=${id} не найдена`);
    }

    const isOwner = library.owner_id === userId;
    const isMember = library.members?.some((m) => m.user_id === userId);

    if (!isOwner && !isMember) {
      throw new ForbiddenException('Нет доступа к этой библиотеке');
    }

    if (library.owner) {
      delete (library.owner as any).password_hash;
    }

    if (library.members) {
      library.members = library.members.map((m) => {
        if (m.user) {
          delete (m.user as any).password_hash;
        }
        return m;
      });
    }

    return library;
  }

  private async ensureCanEditShelf(libraryId: number, userId: number): Promise<Library> {
    const library = await this.findOne(libraryId, userId);
    if (library.owner_id === userId) return library;

    const member = library.members?.find((m) => m.user_id === userId);
    if (!member || member.role === 'VIEWER') {
      throw new ForbiddenException('У вас права только на просмотр этой библиотеки');
    }
    return library;
  }

  private async ensureOwner(libraryId: number, userId: number): Promise<Library> {
    const library = await this.findOne(libraryId, userId);
    if (library.owner_id !== userId) {
      throw new ForbiddenException('Это действие доступно только владельцу библиотеки');
    }
    return library;
  }

  async update(
    id: number,
    userId: number,
    dto: UpdateLibraryDto,
  ): Promise<Library> {
    const library = await this.ensureOwner(id, userId);
    Object.assign(library, dto);
    return this.librariesRepository.save(library);
  }

  async remove(id: number, userId: number): Promise<void> {
    const library = await this.ensureOwner(id, userId);
    await this.librariesRepository.remove(library);
  }

  async addItem(
    libraryId: number,
    userId: number,
    dto: AddLibraryItemDto,
  ): Promise<LibraryItem> {
    await this.ensureCanEditShelf(libraryId, userId);

    const item = await this.itemsRepository.findOne({
      where: { id: dto.item_id },
    });
    if (!item) {
      throw new NotFoundException(`Элемент каталога с id=${dto.item_id} не найден`);
    }

    const existing = await this.libraryItemsRepository.findOne({
      where: { library_id: libraryId, item_id: dto.item_id },
    });
    if (existing) {
      throw new ConflictException('Этот элемент уже добавлен в библиотеку');
    }

    const libraryItem = this.libraryItemsRepository.create({
      library_id: libraryId,
      ...dto,
    });
    return this.libraryItemsRepository.save(libraryItem);
  }

  async updateItem(
    libraryId: number,
    libraryItemId: number,
    userId: number,
    dto: UpdateLibraryItemDto,
  ): Promise<LibraryItem> {
    await this.ensureCanEditShelf(libraryId, userId);

    const libraryItem = await this.libraryItemsRepository.findOne({
      where: { id: libraryItemId, library_id: libraryId },
    });
    if (!libraryItem) {
      throw new NotFoundException('Запись на полке не найдена');
    }

    Object.assign(libraryItem, dto);
    return this.libraryItemsRepository.save(libraryItem);
  }

  async removeItem(
    libraryId: number,
    libraryItemId: number,
    userId: number,
  ): Promise<void> {
    await this.ensureCanEditShelf(libraryId, userId);

    const libraryItem = await this.libraryItemsRepository.findOne({
      where: { id: libraryItemId, library_id: libraryId },
    });
    if (!libraryItem) {
      throw new NotFoundException('Запись на полке не найдена');
    }

    await this.libraryItemsRepository.remove(libraryItem);
  }

  async addMember(
    libraryId: number,
    userId: number,
    dto: AddLibraryMemberDto,
  ): Promise<LibraryMember> {
    const library = await this.ensureOwner(libraryId, userId);

    const targetUser = await this.usersRepository.findOne({
      where: { email: dto.email },
    });
    if (!targetUser) {
      throw new NotFoundException(`Пользователь с email ${dto.email} не найден`);
    }

    if (targetUser.id === library.owner_id) {
      throw new BadRequestException('Владелец уже имеет полный доступ к библиотеке');
    }

    const existing = await this.libraryMembersRepository.findOne({
      where: { library_id: libraryId, user_id: targetUser.id },
    });
    if (existing) {
      throw new ConflictException('Этот пользователь уже добавлен в библиотеку');
    }

    const member = this.libraryMembersRepository.create({
      library_id: libraryId,
      user_id: targetUser.id,
      role: dto.role || 'MEMBER',
    });
    return this.libraryMembersRepository.save(member);
  }

  async removeMember(
    libraryId: number,
    memberId: number,
    userId: number,
  ): Promise<void> {
    const library = await this.findOne(libraryId, userId);

    const member = await this.libraryMembersRepository.findOne({
      where: { id: memberId, library_id: libraryId },
    });
    if (!member) {
      throw new NotFoundException('Участник не найден');
    }

    if (library.owner_id !== userId && member.user_id !== userId) {
      throw new ForbiddenException('Нет прав на удаление этого участника');
    }

    await this.libraryMembersRepository.remove(member);
  }
}
