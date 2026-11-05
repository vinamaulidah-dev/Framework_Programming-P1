import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, EntityManager, Repository } from 'typeorm';
import { OrderItem } from './entities/order_items.entity.js';
import { CreateOrderItemDto } from './dto/create-order_items.dto.js';
import { Order } from '../orders/entities/orders.entity.js';
import { Book } from '../books/entities/book.entity.js';

@Injectable()
export class OrderItemsService {
    //fungsi untuk akses ke database
    constructor(
        @InjectRepository(OrderItem)
        private readonly orderItemRepository: Repository<OrderItem>,
        private readonly dataSource: DataSource
    ){}

    //hitung ulang total order dari jumlah subtotal semua item
    private async hitungUlangTotal(manager: EntityManager, orderId: string): Promise<void> {
        const hasil = await manager
            .createQueryBuilder(OrderItem, 'item')
            .select('COALESCE(SUM(item.subtotal), 0)', 'total')
            .where('item.orderId = :orderId', { orderId })
            .getRawOne()

        await manager.update(Order, orderId, { totalAmount: Number(hasil.total) })
    }

    //pastikan order masih pending (item hanya boleh diubah sebelum dibayar)
    private async cekOrderPending(manager: EntityManager, orderId: string): Promise<void> {
        const order = await manager.findOneBy(Order, { id: orderId })
        if(!order){
            throw new NotFoundException(`Order ${orderId} tidak ditemukan`)
        }
        if(order.status !== 'pending'){
            throw new BadRequestException(`Order berstatus ${order.status}, item tidak bisa diubah`)
        }
    }

    //logic untuk mendapatkan semua item beserta order dan bukunya
    async findAll(): Promise<OrderItem[]> {
        return await this.orderItemRepository.find({
            relations: { order: true, book: true }
        })
    }

    //menampilkan semua item dalam satu order
    async findByOrder(orderId: string): Promise<OrderItem[]> {
        return await this.orderItemRepository.find({
            where: { orderId },
            relations: { book: true }
        })
    }

    //simpan data (tambah buku ke order, harga diambil dari buku)
    async simpanData(createOrderItemDto: CreateOrderItemDto): Promise<OrderItem>{
        const { orderId, bookId, quantity } = createOrderItemDto

        if(!quantity || quantity < 1){
            throw new BadRequestException('Quantity minimal 1')
        }

        const saved = await this.dataSource.transaction(async (manager) => {
            await this.cekOrderPending(manager, orderId)

            //kunci data buku supaya stok tidak balapan
            const book = await manager.findOne(Book, {
                where: { id: bookId },
                lock: { mode: 'pessimistic_write' }
            })
            if(!book){
                throw new NotFoundException(`Buku ${bookId} tidak ditemukan`)
            }

            //satu buku hanya boleh satu baris per order
            const sudahAda = await manager.existsBy(OrderItem, { orderId, bookId })
            if(sudahAda){
                throw new ConflictException('Buku sudah ada di order ini, ubah quantity saja')
            }

            if(!book.isAvailable || book.stock < quantity){
                throw new BadRequestException(`Stok buku "${book.title}" tidak cukup`)
            }

            //snapshot harga saat transaksi
            const price = Number(book.price)
            const item = await manager.save(
                manager.create(OrderItem, { orderId, bookId, quantity, price, subtotal: price * quantity })
            )

            //kurangi stok
            book.stock -= quantity
            book.isAvailable = book.stock > 0
            await manager.save(book)

            await this.hitungUlangTotal(manager, orderId)
            return item
        })

        return await this.findOne(saved.id)
    }

    //menampilkan data berdasarkan id
    async findOne(id: string): Promise<OrderItem>{
        const item = await this.orderItemRepository.findOne({
            where: { id },
            relations: { order: true, book: true }
        })

        //jika tidak ada
        if(!item){
            throw new NotFoundException(`Order item ${id} tidak ditemukan`)
        }
        //jika data item ditemukan
        return item
    }

    //update data (hanya quantity yang boleh diubah)
    async updateData(id: string, updateOrderItemDto: Partial<CreateOrderItemDto>): Promise<OrderItem>{
        const quantityBaru = updateOrderItemDto.quantity
        if(!quantityBaru || quantityBaru < 1){
            throw new BadRequestException('Quantity minimal 1')
        }

        await this.dataSource.transaction(async (manager) => {
            const item = await manager.findOneBy(OrderItem, { id })
            if(!item){
                throw new NotFoundException(`Order item ${id} tidak ditemukan`)
            }
            await this.cekOrderPending(manager, item.orderId)

            const book = await manager.findOne(Book, {
                where: { id: item.bookId },
                lock: { mode: 'pessimistic_write' }
            })
            if(!book){
                throw new NotFoundException(`Buku ${item.bookId} tidak ditemukan`)
            }

            //selisih quantity: positif = ambil stok lagi, negatif = stok dikembalikan
            const selisih = quantityBaru - item.quantity
            if(selisih > 0 && book.stock < selisih){
                throw new BadRequestException(`Stok buku "${book.title}" tidak cukup`)
            }

            book.stock -= selisih
            book.isAvailable = book.stock > 0
            await manager.save(book)

            item.quantity = quantityBaru
            item.subtotal = Number(item.price) * quantityBaru
            await manager.save(item)

            await this.hitungUlangTotal(manager, item.orderId)
        })

        return await this.findOne(id)
    }

    //menghapus data (stok dikembalikan)
    async deleteData(id: string): Promise<{message: string, deletedId: string}>{
        await this.dataSource.transaction(async (manager) => {
            const item = await manager.findOneBy(OrderItem, { id })
            if(!item){
                throw new NotFoundException(`Order item ${id} tidak ditemukan`)
            }
            await this.cekOrderPending(manager, item.orderId)

            const book = await manager.findOne(Book, {
                where: { id: item.bookId },
                lock: { mode: 'pessimistic_write' }
            })
            if(book){
                book.stock += item.quantity
                book.isAvailable = true
                await manager.save(book)
            }

            await manager.remove(item)
            await this.hitungUlangTotal(manager, item.orderId)
        })

        return {
            message: `Order item ${id} berhasil dihapus`,
            deletedId: id
        }
    }
}