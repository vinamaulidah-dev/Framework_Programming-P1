import { Body, Controller, Delete, Get, Param, Post, Put, } from '@nestjs/common';
import { CreateOrderItemDto } from './dto/create-order_items.dto.js';
import { OrderItemsService } from './order_items.service.js';

@Controller('order-items')
export class OrderItemsController {

    constructor(private readonly orderItemsService: OrderItemsService) {}

    //menampilkan data
    @Get()
    findAll() {
        return this.orderItemsService.findAll();
    }

    //TAMBAHAN: menampilkan satu data berdasarkan ID
    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.orderItemsService.findOne(id);
    }

    //menyimpan data 
    @Post()
    simpanData(@Body() createOrderItemDto: CreateOrderItemDto) {
        return this.orderItemsService.simpanData(createOrderItemDto);
    }

    //mengupdate data
    @Put(':id')
    updateData(
        @Param('id') id: string,@Body() createOrderItemDto: CreateOrderItemDto) {
        return this.orderItemsService.updateData(id, createOrderItemDto);
    }

    //menghapus data
    @Delete(':id')
    hapusdata(@Param('id') id: string) {
        return this.orderItemsService.deleteData(id);
    }
}