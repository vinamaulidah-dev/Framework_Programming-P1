import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Customer } from './entities/customers.entity.js';
import { CreateCustomerDto } from './dto/create-customers.dto.js';

@Injectable()
export class CustomersService {
    //fungsi untuk akses ke database
    constructor(
        @InjectRepository(Customer)
        private readonly customerRepository: Repository<Customer>
    ){}

    //logic untuk mendapatkan semua pelanggan beserta alamat dan ordernya
    async findAll(): Promise<Customer[]> {
        return await this.customerRepository.find({
            relations: { addresses: true, orders: true },
            order: { createdAt: 'DESC' }
        })
    }

    //simpan data
    async simpanData(createCustomerDto: CreateCustomerDto): Promise<Customer>{
        //email harus unik
        const sudahAda = await this.customerRepository.existsBy({ email: createCustomerDto.email })
        if(sudahAda){
            throw new ConflictException(`Email ${createCustomerDto.email} sudah terdaftar`)
        }

        const newCustomer = this.customerRepository.create(createCustomerDto);

        return await this.customerRepository.save(newCustomer);
    }

    //menampilkan data berdasarkan id
    async findOne(id: string): Promise<Customer>{
        const customer = await this.customerRepository.findOne({
            where: { id },
            relations: { addresses: true, orders: true }
        })

        //jika tidak ada
        if(!customer){
            throw new NotFoundException(`Pelanggan ${id} tidak ditemukan`)
        }
        //jika data pelanggan ditemukan
        return customer
    }

    //update data
    async updateData(id: string, updateCustomerDto: Partial<CreateCustomerDto>): Promise<Customer>{
        const customer = await this.findOne(id)

        //cek email baru tidak dipakai pelanggan lain
        if(updateCustomerDto.email && updateCustomerDto.email !== customer.email){
            const sudahAda = await this.customerRepository.existsBy({ email: updateCustomerDto.email })
            if(sudahAda){
                throw new ConflictException(`Email ${updateCustomerDto.email} sudah terdaftar`)
            }
        }

        //gabungkan perubahannya
        const updatedCustomer = this.customerRepository.merge(customer, updateCustomerDto)

        //simpan / update data
        return await this.customerRepository.save(updatedCustomer)
    }

    //menghapus data (soft delete, riwayat order tetap aman)
    async deleteData(id: string): Promise<{message: string, deletedId: string}>{
        await this.findOne(id)

        await this.customerRepository.softDelete(id)

        return {
            message: `Pelanggan ${id} berhasil dihapus`,
            deletedId: id
        }
    }
}