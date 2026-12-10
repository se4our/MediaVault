import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Item } from './entities/item.entity';
import { LibraryItem } from '../libraries/entities/library-item.entity';
import { CreateItemDto } from './dto/create-item.dto';
import { UpdateItemDto } from './dto/update-item.dto';

@Injectable()
export class ItemsService {
  constructor(
    @InjectRepository(Item)
    private readonly itemsRepository: Repository<Item>,
    @InjectRepository(LibraryItem)
    private readonly libraryItemsRepository: Repository<LibraryItem>,
  ) {}

  create(dto: CreateItemDto): Promise<Item> {
    const item = this.itemsRepository.create(dto);
    return this.itemsRepository.save(item);
  }

  findAll(): Promise<Item[]> {
    return this.itemsRepository.find({
      order: { created_at: 'DESC' },
    });
  }

  async findOne(id: number): Promise<Item> {
    const item = await this.itemsRepository.findOne({ where: { id } });
    if (!item) {
      throw new NotFoundException(`Элемент с id=${id} не найден`);
    }
    return item;
  }

  async update(id: number, dto: UpdateItemDto): Promise<Item> {
    const item = await this.findOne(id);
    Object.assign(item, dto);
    return this.itemsRepository.save(item);
  }

  async remove(id: number): Promise<void> {
    const item = await this.findOne(id);
    const usagesCount = await this.libraryItemsRepository.count({
      where: { item_id: id },
    });

    if (usagesCount > 0) {
      throw new ConflictException(
        'Нельзя удалить этот элемент, так как он добавлен в библиотеки пользователей',
      );
    }

    await this.itemsRepository.remove(item);
  }
}
