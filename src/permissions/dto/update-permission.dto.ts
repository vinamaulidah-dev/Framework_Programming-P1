import {
  IsBoolean,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  MaxLength,
  ValidateIf,
} from 'class-validator';

export class UpdatePermissionDto {
  @ValidateIf((_object, value) => value !== undefined)
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  readonly action?: string;

  @ValidateIf((_object, value) => value !== undefined)
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  readonly subject?: string;

  @IsOptional()
  @IsObject()
  readonly conditions?: Record<string, any> | null;

  @ValidateIf((_object, value) => value !== undefined)
  @IsBoolean()
  readonly inverted?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  readonly description?: string | null;
}