import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Item } from './entities/item.entity';
import { LibraryItem } from '../libraries/entities/library-item.entity';
import { ItemsController } from './items.controller';
import { ItemsService } from './items.service';

@Module({
  imports: [TypeOrmModule.forFeature([Item, LibraryItem])],
  controllers: [ItemsController],
  providers: [ItemsService],
})
export class ItemsModule {}
