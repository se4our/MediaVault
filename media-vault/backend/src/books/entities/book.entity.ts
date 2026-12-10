import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { LibraryItem } from '../../libraries/entities/library-item.entity';

@Entity('books')
export class Book {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  title: string;

  @Column()
  author: string;

  @Column({ nullable: true })
  publish_year: number;

  @Column({ nullable: true })
  pages: number;

  @Column({ nullable: true })
  genre: string;

  @OneToMany(() => LibraryItem, (item) => item.book)
  library_items: LibraryItem[];
}
