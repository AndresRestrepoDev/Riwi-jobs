import { Controller, Get, Post, Body, Patch, Param, Query, UseGuards, ParseUUIDPipe, ParseIntPipe, Delete } from '@nestjs/common';
import { VacanciesService } from './vacancies.service';
import { CreateVacancyDto, UpdateVacancyDto } from './dto/create-vacancy.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';

@ApiTags('Vacancies')
@Controller('vacancies')
export class VacanciesController {
    constructor(private readonly vacanciesService: VacanciesService) { }

    @Post()
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.GESTOR, UserRole.ADMIN)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Create a new vacancy (Gestor/Admin only)' })
    create(@Body() createVacancyDto: CreateVacancyDto) {
        return this.vacanciesService.create(createVacancyDto);
    }

    @Get()
    @ApiOperation({ summary: 'List active vacancies' })
    @ApiQuery({ name: 'page', required: false })
    @ApiQuery({ name: 'limit', required: false })
    findAll(@Query('page') page: number = 1, @Query('limit') limit: number = 10) {
        return this.vacanciesService.findAll(Number(page), Number(limit));
    }

    @Get('all')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.GESTOR, UserRole.ADMIN)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Get all vacancies (Gestor/Admin only)' })
    alls() {
        return this.vacanciesService.Alls();
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get vacancy by ID' })
    findOne(@Param('id', ParseUUIDPipe) id: string) {
        return this.vacanciesService.findOne(id);
    }

    @Patch(':id')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.GESTOR, UserRole.ADMIN)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Update vacancy (Gestor/Admin only)' })
    update(@Param('id', ParseUUIDPipe) id: string, @Body() updateVacancyDto: UpdateVacancyDto) {
        return this.vacanciesService.update(id, updateVacancyDto);
    }

    @Patch(':id/status')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.GESTOR, UserRole.ADMIN)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Update vacancy status (Gestor/Admin only)' })
    updateStatus(@Param('id', ParseUUIDPipe) id: string, @Body('isActive') isActive: boolean) {
        return this.vacanciesService.updateStatus(id, isActive);
    }

    @Delete(':id')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.GESTOR, UserRole.ADMIN)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Delete vacancy (Gestor/Admin only)' })
    remove(@Param('id', ParseUUIDPipe) id: string) {
        return this.vacanciesService.remove(id);
    }
}
