import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateProductDto {
  /**
   * Unique stock keeping unit
   * @example "SKU-1001"
   */
  @IsString()
  @IsNotEmpty()
  @MaxLength(64)
  @Matches(/^[A-Za-z0-9_-]+$/, { message: 'sku may only contain letters, numbers, _ and -' })
  sku: string;

  /**
   * Product name
   * @example "Wireless Mouse"
   */
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  name: string;

  /**
   * Optional long description
   * @example "Ergonomic 2.4GHz wireless mouse"
   */
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  description?: string;

  /**
   * Price with up to 2 decimals
   * @example 499.99
   */
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(99999999.99)
  price: number;

  /**
   * Units in stock
   * @example 25
   */
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(2147483647)
  stock?: number;

  /**
   * Whether the product is visible / sellable
   * @example true
   */
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
