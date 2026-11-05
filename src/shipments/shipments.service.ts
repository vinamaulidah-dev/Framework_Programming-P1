import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Shipment } from './entities/shipments.entity.js';
import { CreateShipmentDto } from './dto/create-shipments.dto.js';
import { UpdateShipmentDto } from './dto/update-shipments.dto.js';
import { Order } from '../orders/entities/orders.entity.js';

//urutan status pengiriman yang diperbolehkan
const ALUR_STATUS: Record<string, string> = {
    pending: 'shipped',
    shipped: 'delivered'
}

@Injectable()
export class ShipmentsService {
    //fungsi untuk akses ke database
    constructor(
        @InjectRepository(Shipment)
        private readonly shipmentRepository: Repository<Shipment>,
        @InjectRepository(Order)
        private readonly orderRepository: Repository<Order>,
        private readonly dataSource: DataSource
    ){}

    //logic untuk mendapatkan semua pengiriman beserta ordernya
    async findAll(): Promise<Shipment[]> {
        return await this.shipmentRepository.find({
            relations: { order: true }
        })
    }

    //simpan data (buat pengiriman untuk order yang sudah dibayar)
    async simpanData(createShipmentDto: CreateShipmentDto): Promise<Shipment>{
        const { orderId, courier, trackingNumber } = createShipmentDto

        //pastikan order ada
        const order = await this.orderRepository.findOneBy({ id: orderId })
        if(!order){
            throw new NotFoundException(`Order ${orderId} tidak ditemukan`)
        }
        if(order.status !== 'paid'){
            throw new BadRequestException(`Order berstatus ${order.status}, hanya order paid yang bisa dikirim`)
        }

        //satu order hanya satu pengiriman
        const sudahAda = await this.shipmentRepository.existsBy({ orderId })
        if(sudahAda){
            throw new ConflictException('Order ini sudah punya data pengiriman')
        }

        const saved = await this.dataSource.transaction(async (manager) => {
            const newShipment = manager.create(Shipment, {
                orderId,
                courier,
                trackingNumber: trackingNumber ?? null,
                status: 'pending'
            })
            const shipment = await manager.save(newShipment)

            //order masuk tahap diproses
            await manager.update(Order, orderId, { status: 'processing' })

            return shipment
        })

        return await this.findOne(saved.id)
    }

    //menampilkan data berdasarkan id
    async findOne(id: string): Promise<Shipment>{
        const shipment = await this.shipmentRepository.findOne({
            where: { id },
            relations: { order: true }
        })

        //jika tidak ada
        if(!shipment){
            throw new NotFoundException(`Pengiriman ${id} tidak ditemukan`)
        }
        //jika data pengiriman ditemukan
        return shipment
    }

    //update data (kurir, resi, dan status)
    async updateData(id: string, updateShipmentDto: UpdateShipmentDto): Promise<Shipment>{
        const shipment = await this.findOne(id)

        if(shipment.status === 'delivered'){
            throw new BadRequestException('Pesanan sudah diterima, data tidak bisa diubah')
        }

        const { courier, trackingNumber, status } = updateShipmentDto

        //status hanya boleh maju: pending -> shipped -> delivered
        if(status && status !== shipment.status && ALUR_STATUS[shipment.status] !== status){
            throw new BadRequestException(`Status ${shipment.status} hanya bisa diubah ke ${ALUR_STATUS[shipment.status]}`)
        }

        await this.dataSource.transaction(async (manager) => {
            const perubahan: Partial<Shipment> = {}
            if(courier) perubahan.courier = courier
            if(trackingNumber) perubahan.trackingNumber = trackingNumber

            if(status && status !== shipment.status){
                perubahan.status = status

                //dikirim: isi shippedAt dan order jadi shipped
                if(status === 'shipped'){
                    perubahan.shippedAt = new Date()
                    await manager.update(Order, shipment.orderId, { status: 'shipped' })
                }

                //diterima: isi deliveredAt dan order jadi completed
                if(status === 'delivered'){
                    perubahan.deliveredAt = new Date()
                    await manager.update(Order, shipment.orderId, { status: 'completed' })
                }
            }

            if(Object.keys(perubahan).length > 0){
                await manager.update(Shipment, id, perubahan)
            }
        })

        return await this.findOne(id)
    }

    //menghapus data (hanya yang belum dikirim)
    async deleteData(id: string): Promise<{message: string, deletedId: string}>{
        const shipment = await this.findOne(id)

        if(shipment.status !== 'pending'){
            throw new BadRequestException('Pengiriman yang sudah berjalan tidak boleh dihapus')
        }

        await this.dataSource.transaction(async (manager) => {
            await manager.remove(shipment)

            //order kembali ke status paid supaya bisa dibuatkan pengiriman lagi
            await manager.update(Order, shipment.orderId, { status: 'paid' })
        })

        return {
            message: `Pengiriman ${id} berhasil dihapus`,
            deletedId: id
        }
    }
}