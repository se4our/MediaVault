import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Library } from './library.entity';
import { Item } from '../../items/entities/item.entity';

@Entity('library_items')
export class LibraryItem {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'library_id' })
  library_id: number;

  @ManyToOne(() => Library, (library) => library.items, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'library_id' })
  library: Library;

  @Column({ name: 'item_id' })
  item_id: number;

  @ManyToOne(() => Item, (item) => item.libraryItems, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'item_id' })
  item: Item;

  @Column({ type: 'varchar', default: 'PLANNING' })
  status: string;

  @Column({ type: 'varchar', default: 'IN_LIBRARY' })
  availability: string;

  @Column({ type: 'int', nullable: true })
  rating: number | null;

  @Column({ type: 'text', nullable: true })
  review: string | null;

  @CreateDateColumn({ type: 'timestamp' })
  added_at: Date;
}
