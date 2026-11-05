import { IsDateString, IsNotEmpty, IsNumber, IsOptional, IsString, IsUUID, MaxLength, Min } from 'class-validator';

export class CreatePaymentDto {
  @IsUUID()
  orderId: string;

  @IsString() @IsNotEmpty() @MaxLength(50)
  paymentMethod: string;

  @IsNumber() @Min(0)
  amount: number;

  @IsString() @IsOptional() @MaxLength(30)
  status?: string;

  @IsDateString() @IsOptional()
  paidAt?: string;
}