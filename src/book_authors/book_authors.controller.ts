import { Body, Controller, Delete, Get, Param, Post, } from '@nestjs/common';
import { CreateBookAuthorDto } from './dto/create-book_authors.js';
import { BookAuthorsService } from './book_authors.service.js';

@Controller('book-authors')
export class BookAuthorsController {

    constructor(private readonly bookAuthorsService: BookAuthorsService) {}

    //menampilkan data
    @Get()
    findAll() {
        return this.bookAuthorsService.findAll();
    }

    //TAMBAHAN: menampilkan satu data berdasarkan ID buku dan ID penulis
    @Get(':bookId/:authorId')
    findOne(@Param('bookId') bookId: string, @Param('authorId') authorId: string) {
        return this.bookAuthorsService.findOne(bookId, authorId);
    }

    //menyimpan data 
    @Post()
    simpanData(@Body() createBookAuthorDto: CreateBookAuthorDto) {
        return this.bookAuthorsService.simpanData(createBookAuthorDto);
    }

    //menghapus data (tabel penghubung, jadi tidak ada update)
    @Delete(':bookId/:authorId')
    hapusdata(@Param('bookId') bookId: string, @Param('authorId') authorId: string) {
        return this.bookAuthorsService.deleteData(bookId, authorId);
    }
}