import { IsString, IsNotEmpty } from 'class-validator';
//import { PartialType } from '@nestjs/mapped-types';
import { PartialType } from '@nestjs/swagger';// Para mostrar en la doc. de Swagger

export class CreateCategoryDto {
  @IsString()
  @IsNotEmpty()
  readonly name: string;
}

export class UpdateCategoryDto extends PartialType(CreateCategoryDto) {}