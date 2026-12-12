import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Library } from './entities/library.entity';
import { LibraryItem } from './entities/library-item.entity';
import { Item } from '../items/entities/item.entity';
import { CreateLibraryDto } from './dto/create-library.dto';
import { UpdateLibraryDto } from './dto/update-library.dto';
import { AddLibraryItemDto } from './dto/add-library-item.dto';
import { UpdateLibraryItemDto } from './dto/update-library-item.dto';

@Injectable()
export class LibrariesService {
  constructor(
    @InjectRepository(Library)
    private readonly librariesRepository: Repository<Library>,
    @InjectRepository(LibraryItem)
    private readonly libraryItemsRepository: Repository<LibraryItem>,
    @InjectRepository(Item)
    private readonly itemsRepository: Repository<Item>,
  ) {}

  create(userId: number, dto: CreateLibraryDto): Promise<Library> {
    const library = this.librariesRepository.create({
      ...dto,
      owner_id: userId,
    });
    return this.librariesRepository.save(library);
  }

  findAllByUser(userId: number): Promise<Library[]> {
    return this.librariesRepository.find({
      where: { owner_id: userId },
      order: { created_at: 'DESC' },
    });
  }

  async findOne(id: number, userId: number): Promise<Library> {
    const library = await this.librariesRepository.findOne({
      where: { id },
      relations: {
        items: {
          item: true,
        },
      },
    });
    if (!library) {
      throw new NotFoundException(`Библиотека с id=${id} не найдена`);
    }
    if (library.owner_id !== userId) {
      throw new ForbiddenException('Нет доступа к этой библиотеке');
    }
    return library;
  }

  async update(
    id: number,
    userId: number,
    dto: UpdateLibraryDto,
  ): Promise<Library> {
    const library = await this.findOne(id, userId);
    Object.assign(library, dto);
    return this.librariesRepository.save(library);
  }

  async remove(id: number, userId: number): Promise<void> {
    const library = await this.findOne(id, userId);
    await this.librariesRepository.remove(library);
  }

  async addItem(
    libraryId: number,
    userId: number,
    dto: AddLibraryItemDto,
  ): Promise<LibraryItem> {
    await this.findOne(libraryId, userId);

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
    await this.findOne(libraryId, userId);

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
    await this.findOne(libraryId, userId);

    const libraryItem = await this.libraryItemsRepository.findOne({
      where: { id: libraryItemId, library_id: libraryId },
    });
    if (!libraryItem) {
      throw new NotFoundException('Запись на полке не найдена');
    }

    await this.libraryItemsRepository.remove(libraryItem);
  }
}
