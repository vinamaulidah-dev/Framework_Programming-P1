import { Body, Controller, Delete, Param, ParseUUIDPipe, Post } from '@nestjs/common';
import { UsersService } from './users.service.js';
import { AssignRoleDto } from '../roles/dto/assign-role.dto.js';

@Controller('users')
export class UsersController {

    constructor(private readonly usersService: UsersService) {}

    //memberikan role kepada user
    @Post(':id/roles')
    assignRole(
        @Param('id', ParseUUIDPipe) id: string,
        @Body() assignRoleDto: AssignRoleDto) {
        return this.usersService.assignRole(id, assignRoleDto.roleId);
    }

    //mencabut role dari user
    @Delete(':id/roles/:roleId')
    revokeRole(
        @Param('id', ParseUUIDPipe) id: string,
        @Param('roleId', ParseUUIDPipe) roleId: string) {
        return this.usersService.revokeRole(id, roleId);
    }
}