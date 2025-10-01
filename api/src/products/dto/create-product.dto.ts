import {
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  MaxLength,
} from 'class-validator';

export class CreateProductDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  name!: string;

  // preço como string decimal "10.50"
  @IsString()
  @Matches(/^\d+(\.\d{1,2})?$/, { message: 'price deve ser decimal com até 2 casas (ex: "10.50")' })
  price!: string;

  @IsUUID()
  categoryId!: string;

  @IsOptional()
  @IsBoolean()
  active?: boolean = true;
}
