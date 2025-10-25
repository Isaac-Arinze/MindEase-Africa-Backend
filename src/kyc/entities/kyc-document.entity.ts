import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';

export enum DocumentType {
  ID_CARD = 'id_card',
  PASSPORT = 'passport',
  DRIVERS_LICENSE = 'drivers_license',
  PROFESSIONAL_LICENSE = 'professional_license',
  REGISTRATION_CERTIFICATE = 'registration_certificate',
  PROOF_OF_ADDRESS = 'proof_of_address',
  OTHER = 'other',
}

@Entity({ name: 'kyc_documents', schema: 'public' })
export class KycDocument {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    type: 'enum',
    enum: DocumentType,
  })
  documentType: DocumentType;

  @Column({ type: 'text' })
  documentUrl: string;

  @Column({ nullable: true })
  documentNumber?: string;

  @Column({ nullable: true })
  issuedBy?: string;

  @Column({ nullable: true })
  issuedDate?: Date;

  @Column({ nullable: true })
  expiryDate?: Date;

  @Column({ type: 'text', nullable: true })
  notes?: string;

  @CreateDateColumn()
  uploadedAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column()
  userId: string;
}
