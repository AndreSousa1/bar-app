import { IsBooleanString, IsOptional, IsString } from 'class-validator';

export class ListModifierDto {
  @IsOptional()
  @IsString()
  q?: string;

  @IsOptional()
  page?: number = 1;

  @IsOptional()
  pageSize?: number = 20;

  @IsOptional()
  @IsBooleanString()
  active?: 'true' | 'false';
}
