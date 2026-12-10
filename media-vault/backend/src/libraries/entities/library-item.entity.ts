import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Library } from './library.entity';
import { Book } from '../../books/entities/book.entity';
import { Film } from '../../films/entities/film.entity';

@Entity('library_items')
export class LibraryItem {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'library_id' })
  library_id: number;

  @ManyToOne(() => Library, (library) => library.items, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'library_id' })
  library: Library;

  @Column({ name: 'book_id', nullable: true })
  book_id: number;

  @ManyToOne(() => Book, (book) => book.library_items, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'book_id' })
  book: Book;

  @Column({ name: 'film_id', nullable: true })
  film_id: number;

  @ManyToOne(() => Film, (film) => film.library_items, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'film_id' })
  film: Film;

  @Column({ type: 'varchar', default: 'PLANNING' })
  status: string;

  @Column({ nullable: true })
  rating: number;

  @Column({ type: 'text', nullable: true })
  review: string;

  @CreateDateColumn()
  added_at: Date;
}
