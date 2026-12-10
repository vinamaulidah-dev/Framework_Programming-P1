import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../auth/entities/user.entity.js';
import { Role } from '../roles/entities/roles.entity.js';
import { UserRole } from '../roles/entities/user_roles.entity.js';

@Injectable()
export class UsersService {
    //fungsi untuk akses ke database
    constructor(
        @InjectRepository(User)
        private readonly userRepository: Repository<User>,
        @InjectRepository(Role)
        private readonly roleRepository: Repository<Role>,
        @InjectRepository(UserRole)
        private readonly userRoleRepository: Repository<UserRole>
    ){}

    //memberikan role kepada user
    async assignRole(userId: string, roleId: string): Promise<{ userId: string, roleId: string }>{
        const user = await this.userRepository.findOne({ where: { id: userId } })
        if(!user){
            throw new NotFoundException('User tidak ditemukan')
        }

        const role = await this.roleRepository.findOne({ where: { id: roleId } })
        if(!role){
            throw new NotFoundException('Role tidak ditemukan')
        }

        //jika sudah dimiliki, kembalikan relasi yang lama
        const existing = await this.userRoleRepository.findOne({ where: { userId, roleId } })
        if(existing){
            return { userId: existing.userId, roleId: existing.roleId }
        }

        const relation = this.userRoleRepository.create({ userId, roleId })
        const saved = await this.userRoleRepository.save(relation)

        return { userId: saved.userId, roleId: saved.roleId }
    }

    //mencabut role dari user
    async revokeRole(userId: string, roleId: string): Promise<{ message: string }>{
        const existing = await this.userRoleRepository.findOne({ where: { userId, roleId } })
        if(!existing){
            throw new NotFoundException('User tidak memiliki role tersebut')
        }

        await this.userRoleRepository.remove(existing)

        return { message: 'Role berhasil dicabut dari user' }
    }
}