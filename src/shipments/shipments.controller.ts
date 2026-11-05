import { Body, Controller, Delete, Get, Param, Post, Put, } from '@nestjs/common';
import { CreateShipmentDto } from './dto/create-shipments.dto.js';
import { UpdateShipmentDto } from './dto/update-shipments.dto.js';
import { ShipmentsService } from './shipments.service.js';

@Controller('shipments')
export class ShipmentsController {

    constructor(private readonly shipmentsService: ShipmentsService) {}

    //menampilkan data
    @Get()
    findAll() {
        return this.shipmentsService.findAll();
    }

    //TAMBAHAN: menampilkan satu data berdasarkan ID
    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.shipmentsService.findOne(id);
    }

    //menyimpan data 
    @Post()
    simpanData(@Body() createShipmentDto: CreateShipmentDto) {
        return this.shipmentsService.simpanData(createShipmentDto);
    }

    //mengupdate data
    @Put(':id')
    updateData(
        @Param('id') id: string,@Body() updateShipmentDto: UpdateShipmentDto) {
        return this.shipmentsService.updateData(id, updateShipmentDto);
    }

    //menghapus data
    @Delete(':id')
    hapusdata(@Param('id') id: string) {
        return this.shipmentsService.deleteData(id);
    }
}