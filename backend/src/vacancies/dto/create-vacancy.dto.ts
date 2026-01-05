import { IsString, IsEnum, IsInt, IsPositive, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { VacancyModality, VacancySeniority, VacancyUbication } from '../entities/vacancy.entity';

export class CreateVacancyDto {
    @ApiProperty()
    @IsString()
    title: string;

    @ApiProperty()
    @IsString()
    description: string;

    @ApiProperty()
    @IsString()
    technologies: string;

    @ApiProperty()
    @IsEnum(VacancySeniority)
    seniority: VacancySeniority;

    @ApiProperty()
    @IsEnum(VacancyUbication)
    location: VacancyUbication;

    @ApiProperty({ enum: VacancyModality })
    @IsEnum(VacancyModality)
    modality: VacancyModality;

    @ApiProperty()
    @IsString()
    salaryRange: string;

    @ApiProperty()
    @IsString()
    company: string;

    @ApiProperty()
    @IsInt()
    @IsPositive()
    maxApplicants: number;
}

export class UpdateVacancyDto extends CreateVacancyDto { }
