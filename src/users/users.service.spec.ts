import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UsersService } from './users.service';
import { User, UserRole } from './entities/user.entity';
import { Profile } from './entities/profile.entity';
import * as bcrypt from 'bcryptjs';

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

  describe('create', () => {
    it('should create a user with profile successfully', async () => {
      const userData = {
        email: 'test@example.com',
        password: 'password123',
        role: UserRole.USER,
        profile: {
          fullname: 'John Doe',
          phone: '+1234567890',
        },
      };

      const savedUser = { ...mockUser, ...userData };
      const savedProfile = {
        id: 'profile-id',
        ...userData.profile,
        user: savedUser,
      };

      mockUserRepository.manager.transaction.mockImplementation(
        async (callback) => {
          return callback(mockUserRepository.manager);
        },
      );

      mockUserRepository.manager.create.mockReturnValue(savedUser);
      mockUserRepository.manager.save
        .mockResolvedValueOnce(savedUser)
        .mockResolvedValueOnce(savedProfile);
      mockUserRepository.manager.findOne.mockResolvedValue(savedUser);

      const result = await service.create(userData);

      expect(mockUserRepository.manager.transaction).toHaveBeenCalled();
      expect(mockUserRepository.manager.create).toHaveBeenCalledWith(
        User,
        expect.objectContaining({
          email: userData.email,
          password: userData.password,
          role: userData.role,
        }),
      );
      expect(result).toEqual(savedUser);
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
      (bcrypt.hash as jest.Mock).mockResolvedValue(mockHash);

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
