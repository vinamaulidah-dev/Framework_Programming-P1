import {
    IsBoolean,
    IsNotEmpty,
    IsObject,
    IsOptional,
    IsString,
    MaxLength,
} from 'class-validator';

export class CreatePermissionDto {
    @IsString()
    @IsNotEmpty()
    @MaxLength(50)
    action: string;

    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    subject: string;

    @IsOptional()
    @IsObject()
    conditions?: Record<string, any>;

    @IsOptional()
    @IsBoolean()
    inverted?: boolean;

    @IsOptional()
    @IsString()
    description?: string;
}