import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  OneToMany,
} from 'typeorm';
import { Library } from '../../libraries/entities/library.entity';
import { LibraryMember } from '../../libraries/entities/library-member.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar' })
  name: string;

  @Column({ type: 'varchar', unique: true })
  email: string;

  @Column({ type: 'varchar' })
  password_hash: string;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @OneToMany(() => Library, (library) => library.owner)
  libraries: Library[];

  @OneToMany(() => LibraryMember, (member) => member.user)
  memberships: LibraryMember[];
}
