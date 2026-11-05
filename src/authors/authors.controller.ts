import { Body, Controller, Delete, Get, Param, Post, Put, } from '@nestjs/common';
import { CreateAuthorDto } from './dto/create-author.dto.js';
import { AuthorsService } from './authors.service.js';

@Controller('authors')
export class AuthorsController {

    constructor(private readonly authorsService: AuthorsService) {}

    //menampilkan data
    @Get()
    findAll() {
        return this.authorsService.findAll();
    }

    //TAMBAHAN: menampilkan satu data berdasarkan ID
    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.authorsService.findOne(id);
    }

    //menyimpan data 
    @Post()
    simpanData(@Body() createAuthorDto: CreateAuthorDto) {
        return this.authorsService.simpanData(createAuthorDto);
    }

    //mengupdate data
    @Put(':id')
    updateData(
        @Param('id') id: string,@Body() createAuthorDto: CreateAuthorDto) {
        return this.authorsService.updateData(id, createAuthorDto);
    }

    //menghapus data
    @Delete(':id')
    hapusdata(@Param('id') id: string) {
        return this.authorsService.deleteData(id);
    }
}