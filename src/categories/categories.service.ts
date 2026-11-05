import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from './entities/categories.entity.js';
import { CreateCategoryDto } from './dto/create-categories.dto.js';

@Injectable()
export class CategoriesService {
    //fungsi untuk akses ke database
    constructor(
        @InjectRepository(Category)
        private readonly categoryRepository: Repository<Category>
    ){}

    //logic untuk mendapatkan semua kategori beserta bukunya
    async findAll(): Promise<Category[]> {
        return await this.categoryRepository.find({
            relations: { books: true },
            order: { createdAt: 'DESC' }
        })
    }

    //simpan data
    async simpanData(createCategoryDto: CreateCategoryDto): Promise<Category>{
        //nama kategori harus unik
        const sudahAda = await this.categoryRepository.existsBy({ name: createCategoryDto.name })
        if(sudahAda){
            throw new ConflictException(`Kategori ${createCategoryDto.name} sudah ada`)
        }

        const newCategory = this.categoryRepository.create(createCategoryDto);

        return await this.categoryRepository.save(newCategory);
    }

    //menampilkan data berdasarkan id
    async findOne(id: string): Promise<Category>{
        const category = await this.categoryRepository.findOne({
            where: { id },
            relations: { books: true }
        })

        //jika tidak ada
        if(!category){
            throw new NotFoundException(`Kategori ${id} tidak ditemukan`)
        }
        //jika data kategori ditemukan
        return category
    }

    //update data
    async updateData(id: string, createCategoryDto: CreateCategoryDto): Promise<Category>{
        const category = await this.findOne(id)

        //cek nama baru tidak bentrok dengan kategori lain
        if(createCategoryDto.name && createCategoryDto.name !== category.name){
            const sudahAda = await this.categoryRepository.existsBy({ name: createCategoryDto.name })
            if(sudahAda){
                throw new ConflictException(`Kategori ${createCategoryDto.name} sudah ada`)
            }
        }

        //gabungkan perubahannya
        const updatedCategory = this.categoryRepository.merge(category, createCategoryDto)

        //simpan / update data
        return await this.categoryRepository.save(updatedCategory)
    }

    //menghapus data
    async deleteData(id: string): Promise<{message: string, deletedId: string}>{
        const category = await this.findOne(id)

        //kategori yang masih dipakai buku tidak boleh dihapus
        if(category.books.length > 0){
            throw new BadRequestException(`Kategori ${id} masih dipakai oleh buku`)
        }

        await this.categoryRepository.remove(category)

        return {
            message: `Kategori ${id} berhasil dihapus`,
            deletedId: id
        }
    }
}