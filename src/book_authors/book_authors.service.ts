import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BookAuthor } from './entities/book_authors.entity.js';
import { CreateBookAuthorDto } from './dto/create-book_authors.js';
import { Book } from '../books/entities/book.entity.js';
import { Author } from '../authors/entities/authors.entity.js';

@Injectable()
export class BookAuthorsService {
    //fungsi untuk akses ke database
    constructor(
        @InjectRepository(BookAuthor)
        private readonly bookAuthorRepository: Repository<BookAuthor>,
        @InjectRepository(Book)
        private readonly bookRepository: Repository<Book>,
        @InjectRepository(Author)
        private readonly authorRepository: Repository<Author>
    ){}

    //logic untuk mendapatkan semua relasi buku dan penulis
    async findAll(): Promise<BookAuthor[]> {
        return await this.bookAuthorRepository.find({
            relations: { book: true, author: true }
        })
    }

    //menampilkan semua penulis dari satu buku
    async findByBook(bookId: string): Promise<BookAuthor[]> {
        return await this.bookAuthorRepository.find({
            where: { bookId },
            relations: { author: true }
        })
    }

    //menampilkan semua buku dari satu penulis
    async findByAuthor(authorId: string): Promise<BookAuthor[]> {
        return await this.bookAuthorRepository.find({
            where: { authorId },
            relations: { book: true }
        })
    }

    //simpan data
    async simpanData(createBookAuthorDto: CreateBookAuthorDto): Promise<BookAuthor>{
        const { bookId, authorId } = createBookAuthorDto

        //pastikan buku dan penulis ada
        const book = await this.bookRepository.findOneBy({ id: bookId })
        if(!book){
            throw new NotFoundException(`Buku ${bookId} tidak ditemukan`)
        }
        const author = await this.authorRepository.findOneBy({ id: authorId })
        if(!author){
            throw new NotFoundException(`Penulis ${authorId} tidak ditemukan`)
        }

        //cegah relasi dobel
        const sudahAda = await this.bookAuthorRepository.existsBy({ bookId, authorId })
        if(sudahAda){
            throw new ConflictException('Penulis sudah terhubung dengan buku ini')
        }

        const newBookAuthor = this.bookAuthorRepository.create({ bookId, authorId });

        return await this.bookAuthorRepository.save(newBookAuthor);
    }

    //menampilkan data berdasarkan id buku dan id penulis
    async findOne(bookId: string, authorId: string): Promise<BookAuthor>{
        const bookAuthor = await this.bookAuthorRepository.findOne({
            where: { bookId, authorId },
            relations: { book: true, author: true }
        })

        //jika tidak ada
        if(!bookAuthor){
            throw new NotFoundException('Relasi buku dan penulis tidak ditemukan')
        }
        //jika data ditemukan
        return bookAuthor
    }

    //menghapus data (tabel pivot, jadi tidak ada update)
    async deleteData(bookId: string, authorId: string): Promise<{message: string}>{
        const bookAuthor = await this.findOne(bookId, authorId)

        await this.bookAuthorRepository.remove(bookAuthor)

        return {
            message: `Relasi buku ${bookId} dan penulis ${authorId} berhasil dihapus`
        }
    }
}