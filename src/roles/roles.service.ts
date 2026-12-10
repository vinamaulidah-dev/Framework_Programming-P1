import {
    ConflictException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Role } from './entities/roles.entity.js';
import { UserRole } from './entities/user_roles.entity.js';
import { Permission } from '../permissions/entities/permissions.entity.js';
import { RolePermission } from '../permissions/entities/role_permissions.entity.js';
import { User } from '../auth/entities/user.entity.js';
import { CreateRoleDto } from './dto/create-role.dto.js';
import { UpdateRoleDto } from './dto/update-role.dto.js';

@Injectable()
export class RolesService {
    constructor(
        @InjectRepository(Role)
        private readonly roleRepository: Repository<Role>,

        @InjectRepository(Permission)
        private readonly permissionRepository: Repository<Permission>,

        @InjectRepository(RolePermission)
        private readonly rolePermissionRepository: Repository<RolePermission>,

        @InjectRepository(User)
        private readonly userRepository: Repository<User>,

        @InjectRepository(UserRole)
        private readonly userRoleRepository: Repository<UserRole>,
    ) {}

    findAll() {
        return this.roleRepository.find({
            relations: { rolePermissions: { permission: true } },
        });
    }

    async create(data: CreateRoleDto) {
        const existing = await this.roleRepository.findOne({
            where: { name: data.name },
        });

        if (existing) {
            throw new ConflictException('Role sudah tersedia');
        }

        const role = this.roleRepository.create(data);

        return this.roleRepository.save(role);
    }

    async update(id: string, data: UpdateRoleDto) {
        const role = await this.roleRepository.findOne({
            where: { id },
        });

        if (!role) {
            throw new NotFoundException('Role tidak ditemukan');
        }

        if (data.name && data.name !== role.name) {
            const existing = await this.roleRepository.findOne({
                where: { name: data.name },
            });

            if (existing) {
                throw new ConflictException('Role sudah tersedia');
            }
        }

        Object.assign(role, data);

        return this.roleRepository.save(role);
    }

    async remove(id: string) {
        const role = await this.roleRepository.findOne({
            where: { id },
        });

        if (!role) {
            throw new NotFoundException('Role tidak ditemukan');
        }

        const used = await this.userRoleRepository.findOne({
            where: { roleId: id },
        });

        if (used) {
            throw new ConflictException('Role masih dipakai oleh user');
        }

        // hapus relasi permission milik role ini, lalu soft delete rolenya
        await this.rolePermissionRepository.delete({ roleId: id });
        await this.roleRepository.softRemove(role);

        return { message: 'Role berhasil dihapus' };
    }

    async assignPermission(
        roleId: string,
        permissionId: string,
    ) {
        const role = await this.roleRepository.findOne({
            where: { id: roleId },
        });

        if (!role) {
            throw new NotFoundException('Role tidak ditemukan');
        }

        const permission = await this.permissionRepository.findOne({
            where: { id: permissionId },
        });

        if (!permission) {
            throw new NotFoundException('Permission tidak ditemukan');
        }

        const existing = await this.rolePermissionRepository.findOne({
            where: { roleId, permissionId },
        });

        if (existing) {
            return existing;
        }

        const relation = this.rolePermissionRepository.create({
            roleId,
            permissionId,
        });

        return this.rolePermissionRepository.save(relation);
    }

    async removePermission(
        roleId: string,
        permissionId: string,
    ) {
        const relation = await this.rolePermissionRepository.findOne({
            where: { roleId, permissionId },
        });

        if (!relation) {
            throw new NotFoundException('Role tidak memiliki permission tersebut');
        }

        await this.rolePermissionRepository.remove(relation);

        return { message: 'Permission berhasil dicabut dari role' };
    }

    async assignRole(
        userId: string,
        roleId: string,
    ) {
        const user = await this.userRepository.findOne({
            where: { id: userId },
        });

        if (!user) {
            throw new NotFoundException('User tidak ditemukan');
        }

        const role = await this.roleRepository.findOne({
            where: { id: roleId },
        });

        if (!role) {
            throw new NotFoundException('Role tidak ditemukan');
        }

        const existing = await this.userRoleRepository.findOne({
            where: { userId, roleId },
        });

        if (existing) {
            return existing;
        }

        const relation = this.userRoleRepository.create({
            userId,
            roleId,
        });

        return this.userRoleRepository.save(relation);
    }

    async removeRole(
        userId: string,
        roleId: string,
    ) {
        const relation = await this.userRoleRepository.findOne({
            where: { userId, roleId },
        });

        if (!relation) {
            throw new NotFoundException('User tidak memiliki role tersebut');
        }

        await this.userRoleRepository.remove(relation);

        return { message: 'Role berhasil dicabut dari user' };
    }
}