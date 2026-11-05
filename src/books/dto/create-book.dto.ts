import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateBookDto {
  @IsString({ message: 'Title harus berupa teks' })
  @IsNotEmpty({ message: 'Title harus diisi' })
  @MaxLength(150, { message: 'Title maksimal 150 karakter' })
  title: string;

  @IsString({ message: 'ISBN harus berupa teks' })
  @IsNotEmpty({ message: 'ISBN harus diisi' })
  @MaxLength(45, { message: 'ISBN maksimal 45 karakter' })
  isbn: string;

  @IsInt({ message: 'Published Year harus berupa angka' })
  @IsOptional()
  publishedYear?: number;

  @IsBoolean({ message: 'isAvailable harus berupa true atau false' })
  @IsOptional()
  isAvailable?: boolean;

  @IsNumber({}, { message: 'Price harus berupa angka' })
  @Min(0, { message: 'Price tidak boleh negatif' })
  price: number;

  @IsInt({ message: 'Stock harus berupa angka bulat' })
  @Min(0, { message: 'Stock tidak boleh negatif' })
  stock: number;

  @IsUUID('all', { message: 'categoryId harus berupa UUID' })
  @IsOptional()
  categoryId?: string;

  @IsUUID('all', { message: 'publisherId harus berupa UUID' })
  @IsOptional()
  publisherId?: string;
}