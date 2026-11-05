import { IsEmail, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateCustomerDto {
  @IsString() @IsNotEmpty() @MaxLength(150)
  name: string;

  @IsEmail() @MaxLength(150)
  email: string;

  @IsString() @IsOptional() @MaxLength(20)
  phone?: string;
}