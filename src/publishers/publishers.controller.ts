import { Body, Controller, Delete, Get, Param, Post, Put, } from '@nestjs/common';
import { CreatePublisherDto } from './dto/create-publishers.dto.js';
import { PublishersService } from './publishers.service.js';

@Controller('publishers')
export class PublishersController {

    constructor(private readonly publishersService: PublishersService) {}

    //menampilkan data
    @Get()
    findAll() {
        return this.publishersService.findAll();
    }

    //TAMBAHAN: menampilkan satu data berdasarkan ID
    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.publishersService.findOne(id);
    }

    //menyimpan data 
    @Post()
    simpanData(@Body() createPublisherDto: CreatePublisherDto) {
        return this.publishersService.simpanData(createPublisherDto);
    }

    //mengupdate data
    @Put(':id')
    updateData(
        @Param('id') id: string,@Body() createPublisherDto: CreatePublisherDto) {
        return this.publishersService.updateData(id, createPublisherDto);
    }

    //menghapus data
    @Delete(':id')
    hapusdata(@Param('id') id: string) {
        return this.publishersService.deleteData(id);
    }
}