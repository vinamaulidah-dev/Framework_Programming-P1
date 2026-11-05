import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Author } from './entities/authors.entity.js';
import { CreateAuthorDto } from './dto/create-author.dto.js';

@Injectable()
export class AuthorsService {
    //fungsi untuk akses ke database
    constructor(
        @InjectRepository(Author)
        private readonly authorRepository: Repository<Author>
    ){}

    //logic untuk mendapatkan semua penulis beserta bukunya
    async findAll(): Promise<Author[]> {
        return await this.authorRepository.find({
            relations: { bookAuthors: { book: true } },
            order: { createdAt: 'DESC' }
        })
    }

    //simpan data
    async simpanData(createAuthorDto: CreateAuthorDto): Promise<Author>{
        const newAuthor = this.authorRepository.create(createAuthorDto);

        return await this.authorRepository.save(newAuthor);
    }

    //menampilkan data berdasarkan id
    async findOne(id: string): Promise<Author>{
        const author = await this.authorRepository.findOne({
            where: { id },
            relations: { bookAuthors: { book: true } }
        })

        //jika tidak ada
        if(!author){
            throw new NotFoundException(`Penulis ${id} tidak ditemukan`)
        }
        //jika data penulis ditemukan
        return author
    }

    //update data
    async updateData(id: string, createAuthorDto: CreateAuthorDto): Promise<Author>{
        const author = await this.findOne(id)

        //gabungkan perubahannya
        const updatedAuthor = this.authorRepository.merge(author, createAuthorDto)

        //simpan / update data
        return await this.authorRepository.save(updatedAuthor)
    }

    //menghapus data
    async deleteData(id: string): Promise<{message: string, deletedId: string}>{
        const author = await this.findOne(id)

        //penulis yang masih terhubung ke buku tidak boleh dihapus
        if(author.bookAuthors.length > 0){
            throw new BadRequestException(`Penulis ${id} masih terhubung dengan buku`)
        }

        await this.authorRepository.remove(author)

        return {
            message: `Penulis ${id} berhasil dihapus`,
            deletedId: id
        }
    }
}