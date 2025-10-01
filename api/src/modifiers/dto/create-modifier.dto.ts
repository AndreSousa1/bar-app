import { IsBoolean, IsNotEmpty, IsOptional, IsString, Matches, MaxLength } from 'class-validator';

export class CreateModifierDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  name!: string;

  // string decimal: "2.50"
  @IsString()
  @Matches(/^\d+(\.\d{1,2})?$/, {
    message: 'extraPrice deve ser decimal com até 2 casas (ex: "2.50")',
  })
  extraPrice!: string;

  @IsOptional()
  @IsBoolean()
  active?: boolean = true;
}
