import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { User } from './entities/user.entity';
import { Profile } from './entities/profile.entity';
import { AreaOfSpecialization } from './entities/area-of-specialization.entity';
import { AreasOfSpecializationService } from './areas-of-specialization.service';
import { PublicUsersController } from './public-users.controller';

@Module({
  imports: [TypeOrmModule.forFeature([User, Profile, AreaOfSpecialization])],
  controllers: [UsersController, PublicUsersController],
  providers: [UsersService, AreasOfSpecializationService],
  exports: [UsersService, AreasOfSpecializationService],
})
export class UsersModule {}
