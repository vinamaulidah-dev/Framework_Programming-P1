import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import { Permission } from './entities/permissions.entity.js';
import { RolePermission } from './entities/role_permissions.entity.js';
import { CreatePermissionDto } from './dto/create-permission.dto.js';
import { UpdatePermissionDto } from './dto/update-permission.dto.js';

@Injectable()
export class PermissionsService {
    //fungsi untuk akses ke database
    constructor(
        @InjectRepository(Permission)
        private readonly permissionRepository: Repository<Permission>,
        @InjectRepository(RolePermission)
        private readonly rolePermissionRepository: Repository<RolePermission>
    ){}

    //membuat permission baru
    async create(createPermissionDto: CreatePermissionDto): Promise<Permission> {
        //permission tanpa kondisi tidak boleh kembar
        if(!createPermissionDto.conditions){
            const sudahAda = await this.permissionRepository.existsBy({
                action: createPermissionDto.action,
                subject: createPermissionDto.subject,
                inverted: createPermissionDto.inverted ?? false,
                conditions: IsNull()
            })
            if(sudahAda){
                throw new ConflictException('Permission sudah tersedia')
            }
        }

        const permission = this.permissionRepository.create(createPermissionDto)

        return await this.permissionRepository.save(permission)
    }

    //menampilkan semua permission
    async findAll(): Promise<Permission[]> {
        return await this.permissionRepository.find({
            order: { subject: 'ASC', action: 'ASC' }
        })
    }

    //menampilkan satu permission berdasarkan id
    async findOne(id: string): Promise<Permission> {
        const permission = await this.permissionRepository.findOneBy({ id })

        if(!permission){
            throw new NotFoundException('Permission tidak ditemukan')
        }
        return permission
    }

    //mengubah permission
    async update(id: string, updatePermissionDto: UpdatePermissionDto): Promise<Permission> {
        const permission = await this.findOne(id)

        const updatedPermission = this.permissionRepository.merge(permission, updatePermissionDto)

        return await this.permissionRepository.save(updatedPermission)
    }

    //menghapus permission
    async remove(id: string): Promise<{message: string, deletedId: string}> {
        const permission = await this.findOne(id)

        //permission yang masih dipakai role tidak boleh dihapus
        const dipakai = await this.rolePermissionRepository.countBy({ permissionId: id })
        if(dipakai > 0){
            throw new ConflictException('Permission masih dipakai oleh role')
        }

        await this.permissionRepository.remove(permission)

        return {
            message: 'Permission berhasil dihapus',
            deletedId: id
        }
    }
}