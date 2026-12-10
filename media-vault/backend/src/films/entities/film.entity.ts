import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { LibraryItem } from '../../libraries/entities/library-item.entity';

@Entity('films')
export class Film {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  title: string;

  @Column()
  director: string;

  @Column({ nullable: true })
  release_year: number;

  @Column({ nullable: true })
  duration_minutes: number;

  @Column({ nullable: true })
  genre: string;

  @OneToMany(() => LibraryItem, (item) => item.film)
  library_items: LibraryItem[];
}
