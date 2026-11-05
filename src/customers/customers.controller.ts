import { Body, Controller, Delete, Get, Param, Post, Put, } from '@nestjs/common';
import { CreateCustomerDto } from './dto/create-customers.dto.js';
import { CustomersService } from './customers.service.js';

@Controller('customers')
export class CustomersController {

    constructor(private readonly customersService: CustomersService) {}

    //menampilkan data
    @Get()
    findAll() {
        return this.customersService.findAll();
    }

    //TAMBAHAN: menampilkan satu data berdasarkan ID
    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.customersService.findOne(id);
    }

    //menyimpan data 
    @Post()
    simpanData(@Body() createCustomerDto: CreateCustomerDto) {
        return this.customersService.simpanData(createCustomerDto);
    }

    //mengupdate data
    @Put(':id')
    updateData(
        @Param('id') id: string,@Body() createCustomerDto: CreateCustomerDto) {
        return this.customersService.updateData(id, createCustomerDto);
    }

    //menghapus data
    @Delete(':id')
    hapusdata(@Param('id') id: string) {
        return this.customersService.deleteData(id);
    }
}