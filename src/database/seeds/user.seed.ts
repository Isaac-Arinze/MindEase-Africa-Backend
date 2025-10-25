import { getRepository } from 'typeorm';
import { User, UserRole } from '../../users/entities/user.entity';

export const seedUsers = async (): Promise<void> => {
  const userRepository = getRepository(User);

  // Create admin user
  const adminUser = userRepository.create({
    email: 'admin@mindease.com',
    password: 'password123', // In production, this should be hashed
    role: UserRole.ADMIN,
    isActive: true,
    isVerified: true,
  });

  await userRepository.save(adminUser);

  // Create regular user
  const regularUser = userRepository.create({
    email: 'user@mindease.com',
    password: 'password123', // In production, this should be hashed
    role: UserRole.USER,
    isActive: true,
    isVerified: true,
  });

  await userRepository.save(regularUser);
};
