import { Body, Controller, Delete, Get, Param, Post, Put, } from '@nestjs/common';
import { CreateCategoryDto } from './dto/create-categories.dto.js';
import { CategoriesService } from './categories.service.js';

@Controller('categories')
export class CategoriesController {

    constructor(private readonly categoriesService: CategoriesService) {}

    //menampilkan data
    @Get()
    findAll() {
        return this.categoriesService.findAll();
    }

    //TAMBAHAN: menampilkan satu data berdasarkan ID
    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.categoriesService.findOne(id);
    }

    //menyimpan data 
    @Post()
    simpanData(@Body() createCategoryDto: CreateCategoryDto) {
        return this.categoriesService.simpanData(createCategoryDto);
    }

    //mengupdate data
    @Put(':id')
    updateData(
        @Param('id') id: string,@Body() createCategoryDto: CreateCategoryDto) {
        return this.categoriesService.updateData(id, createCategoryDto);
    }

    //menghapus data
    @Delete(':id')
    hapusdata(@Param('id') id: string) {
        return this.categoriesService.deleteData(id);
    }
}