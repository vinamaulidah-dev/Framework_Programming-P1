import { IsNotEmpty, MaxLength } from "class-validator";

export class CreateCategoryDto {
  @IsNotEmpty({ message: 'Nama Harus Diisi' })
  @MaxLength(100, { message: 'Nama Maksimal 100 Karakter' })
  readonly name: string;
}