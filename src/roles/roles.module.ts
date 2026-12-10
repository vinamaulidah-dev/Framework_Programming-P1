import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RolesController } from './roles.controller.js';
import { RolesService } from './roles.service.js';
import { Role } from './entities/roles.entity.js';
import { UserRole } from './entities/user_roles.entity.js';
import { Permission } from '../permissions/entities/permissions.entity.js';
import { RolePermission } from '../permissions/entities/role_permissions.entity.js';
import { User } from '../auth/entities/user.entity.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([Role, UserRole, Permission, RolePermission, User]),
  ],
  controllers: [RolesController],
  providers: [RolesService],
  exports: [RolesService, TypeOrmModule],
})
export class RolesModule {}