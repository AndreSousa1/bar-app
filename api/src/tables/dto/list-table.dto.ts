import { IsEnum, IsOptional } from 'class-validator';
import { PaginationDto } from '../../common/pagination.dto';
import { TableStatus } from '@prisma/client';

export class ListTableDto extends PaginationDto {
  @IsOptional()
  @IsEnum(TableStatus)
  status?: TableStatus;
}
