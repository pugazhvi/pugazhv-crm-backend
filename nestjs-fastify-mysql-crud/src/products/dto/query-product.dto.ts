import { Transform } from 'class-transformer';
import { IsBoolean, IsIn, IsInt, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';

export const PRODUCT_SORT_FIELDS = ['id', 'name', 'price', 'stock', 'createdAt'] as const;
export type ProductSortField = (typeof PRODUCT_SORT_FIELDS)[number];

export class QueryProductDto {
  /** Page number (starts at 1) */
  @IsOptional()
  @IsInt()
  @Min(1)
  page?: number = 1;

  /** Items per page (max 100) */
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 10;

  /** Search in name, sku and description */
  @IsOptional()
  @IsString()
  @MaxLength(100)
  search?: string;

  /** Filter by active flag */
  @IsOptional()
  @Transform(({ obj }: { obj: Record<string, unknown> }) =>
    obj.isActive === undefined ? undefined : obj.isActive === 'true' || obj.isActive === true,
  )
  @IsBoolean()
  isActive?: boolean;

  /** Sort field */
  @IsOptional()
  @IsIn(PRODUCT_SORT_FIELDS)
  sortBy?: ProductSortField = 'id';

  /** Sort direction */
  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.toUpperCase() : value,
  )
  @IsIn(['ASC', 'DESC'])
  order?: 'ASC' | 'DESC' = 'DESC';
}
