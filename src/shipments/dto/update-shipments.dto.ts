import { IsOptional, IsString, MaxLength } from 'class-validator';

export class UpdateShipmentDto {
  @IsString()
  @IsOptional()
  @MaxLength(100)
  courier?: string;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  trackingNumber?: string;

  @IsString()
  @IsOptional()
  @MaxLength(30)
  status?: string;
}