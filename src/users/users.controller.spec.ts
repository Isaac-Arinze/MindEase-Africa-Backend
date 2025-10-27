import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { User, UserRole } from './entities/user.entity';
import { Profile } from './entities/profile.entity';
import { Role } from '../auth/enums/role.enum';

describe('UsersController', () => {
  let controller: UsersController;
  let service: UsersService;

  const mockUser: User = {
    id: 'test-user-id',
    email: 'test@example.com',
    password: 'hashedpassword',
    role: UserRole.USER,
    isVerified: true,
    isActive: true,
    profile: {
      id: 'test-profile-id',
      fullname: 'John Doe',
      phone: '+1234567890',
      dateOfBirth: new Date('1990-01-01'),
      gender: 'male',
      country: 'Nigeria',
      city: 'Lagos',
      state: 'Lagos',
      avatarUrl: null,
      timezone: 'Africa/Lagos',
      language: 'en',
      roleSpecificData: null,
      isProfileComplete: true,
      completionPercentage: 100,
      createdAt: new Date(),
      updatedAt: new Date(),
    } as Profile,
  } as User;

  const mockUsersService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findById: jest.fn(),
    updateUser: jest.fn(),
    removeUser: jest.fn(),
    createProfileByUserId: jest.fn(),
    getProfileByUserId: jest.fn(),
    updateProfile: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        {
          provide: UsersService,
          useValue: mockUsersService,
        },
      ],
    }).compile();

    controller = module.get<UsersController>(UsersController);
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const _service = module.get<UsersService>(UsersService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should create a user', async () => {
      const createUserDto = {
        email: 'test@example.com',
        password: 'password123',
        role: Role.USER,
      };

      mockUsersService.create.mockResolvedValue(mockUser);

      const result = await controller.create(createUserDto);

      expect(mockUsersService.create).toHaveBeenCalledWith(createUserDto);
      expect(result).toEqual(mockUser);
    });
  });

  describe('findAll', () => {
    it('should return all users', async () => {
      const users = [mockUser];
      mockUsersService.findAll.mockResolvedValue(users);

      const result = await controller.findAll();

      expect(mockUsersService.findAll).toHaveBeenCalled();
      expect(result).toEqual(users);
    });
  });

  describe('findOne', () => {
    it('should return a user by id', async () => {
      mockUsersService.findById.mockResolvedValue(mockUser);

      const result = await controller.findOne('test-user-id');

      expect(mockUsersService.findById).toHaveBeenCalledWith('test-user-id');
      expect(result).toEqual(mockUser);
    });
  });

  describe('update', () => {
    it('should update a user', async () => {
      const updateUserDto = { email: 'updated@example.com' };
      const updatedUser = { ...mockUser, ...updateUserDto };

      mockUsersService.findById.mockResolvedValue(mockUser);
      mockUsersService.updateUser.mockResolvedValue(updatedUser);

      const result = await controller.update('test-user-id', updateUserDto);

      expect(mockUsersService.findById).toHaveBeenCalledWith('test-user-id');
      expect(mockUsersService.updateUser).toHaveBeenCalledWith(updatedUser);
      expect(result).toEqual(updatedUser);
    });

    it('should throw NotFoundException if user not found', async () => {
      mockUsersService.findById.mockResolvedValue(null);

      await expect(controller.update('nonexistent-id', {})).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('remove', () => {
    it('should remove a user', async () => {
      mockUsersService.findById.mockResolvedValue(mockUser);
      mockUsersService.removeUser.mockResolvedValue(undefined);

      const result = await controller.remove('test-user-id');

      expect(mockUsersService.findById).toHaveBeenCalledWith('test-user-id');
      expect(mockUsersService.removeUser).toHaveBeenCalledWith(mockUser);
      expect(result).toBeUndefined();
    });

    it('should throw NotFoundException if user not found', async () => {
      mockUsersService.findById.mockResolvedValue(null);

      await expect(controller.remove('nonexistent-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('createProfile', () => {
    it('should create a user profile', async () => {
      const updateProfileDto = { bio: 'Test bio', phoneNumber: '+1234567890' };
      const createdProfile = { id: 'profile-id', ...updateProfileDto };

      mockUsersService.createProfileByUserId.mockResolvedValue(createdProfile);

      const result = await controller.createProfile(
        'test-user-id',
        updateProfileDto,
      );

      expect(mockUsersService.createProfileByUserId).toHaveBeenCalledWith(
        'test-user-id',
        updateProfileDto,
      );
      expect(result).toEqual(createdProfile);
    });
  });

  describe('getProfile', () => {
    it('should get a user profile', async () => {
      const profile = { id: 'profile-id', firstName: 'John', lastName: 'Doe' };
      mockUsersService.getProfileByUserId.mockResolvedValue(profile);

      const result = await controller.getProfile('test-user-id');

      expect(mockUsersService.getProfileByUserId).toHaveBeenCalledWith(
        'test-user-id',
      );
      expect(result).toEqual(profile);
    });
  });

  describe('updateProfile', () => {
    it('should update a user profile', async () => {
      const updateProfileDto = { bio: 'Updated bio' };
      const updatedProfile = {
        id: 'profile-id',
        firstName: 'John',
        lastName: 'Doe',
        bio: 'Updated bio',
      };

      mockUsersService.updateProfile.mockResolvedValue(updatedProfile);

      const result = await controller.updateProfile(
        'test-user-id',
        updateProfileDto,
      );

      expect(mockUsersService.updateProfile).toHaveBeenCalledWith(
        'test-user-id',
        updateProfileDto,
      );
      expect(result).toEqual(updatedProfile);
    });
  });
});
