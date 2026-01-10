import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToMany,
} from 'typeorm';
import { User } from './user.entity';

@Entity({ name: 'areas_of_specialization', schema: 'public' })
export class AreaOfSpecialization {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  name: string;

  @Column({ nullable: true })
  description: string;

  @Column({ type: 'varchar', length: 20 })
  category: 'therapist' | 'caregiver';

  @Column({ default: true })
  isActive: boolean;

  @ManyToMany(() => User, (user) => user.areasOfSpecialization, {
    cascade: false,
  })
  therapists: User[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}