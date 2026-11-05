import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';

export class CreateOrderItemInputDto {
  @IsUUID()
  bookId: string;

  @IsInt()
  @Min(1)
  quantity: number;
}

export class CreateOrderDto {
  @IsUUID()
  customerId: string;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CreateOrderItemInputDto)
  items: CreateOrderItemInputDto[];

  @IsString()
  @IsOptional()
  @IsNotEmpty()
  @MaxLength(50)
  orderNumber?: string;

  @IsNumber()
  @IsOptional()
  @Min(0)
  totalAmount?: number;
}