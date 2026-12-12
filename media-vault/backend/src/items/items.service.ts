import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, Repository } from 'typeorm';
import * as fs from 'fs/promises';
import { join } from 'path';
import { Item } from './entities/item.entity';
import { LibraryItem } from '../libraries/entities/library-item.entity';
import { CreateItemDto } from './dto/create-item.dto';
import { UpdateItemDto } from './dto/update-item.dto';
import { FindItemsDto } from './dto/find-items.dto';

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

  async findAll(query: FindItemsDto) {
    const { search, type, page = 1, limit = 10 } = query;
    const qb = this.itemsRepository.createQueryBuilder('item');

    if (type) {
      qb.andWhere('item.type = :type', { type });
    }

    if (search) {
      qb.andWhere(
        new Brackets((subQb) => {
          subQb
            .where('item.title LIKE :search', { search: `%${search}%` })
            .orWhere('item.author LIKE :search', { search: `%${search}%` })
            .orWhere('item.director LIKE :search', { search: `%${search}%` });
        }),
      );
    }

    qb.orderBy('item.created_at', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    const [data, total] = await qb.getManyAndCount();

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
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

  async updateCover(id: number, coverUrl: string): Promise<Item> {
    const item = await this.findOne(id);

    if (item.cover_url) {
      const oldPath = join(process.cwd(), item.cover_url);
      await fs.unlink(oldPath).catch(() => {});
    }

    item.cover_url = coverUrl;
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

    if (item.cover_url) {
      const oldPath = join(process.cwd(), item.cover_url);
      await fs.unlink(oldPath).catch(() => {});
    }

    await this.itemsRepository.remove(item);
  }
}
