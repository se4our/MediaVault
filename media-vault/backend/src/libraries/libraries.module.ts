import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Library } from './entities/library.entity';
import { LibraryItem } from './entities/library-item.entity';
import { LibraryMember } from './entities/library-member.entity';
import { Item } from '../items/entities/item.entity';
import { User } from '../users/entities/user.entity';
import { LibrariesController } from './libraries.controller';
import { LibrariesService } from './libraries.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Library, LibraryItem, LibraryMember, Item, User]),
  ],
  controllers: [LibrariesController],
  providers: [LibrariesService],
  exports: [LibrariesService],
})
export class LibrariesModule {}
