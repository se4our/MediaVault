import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { LibraryMember } from './library-member.entity';
import { LibraryItem } from './library-item.entity';

@Entity('libraries')
export class Library {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'owner_id' })
  owner_id: number;

  @ManyToOne(() => User, (user) => user.libraries, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'owner_id' })
  owner: User;

  @Column()
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @CreateDateColumn()
  created_at: Date;

  @OneToMany(() => LibraryMember, (member) => member.library)
  members: LibraryMember[];

  @OneToMany(() => LibraryItem, (item) => item.library)
  items: LibraryItem[];
}
