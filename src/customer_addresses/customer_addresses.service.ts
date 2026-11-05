import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CustomerAddress } from './entities/customer_addresses.entity.js';
import { CreateCustomerAddressDto } from './dto/create-customer_addresses.dto.js';
import { Customer } from '../customers/entities/customers.entity.js';

@Injectable()
export class CustomerAddressesService {
    //fungsi untuk akses ke database
    constructor(
        @InjectRepository(CustomerAddress)
        private readonly addressRepository: Repository<CustomerAddress>,
        @InjectRepository(Customer)
        private readonly customerRepository: Repository<Customer>
    ){}

    //logic untuk mendapatkan semua alamat beserta pelanggannya
    async findAll(): Promise<CustomerAddress[]> {
        return await this.addressRepository.find({
            relations: { customer: true },
            order: { createdAt: 'DESC' }
        })
    }

    //menampilkan semua alamat milik satu pelanggan
    async findByCustomer(customerId: string): Promise<CustomerAddress[]> {
        return await this.addressRepository.find({
            where: { customerId },
            order: { createdAt: 'DESC' }
        })
    }

    //simpan data
    async simpanData(createAddressDto: CreateCustomerAddressDto): Promise<CustomerAddress>{
        //pastikan pelanggan ada
        const customer = await this.customerRepository.findOneBy({ id: createAddressDto.customerId })
        if(!customer){
            throw new NotFoundException(`Pelanggan ${createAddressDto.customerId} tidak ditemukan`)
        }

        const newAddress = this.addressRepository.create(createAddressDto);

        return await this.addressRepository.save(newAddress);
    }

    //menampilkan data berdasarkan id
    async findOne(id: string): Promise<CustomerAddress>{
        const address = await this.addressRepository.findOne({
            where: { id },
            relations: { customer: true }
        })

        //jika tidak ada
        if(!address){
            throw new NotFoundException(`Alamat ${id} tidak ditemukan`)
        }
        //jika data alamat ditemukan
        return address
    }

    //update data (alamat tidak bisa dipindah ke pelanggan lain)
    async updateData(id: string, updateAddressDto: Partial<CreateCustomerAddressDto>): Promise<CustomerAddress>{
        const address = await this.findOne(id)

        const { customerId, ...data } = updateAddressDto

        //gabungkan perubahannya
        const updatedAddress = this.addressRepository.merge(address, data)

        //simpan / update data
        return await this.addressRepository.save(updatedAddress)
    }

    //menghapus data
    async deleteData(id: string): Promise<{message: string, deletedId: string}>{
        const address = await this.findOne(id)

        await this.addressRepository.remove(address)

        return {
            message: `Alamat ${id} berhasil dihapus`,
            deletedId: id
        }
    }
}