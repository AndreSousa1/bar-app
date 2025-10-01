import { IsInt, IsOptional, IsString, Min, Matches, MaxLength } from 'class-validator';
import { Transform } from 'class-transformer';

export class CreateTableDto {
  @Transform(({ value }) => Number(value))
  @IsInt()
  @Min(1)
  number!: number;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  @Matches(/^[a-z0-9-]+$/, {
    message: 'slug deve conter apenas letras minúsculas, números e hífens',
  })
  slug?: string;
}
