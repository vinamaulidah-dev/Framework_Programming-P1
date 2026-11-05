import { IsDateString, IsNotEmpty, IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';

export class CreateShipmentDto {
  @IsUUID()
  orderId: string;

  @IsString() @IsNotEmpty() @MaxLength(100)
  courier: string;

  @IsString() @IsOptional() @MaxLength(100)
  trackingNumber?: string;

  @IsString() @IsOptional() @MaxLength(30)
  status?: string;

  @IsDateString() @IsOptional()
  shippedAt?: string;

  @IsDateString() @IsOptional()
  deliveredAt?: string;
}