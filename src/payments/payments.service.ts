import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Payment } from './entities/payments.entity.js';
import { CreatePaymentDto } from './dto/create-payments.dto.js';
import { UpdatePaymentDto } from './dto/update-payments.dto.js';
import { Order } from '../orders/entities/orders.entity.js';

const STATUS_PAYMENT = ['pending', 'paid', 'failed']

@Injectable()
export class PaymentsService {
    //fungsi untuk akses ke database
    constructor(
        @InjectRepository(Payment)
        private readonly paymentRepository: Repository<Payment>,
        @InjectRepository(Order)
        private readonly orderRepository: Repository<Order>,
        private readonly dataSource: DataSource
    ){}

    //logic untuk mendapatkan semua pembayaran beserta ordernya
    async findAll(): Promise<Payment[]> {
        return await this.paymentRepository.find({
            relations: { order: true },
            order: { createdAt: 'DESC' }
        })
    }

    //simpan data
    async simpanData(createPaymentDto: CreatePaymentDto): Promise<Payment>{
        const { orderId, paymentMethod, amount } = createPaymentDto

        //pastikan order ada
        const order = await this.orderRepository.findOneBy({ id: orderId })
        if(!order){
            throw new NotFoundException(`Order ${orderId} tidak ditemukan`)
        }
        if(order.status !== 'pending'){
            throw new BadRequestException(`Order berstatus ${order.status}, tidak bisa dibayar`)
        }

        //satu order hanya satu pembayaran
        const sudahAda = await this.paymentRepository.existsBy({ orderId })
        if(sudahAda){
            throw new ConflictException('Order ini sudah punya data pembayaran')
        }

        //jumlah bayar harus sama dengan total order
        if(Number(amount) !== Number(order.totalAmount)){
            throw new BadRequestException(`Jumlah pembayaran harus ${order.totalAmount}`)
        }

        const newPayment = this.paymentRepository.create({
            orderId,
            paymentMethod,
            amount,
            status: 'pending'
        });

        return await this.paymentRepository.save(newPayment);
    }

    //menampilkan data berdasarkan id
    async findOne(id: string): Promise<Payment>{
        const payment = await this.paymentRepository.findOne({
            where: { id },
            relations: { order: true }
        })

        //jika tidak ada
        if(!payment){
            throw new NotFoundException(`Pembayaran ${id} tidak ditemukan`)
        }
        //jika data pembayaran ditemukan
        return payment
    }

    //update data (metode bayar dan status)
    async updateData(id: string, updatePaymentDto: UpdatePaymentDto): Promise<Payment>{
        const payment = await this.findOne(id)

        if(payment.status === 'paid'){
            throw new BadRequestException('Pembayaran sudah lunas, tidak bisa diubah')
        }

        const { paymentMethod, status } = updatePaymentDto

        if(status && !STATUS_PAYMENT.includes(status)){
            throw new BadRequestException(`Status harus salah satu dari: ${STATUS_PAYMENT.join(', ')}`)
        }

        await this.dataSource.transaction(async (manager) => {
            const perubahan: Partial<Payment> = {}
            if(paymentMethod) perubahan.paymentMethod = paymentMethod

            if(status){
                perubahan.status = status

                //pembayaran berhasil: isi paidAt dan ubah status order jadi paid
                if(status === 'paid'){
                    if(payment.order.status !== 'pending'){
                        throw new BadRequestException(`Order berstatus ${payment.order.status}, tidak bisa dibayar`)
                    }
                    perubahan.paidAt = new Date()
                    await manager.update(Order, payment.orderId, { status: 'paid' })
                }
            }

            if(Object.keys(perubahan).length > 0){
                await manager.update(Payment, id, perubahan)
            }
        })

        return await this.findOne(id)
    }

    //menghapus data (pembayaran lunas tidak boleh dihapus)
    async deleteData(id: string): Promise<{message: string, deletedId: string}>{
        const payment = await this.findOne(id)

        if(payment.status === 'paid'){
            throw new BadRequestException('Pembayaran lunas tidak boleh dihapus')
        }

        await this.paymentRepository.remove(payment)

        return {
            message: `Pembayaran ${id} berhasil dihapus`,
            deletedId: id
        }
    }
}