import { Transform } from 'class-transformer';
import { IsBooleanString, IsOptional, IsUUID } from 'class-validator';
import { PaginationDto } from '../../common/pagination.dto';

export class ListProductDto extends PaginationDto {
  @IsOptional()
  @IsUUID()
  categoryId?: string;

  @IsOptional()
  @IsBooleanString()
  @Transform(({ value }) => (value === 'true' ? 'true' : value === 'false' ? 'false' : undefined))
  active?: 'true' | 'false';
}
