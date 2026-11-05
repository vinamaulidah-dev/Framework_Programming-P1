import { Body, Controller, Delete, Get, Param, Post, Put, } from '@nestjs/common';
import { CreatePaymentDto } from './dto/create-payments.dto.js';
import { UpdatePaymentDto } from './dto/update-payments.dto.js';
import { PaymentsService } from './payments.service.js';

@Controller('payments')
export class PaymentsController {

    constructor(private readonly paymentsService: PaymentsService) {}

    //menampilkan data
    @Get()
    findAll() {
        return this.paymentsService.findAll();
    }

    //TAMBAHAN: menampilkan satu data berdasarkan ID
    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.paymentsService.findOne(id);
    }

    //menyimpan data 
    @Post()
    simpanData(@Body() createPaymentDto: CreatePaymentDto) {
        return this.paymentsService.simpanData(createPaymentDto);
    }

    //mengupdate data
    @Put(':id')
    updateData(
        @Param('id') id: string,@Body() updatePaymentDto: UpdatePaymentDto) {
        return this.paymentsService.updateData(id, updatePaymentDto);
    }

    //menghapus data
    @Delete(':id')
    hapusdata(@Param('id') id: string) {
        return this.paymentsService.deleteData(id);
    }
}