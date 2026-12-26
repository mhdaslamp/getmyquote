import { Transform, Type } from 'class-transformer';
import {
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  MaxLength,
} from 'class-validator';

export class CreateQuoteDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsNotEmpty({ message: 'Request ID is required.' })
  requestId!: string;

  @Type(() => Number)
  @IsNumber({}, { message: 'Amount must be a valid number.' })
  @IsPositive({ message: 'Quoted amount must be greater than 0 AED.' })
  amount!: number;

  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsOptional()
  @IsString()
  @MaxLength(500, { message: 'Description must not exceed 500 characters.' })
  description?: string;
}
