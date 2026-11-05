import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';

export class UpdatePaymentDto {
  @IsString()
  @IsOptional()
  @MaxLength(50)
  paymentMethod?: string;

  @IsString()
  @IsOptional()
  @IsIn(['pending', 'paid', 'failed'])
  status?: string;
}