import { IsUUID } from 'class-validator';

export class CreateBookAuthorDto {
  @IsUUID()
  bookId: string;

  @IsUUID()
  authorId: string;
}