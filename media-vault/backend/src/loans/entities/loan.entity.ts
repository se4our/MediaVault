import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { LibraryItem } from '../../libraries/entities/library-item.entity';
import { User } from '../../users/entities/user.entity';

@Entity('loans')
export class Loan {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'library_item_id' })
  library_item_id: number;

  @ManyToOne(() => LibraryItem, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'library_item_id' })
  libraryItem: LibraryItem;

  @Column({ name: 'borrower_id' })
  borrower_id: number;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'borrower_id' })
  borrower: User;

  @CreateDateColumn({ type: 'timestamp' })
  borrowed_at: Date;

  @Column({ type: 'timestamp', nullable: true })
  returned_at: Date | null;
}
