import { Transform, Type } from 'class-transformer';
import {
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsPositive,
  IsString,
  MaxLength,
} from 'class-validator';
import { SERVICE_CATEGORIES } from '../../common/constants/service-categories';

export class CreateRequestDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'Title must be a text string.' })
  @IsNotEmpty({ message: 'Title is required and must not be empty.' })
  @MaxLength(200, { message: 'Title must not exceed 200 characters.' })
  title!: string;

  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'Category must be a text string.' })
  @IsNotEmpty({ message: 'Category is required.' })
  @IsIn(SERVICE_CATEGORIES, {
    message: `Category must be one of the supported service categories: ${SERVICE_CATEGORIES.join(', ')}`,
  })
  category!: string;

  @Type(() => Number)
  @IsNumber(
    { allowNaN: false, allowInfinity: false, maxDecimalPlaces: 2 },
    { message: 'Budget must be a valid number.' },
  )
  @IsPositive({ message: 'Budget must be a positive number greater than 0 AED.' })
  budget!: number;

  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'City must be a text string.' })
  @IsNotEmpty({ message: 'City is required and must not be empty.' })
  @MaxLength(100, { message: 'City must not exceed 100 characters.' })
  city!: string;
}
