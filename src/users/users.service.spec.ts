import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UsersService } from './users.service';
import { User, UserRole } from './entities/user.entity';
import { Profile } from './entities/profile.entity';
import { KycStatus } from '../auth/enums/kyc-status.enum';
import * as bcrypt from 'bcryptjs';

jest.mock('bcryptjs');

describe('UsersService', () => {
  let service: UsersService;
  let _userRepository: Repository<User>;
  let _profileRepository: Repository<Profile>;

  const mockUser = {
    id: 'test-user-id',
    email: 'test@example.com',
    password: 'hashedpassword',
    role: UserRole.USER,
    isVerified: true,
    isActive: true,
    profile: {
      id: 'test-profile-id',
      firstName: 'John',
      lastName: 'Doe',
    },
  };

  const mockUserRepository = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
    find: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
    manager: {
      transaction: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
      findOne: jest.fn(),
    },
  };

  const mockProfileRepository = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: getRepositoryToken(User),
          useValue: mockUserRepository,
        },
        {
          provide: getRepositoryToken(Profile),
          useValue: mockProfileRepository,
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
    _userRepository = module.get<Repository<User>>(getRepositoryToken(User));
    _profileRepository = module.get<Repository<Profile>>(
      getRepositoryToken(Profile),
    );
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createWithVerification', () => {
    it('should create a user with verification and profile in a transaction', async () => {
      const userData = {
        email: 'new@example.com',
        username: 'newuser',
        password: 'plain-password',
        role: UserRole.THERAPIST,
        verificationToken: 'verification-token',
        profile: {
          firstName: 'John',
          lastName: 'Doe',
        },
      };

      const createdUser: User = {
        id: 'new-user-id',
        email: userData.email,
        username: userData.username,
        password: userData.password,
        role: userData.role,
        verificationToken: userData.verificationToken,
        isVerified: false,
        isActive: true,
        kycStatus: KycStatus.PENDING,
        profile: undefined as any,
      } as unknown as User;

      const createdProfile: Profile = {
        id: 'new-profile-id',
        firstName: userData.profile.firstName,
        lastName: userData.profile.lastName,
        user: createdUser,
      } as unknown as Profile;

      const finalUser: User = {
        ...createdUser,
        profile: createdProfile,
      } as User;

      mockUserRepository.manager.transaction.mockImplementation(
        async (callback: (manager: typeof mockUserRepository.manager) => Promise<User>) =>
          callback(mockUserRepository.manager),
      );

      mockUserRepository.manager.create.mockImplementation(
        (entity: unknown, data: any) => {
          if (entity === User) {
            return { ...createdUser, ...(data || {}) } as User;
          }
          if (entity === Profile) {
            return { ...createdProfile, ...(data || {}) } as Profile;
          }
          return data;
        },
      );

      mockUserRepository.manager.save.mockImplementation(
        async (_entity: unknown, obj: unknown) => obj,
      );

      mockUserRepository.manager.findOne.mockResolvedValue(finalUser);

      const result = await service.createWithVerification(
        userData as any,
      );

      expect(mockUserRepository.manager.transaction).toHaveBeenCalled();
      expect(mockUserRepository.manager.create).toHaveBeenCalledWith(
        User,
        expect.objectContaining({
          email: userData.email,
          username: userData.username,
          password: userData.password,
          role: userData.role,
          verificationToken: userData.verificationToken,
          kycStatus: KycStatus.PENDING,
        }),
      );
      expect(mockUserRepository.manager.create).toHaveBeenCalledWith(
        Profile,
        expect.objectContaining({
          firstName: userData.profile.firstName,
          lastName: userData.profile.lastName,
          user: expect.objectContaining({ id: 'new-user-id' }),
        }),
      );
      expect(result).toEqual(finalUser);
    });
  });

  describe('findByEmail', () => {
    it('should return a user by email', async () => {
      mockUserRepository.findOne.mockResolvedValue(mockUser);

      const result = await service.findByEmail('test@example.com');

      expect(mockUserRepository.findOne).toHaveBeenCalledWith({
        where: { email: 'test@example.com' },
        relations: ['profile'],
      });
      expect(result).toEqual(mockUser);
    });

    it('should return null if user not found', async () => {
      mockUserRepository.findOne.mockResolvedValue(null);

      const result = await service.findByEmail('nonexistent@example.com');

      expect(result).toBeNull();
    });
  });

  describe('findById', () => {
    it('should return a user by id', async () => {
      mockUserRepository.findOne.mockResolvedValue(mockUser);

      const result = await service.findById('test-user-id');

      expect(mockUserRepository.findOne).toHaveBeenCalledWith({
        where: { id: 'test-user-id' },
        relations: ['profile'],
      });
      expect(result).toEqual(mockUser);
    });
  });

  describe('updateRefreshToken', () => {
    it('should update refresh token', async () => {
      const mockHash = 'hashed-refresh-token';
      (bcrypt.hash as unknown as jest.Mock).mockResolvedValue(mockHash);

      await service.updateRefreshToken('user-id', 'refresh-token');

      expect(mockUserRepository.update).toHaveBeenCalledWith('user-id', {
        refreshToken: mockHash,
      });
    });

    it('should clear refresh token when null', async () => {
      await service.updateRefreshToken('user-id', null);

      expect(mockUserRepository.update).toHaveBeenCalledWith('user-id', {
        refreshToken: undefined,
      });
    });
  });
});
