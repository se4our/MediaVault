import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  OneToMany,
} from 'typeorm';
import { LibraryItem } from '../../libraries/entities/library-item.entity';

export enum ItemType {
  BOOK = 'BOOK',
  MOVIE = 'MOVIE',
}

@Entity('items')
export class Item {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 20 })
  type: ItemType;

  @Column({ type: 'varchar' })
  title: string;

  @Column({ type: 'int', nullable: true })
  year: number | null;

  @Column({ type: 'varchar', nullable: true })
  genre: string | null;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ type: 'varchar', nullable: true })
  author: string | null;

  @Column({ type: 'int', nullable: true })
  pages: number | null;

  @Column({ type: 'varchar', nullable: true })
  director: string | null;

  @Column({ type: 'int', nullable: true })
  duration_minutes: number | null;

  @Column({ type: 'varchar', nullable: true })
  cover_url: string | null;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @OneToMany(() => LibraryItem, (libraryItem) => libraryItem.item)
  libraryItems: LibraryItem[];
}
