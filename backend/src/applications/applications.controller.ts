import { Controller, Get, Post, Body, Param, UseGuards, Request, ParseUUIDPipe, Delete } from '@nestjs/common';
import { ApplicationsService } from './applications.service';
import { CreateApplicationDto } from './dto/create-application.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('Applications')
@Controller('applications')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class ApplicationsController {
    constructor(private readonly applicationsService: ApplicationsService) { }

    @Post()
    @Roles(UserRole.CODER)
    @ApiOperation({ summary: 'Apply to a vacancy (Coder only)' })
    create(@Request() req, @Body() createApplicationDto: CreateApplicationDto) {
        return this.applicationsService.create(req.user.userId, createApplicationDto);
    }

    @Get('all')
    @Roles(UserRole.GESTOR, UserRole.ADMIN)
    @ApiOperation({ summary: 'Get all applications (Gestor/Admin only)' })
    findAll() {
        return this.applicationsService.findAll();
    }

    @Get('my-applications')
    @Roles(UserRole.CODER)
    @ApiOperation({ summary: 'Get my applications (Coder only)' })
    findMyApplications(@Request() req) {
        return this.applicationsService.findAllByUser(req.user.userId);
    }

    @Get('vacancy/:vacancyId')
    @Roles(UserRole.GESTOR, UserRole.ADMIN)
    @ApiOperation({ summary: 'Get applications for a vacancy (Gestor/Admin only)' })
    findByVacancy(@Param('vacancyId', ParseUUIDPipe) vacancyId: string) {
        return this.applicationsService.findAllByVacancy(vacancyId);
    }

    @Delete(':id')
    @Roles(UserRole.CODER)
    @ApiOperation({ summary: 'Delete my application (Coder only)' })
    remove(@Request() req, @Param('id', ParseUUIDPipe) id: string) {
        return this.applicationsService.removeByUser(req.user.userId, id);
    }
}
