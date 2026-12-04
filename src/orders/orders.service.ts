import {
    BadRequestException,
    ConflictException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Order } from './entities/orders.entity.js';
import { CreateOrderDto } from './dto/create-orders.dto.js';
import { UpdateOrderDto } from './dto/update-orders.dto.js';
import { OrderItem } from '../order_items/entities/order_items.entity.js';
import { Customer } from '../customers/entities/customers.entity.js';
import { Book } from '../books/entities/book.entity.js';

const STATUS_ORDER = ['pending', 'paid', 'processing', 'shipped', 'completed', 'cancelled']

@Injectable()
export class OrdersService {
    //fungsi untuk akses ke database
    constructor(
        @InjectRepository(Order)
        private readonly orderRepository: Repository<Order>,
        private readonly dataSource: DataSource
    ){}

    private readonly relasi = {
        customer: true,
        items: { book: true },
        payment: true,
        shipment: true
    }

    //logic untuk mendapatkan semua order
    async findAll(): Promise<Order[]> {
        return await this.orderRepository.find({
            relations: this.relasi,
            order: { createdAt: 'DESC' }
        })
    }

    //menampilkan semua order milik satu pelanggan
    async findByCustomer(customerId: string): Promise<Order[]> {
        return await this.orderRepository.find({
            where: { customerId },
            relations: this.relasi,
            order: { createdAt: 'DESC' }
        })
    }

    //simpan data (buat order sekaligus item-nya, stok berkurang)
    async simpanData(createOrderDto: CreateOrderDto): Promise<Order>{
        const {
            customerId,
            orderNumber,
            shippingRecipientName,
            shippingPhone,
            shippingAddress,
            shippingCity,
            shippingPostalCode,
            items,
        } = createOrderDto

        if(!items || items.length === 0){
            throw new BadRequestException('Item pesanan tidak boleh kosong')
        }
        if(new Set(items.map((i) => i.bookId)).size !== items.length){
            throw new BadRequestException('Ada buku yang dobel, gabungkan quantity-nya')
        }

        const saved = await this.dataSource.transaction(async (manager) => {
            const customer = await manager.findOneBy(Customer, { id: customerId })
            if(!customer){
                throw new NotFoundException(`Pelanggan ${customerId} tidak ditemukan`)
            }

            //nomor order harus unik
            const sudahAda = await manager.findOneBy(Order, { orderNumber })
            if(sudahAda){
                throw new ConflictException(`Nomor order ${orderNumber} sudah dipakai`)
            }

            let total = 0
            const orderItems: OrderItem[] = []

            //urutkan berdasarkan bookId supaya kunci row konsisten (hindari deadlock)
            const urut = [...items].sort((a, b) => a.bookId.localeCompare(b.bookId))

            for(const i of urut){
                if(!i.quantity || i.quantity < 1){
                    throw new BadRequestException('Quantity minimal 1')
                }

                const book = await manager.findOne(Book, {
                    where: { id: i.bookId },
                    lock: { mode: 'pessimistic_write' }
                })
                if(!book){
                    throw new NotFoundException(`Buku ${i.bookId} tidak ditemukan`)
                }
                if(!book.isAvailable || book.stock < i.quantity){
                    throw new BadRequestException(`Stok buku "${book.title}" tidak cukup`)
                }

                //snapshot harga saat transaksi (diambil dari tabel books, bukan dari request)
                const price = Number(book.price)
                const subtotal = price * i.quantity
                total += subtotal

                //kurangi stok
                book.stock -= i.quantity
                book.isAvailable = book.stock > 0
                await manager.save(book)

                orderItems.push(manager.create(OrderItem, { bookId: book.id, quantity: i.quantity, price, subtotal }))
            }

            const order = await manager.save(
                manager.create(Order, {
                    customerId,
                    orderNumber,
                    status: 'pending',
                    totalAmount: total,
                    shippingRecipientName,
                    shippingPhone,
                    shippingAddress,
                    shippingCity,
                    shippingPostalCode,
                })
            )

            for(const item of orderItems){
                item.orderId = order.id
            }
            await manager.save(orderItems)

            return order
        })

        return await this.findOne(saved.id)
    }

    //menampilkan data berdasarkan id
    async findOne(id: string): Promise<Order>{
        const order = await this.orderRepository.findOne({
            where: { id },
            relations: this.relasi
        })

        //jika tidak ada
        if(!order){
            throw new NotFoundException(`Order ${id} tidak ditemukan`)
        }
        //jika data order ditemukan
        return order
    }

    //update data (yang bisa diubah hanya status)
    async updateData(id: string, updateOrderDto: UpdateOrderDto): Promise<Order>{
        if(!STATUS_ORDER.includes(updateOrderDto.status)){
            throw new BadRequestException(`Status harus salah satu dari: ${STATUS_ORDER.join(', ')}`)
        }

        const order = await this.findOne(id)

        if(['completed', 'cancelled'].includes(order.status)){
            throw new BadRequestException(`Order sudah ${order.status}, status tidak bisa diubah`)
        }

        //pembatalan harus mengembalikan stok
        if(updateOrderDto.status === 'cancelled'){
            return await this.batalkan(id)
        }

        await this.orderRepository.update(id, { status: updateOrderDto.status })

        return await this.findOne(id)
    }

    //batalkan order dan kembalikan stok
    async batalkan(id: string): Promise<Order>{
        const order = await this.findOne(id)

        if(['shipped', 'completed', 'cancelled'].includes(order.status)){
            throw new BadRequestException(`Order berstatus ${order.status} tidak bisa dibatalkan`)
        }

        await this.dataSource.transaction(async (manager) => {
            for(const item of order.items){
                const book = await manager.findOne(Book, {
                    where: { id: item.bookId },
                    lock: { mode: 'pessimistic_write' }
                })
                if(book){
                    book.stock += item.quantity
                    book.isAvailable = true
                    await manager.save(book)
                }
            }
            await manager.update(Order, id, { status: 'cancelled' })
        })

        return await this.findOne(id)
    }

    //menghapus data (hanya order yang sudah dibatalkan)
    async deleteData(id: string): Promise<{message: string, deletedId: string}>{
        const order = await this.findOne(id)

        if(order.status !== 'cancelled'){
            throw new BadRequestException('Hanya order berstatus cancelled yang boleh dihapus')
        }

        await this.orderRepository.delete(id)

        return {
            message: `Order ${id} berhasil dihapus`,
            deletedId: id
        }
    }
}