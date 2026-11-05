import { Body, Controller, Delete, Get, Param, Post, Put, } from '@nestjs/common';
import { CreateCustomerAddressDto } from './dto/create-customer_addresses.dto.js';
import { CustomerAddressesService } from './customer_addresses.service.js';

@Controller('customer-addresses')
export class CustomerAddressesController {

    constructor(private readonly customerAddressesService: CustomerAddressesService) {}

    //menampilkan data
    @Get()
    findAll() {
        return this.customerAddressesService.findAll();
    }

    //TAMBAHAN: menampilkan satu data berdasarkan ID
    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.customerAddressesService.findOne(id);
    }

    //menyimpan data 
    @Post()
    simpanData(@Body() createCustomerAddressDto: CreateCustomerAddressDto) {
        return this.customerAddressesService.simpanData(createCustomerAddressDto);
    }

    //mengupdate data
    @Put(':id')
    updateData(
        @Param('id') id: string,@Body() createCustomerAddressDto: CreateCustomerAddressDto) {
        return this.customerAddressesService.updateData(id, createCustomerAddressDto);
    }

    //menghapus data
    @Delete(':id')
    hapusdata(@Param('id') id: string) {
        return this.customerAddressesService.deleteData(id);
    }
}