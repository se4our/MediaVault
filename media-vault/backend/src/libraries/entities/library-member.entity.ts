import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Library } from './library.entity';
import { User } from '../../users/entities/user.entity';

@Entity('library_members')
export class LibraryMember {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'library_id' })
  library_id: number;

  @ManyToOne(() => Library, (library) => library.members, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'library_id' })
  library: Library;

  @Column({ name: 'user_id' })
  user_id: number;

  @ManyToOne(() => User, (user) => user.memberships, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ type: 'varchar', default: 'MEMBER' })
  role: string;

  @CreateDateColumn()
  created_at: Date;
}
