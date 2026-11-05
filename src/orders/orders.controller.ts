import { Body, Controller, Delete, Get, Param, Post, Put, } from '@nestjs/common';
import { CreateOrderDto } from './dto/create-orders.dto.js';
import { UpdateOrderDto } from './dto/update-orders.dto.js';
import { OrdersService } from './orders.service.js';

@Controller('orders')
export class OrdersController {

    constructor(private readonly ordersService: OrdersService) {}

    //menampilkan data
    @Get()
    findAll() {
        return this.ordersService.findAll();
    }

    //TAMBAHAN: menampilkan satu data berdasarkan ID
    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.ordersService.findOne(id);
    }

    //menyimpan data 
    @Post()
    simpanData(@Body() createOrderDto: CreateOrderDto) {
        return this.ordersService.simpanData(createOrderDto);
    }

    //mengupdate data
    @Put(':id')
    updateData(
        @Param('id') id: string,@Body() updateOrderDto: UpdateOrderDto) {
        return this.ordersService.updateData(id, updateOrderDto);
    }

    //menghapus data
    @Delete(':id')
    hapusdata(@Param('id') id: string) {
        return this.ordersService.deleteData(id);
    }
}