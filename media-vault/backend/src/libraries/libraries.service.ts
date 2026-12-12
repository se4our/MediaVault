import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Library } from './entities/library.entity';
import { CreateLibraryDto } from './dto/create-library.dto';
import { UpdateLibraryDto } from './dto/update-library.dto';

@Injectable()
export class LibrariesService {
  constructor(
    @InjectRepository(Library)
    private readonly librariesRepository: Repository<Library>,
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
}
