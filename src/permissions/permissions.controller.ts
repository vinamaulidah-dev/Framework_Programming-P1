import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, } from '@nestjs/common';
import { PermissionsService } from './permissions.service.js';
import { CreatePermissionDto } from './dto/create-permission.dto.js';
import { UpdatePermissionDto } from './dto/update-permission.dto.js';

@Controller('permissions')
export class PermissionsController {

    constructor(private readonly permissionsService: PermissionsService) {}

    //menampilkan data
    @Get()
    findAll() {
        return this.permissionsService.findAll();
    }

    //menampilkan satu data berdasarkan ID
    @Get(':id')
    findOne(@Param('id', ParseUUIDPipe) id: string) {
        return this.permissionsService.findOne(id);
    }

    //menyimpan data
    @Post()
    create(@Body() createPermissionDto: CreatePermissionDto) {
        return this.permissionsService.create(createPermissionDto);
    }

    //mengupdate data
    @Patch(':id')
    update(@Param('id', ParseUUIDPipe) id: string, @Body() updatePermissionDto: UpdatePermissionDto) {
        return this.permissionsService.update(id, updatePermissionDto);
    }

    //menghapus data
    @Delete(':id')
    remove(@Param('id', ParseUUIDPipe) id: string) {
        return this.permissionsService.remove(id);
    }
}