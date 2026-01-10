import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToOne,
  OneToMany,
  JoinColumn,
  ManyToMany,
  JoinTable,
} from 'typeorm';
import { KycDocument } from '../../kyc/entities/kyc-document.entity';
import { Exclude } from 'class-transformer';
import { Profile } from './profile.entity';
import { KycStatus } from '../../auth/enums/kyc-status.enum';
import { AreaOfSpecialization } from './area-of-specialization.entity';

export enum UserRole {
  USER = 'user',
  THERAPIST = 'therapist',
  CAREGIVER = 'caregiver',
  PARENT_GUARDIAN = 'parent_guardian',
  NGO = 'ngo',
  ADMIN = 'admin',
}

@Entity({ name: 'users', schema: 'public' })
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  email: string;

  @Column({ unique: true, length: 50 })
  username: string;

  @Column({ nullable: true })
  @Exclude()
  password: string;

  @Column({
    type: 'enum',
    enum: UserRole,
    default: UserRole.USER,
  })
  role: UserRole;

  @Column({ default: false })
  isVerified: boolean;

  @Column({ default: true })
  isActive: boolean;

  @Column({ nullable: true })
  oauthProvider: string;

  @Column({ nullable: true })
  oauthId: string;

  @Column({ nullable: true })
  @Exclude()
  refreshToken?: string;

  @Column({ nullable: true })
  @Exclude()
  resetToken?: string;

  @Column({ nullable: true })
  @Exclude()
  verificationToken?: string;

  @Column({ nullable: true, length: 10 })
  @Exclude()
  verificationOtp?: string;

  @Column({ nullable: true })
  verificationOtpExpiry?: Date;

  @Column({ nullable: true, length: 10 })
  @Exclude()
  resetOtp?: string;

  @Column({ nullable: true })
  resetOtpExpiry?: Date;

  @Column({ nullable: true })
  lastLogin: Date;

  @Column({
    type: 'enum',
    enum: KycStatus,
    default: KycStatus.NOT_REQUIRED,
  })
  kycStatus: KycStatus;

  @Column({ nullable: true })
  kycSubmittedAt?: Date;

  @Column({ nullable: true })
  kycVerifiedAt?: Date;

  @Column({ nullable: true })
  kycRejectedAt?: Date;

  @Column({ name: 'kyc_rejection_reason', nullable: true, type: 'text' })
  kycRejectionReason?: string;

  @OneToMany('KycDocument', 'user', {
    cascade: true,
    eager: false,
  })
  kycDocuments?: KycDocument[];

  @ManyToMany(() => AreaOfSpecialization, (area) => area.therapists, {
    cascade: false,
  })
  @JoinTable({
    name: 'therapist_specializations',
    joinColumn: {
      name: 'therapist_id',
      referencedColumnName: 'id',
    },
    inverseJoinColumn: {
      name: 'specialization_id',
      referencedColumnName: 'id',
    },
  })
  areasOfSpecialization?: AreaOfSpecialization[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToOne(() => Profile, (profile) => profile.user, { cascade: true })
  @JoinColumn()
  profile: Profile;
}
