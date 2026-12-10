import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, } from '@nestjs/common';
import { RolesService } from './roles.service.js';
import { CreateRoleDto } from './dto/create-role.dto.js';
import { UpdateRoleDto } from './dto/update-role.dto.js';
import { AssignPermissionDto } from './dto/assign-permission.dto.js';

@Controller('roles')
export class RolesController {

    constructor(private readonly rolesService: RolesService) {}

    //menampilkan data
    @Get()
    findAll() {
        return this.rolesService.findAll();
    }

    //menyimpan data
    @Post()
    create(@Body() createRoleDto: CreateRoleDto) {
        return this.rolesService.create(createRoleDto);
    }

    //mengupdate data
    @Patch(':id')
    update(@Param('id', ParseUUIDPipe) id: string, @Body() updateRoleDto: UpdateRoleDto) {
        return this.rolesService.update(id, updateRoleDto);
    }

    //menghapus data
    @Delete(':id')
    remove(@Param('id', ParseUUIDPipe) id: string) {
        return this.rolesService.remove(id);
    }

    //menambahkan permission ke role
    @Post(':id/permissions')
    assignPermission(
        @Param('id', ParseUUIDPipe) id: string,
        @Body() assignPermissionDto: AssignPermissionDto) {
        return this.rolesService.assignPermission(id, assignPermissionDto.permissionId);
    }
}