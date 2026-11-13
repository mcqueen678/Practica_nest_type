import { ApiProperty } from "@nestjs/swagger";
import { IsString, IsInt, IsBoolean, IsOptional, Min, MinLength } from "class-validator";

export class CreateCursoDto {
    @ApiProperty({ example: 'Desarrollo Web con NestJS'})
    @IsString()
    @MinLength(3)
    titulo: string;

    @ApiProperty({ example: 'NEST-202'})
    @IsString()
    @MinLength(2)
    codigo: string;

    @ApiProperty({ example: 4})
    @IsInt()
    @Min(1)
    creditos: number;

    @ApiProperty({ example: true, required: false})
    @IsBoolean()
    @IsOptional()
    activo?: boolean;
}
