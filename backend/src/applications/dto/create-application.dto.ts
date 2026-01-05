import { IsUUID, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateApplicationDto {
    @ApiProperty()
    @IsUUID()
    @IsNotEmpty()
    vacancyId: string;
}
