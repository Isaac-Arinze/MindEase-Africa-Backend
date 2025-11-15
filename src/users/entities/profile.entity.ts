import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToOne,
} from 'typeorm';
import { User } from './user.entity';
import type { RoleSpecificData } from '../interfaces/role-specific-data.interface';

@Entity({ name: 'profiles', schema: 'public' })
export class Profile {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ nullable: true })
  fullname: string;

  @Column({ nullable: true })
  firstName: string;

  @Column({ nullable: true })
  lastName: string;

  @Column({ nullable: true })
  phone: string;

  @Column({ name: 'phone_number', nullable: true })
  phoneNumber: string;

  @Column({ type: 'date', nullable: true })
  dateOfBirth: Date;

  @Column({ nullable: true })
  gender: string;

  @Column({ default: 'Nigeria' })
  country: string;

  @Column({ nullable: true })
  city: string;

  @Column({ nullable: true })
  state: string;

  @Column({ nullable: true })
  avatarUrl: string;

  @Column({ default: 'Africa/Lagos' })
  timezone: string;

  @Column({ default: 'en' })
  language: string;

  @Column({ type: 'jsonb', nullable: true })
  roleSpecificData: RoleSpecificData;

  @Column({ default: false })
  isProfileComplete: boolean;

  @Column({ type: 'int', default: 0 })
  completionPercentage: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToOne(() => User, (user) => user.profile, { onDelete: 'CASCADE' })
  user: User;
}
