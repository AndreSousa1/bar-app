import { IsBoolean, IsOptional, IsString, Matches, MaxLength } from 'class-validator';

export class UpdateModifierDto {
  @IsOptional()
  @IsString()
  @MaxLength(120)
  name?: string;

  @IsOptional()
  @IsString()
  @Matches(/^\d+(\.\d{1,2})?$/, {
    message: 'extraPrice deve ser decimal com até 2 casas (ex: "2.50")',
  })
  extraPrice?: string;

  @IsOptional()
  @IsBoolean()
  active?: boolean;
}
