import { Injectable, BadRequestException, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Application } from './entities/application.entity';
import { CreateApplicationDto } from './dto/create-application.dto';
import { Vacancy } from '../vacancies/entities/vacancy.entity';
import { User } from '../users/entities/user.entity';

@Injectable()
export class ApplicationsService {
    constructor(
        @InjectRepository(Application)
        private readonly applicationRepository: Repository<Application>,
        @InjectRepository(Vacancy)
        private readonly vacancyRepository: Repository<Vacancy>,
    ) { }

    async create(userId: string, createApplicationDto: CreateApplicationDto) {
        const { vacancyId } = createApplicationDto;

        // Check if vacancy exists and is active
        const vacancy = await this.vacancyRepository.findOne({
            where: { id: vacancyId },
            relations: ['applications'],
        });

        if (!vacancy) {
            throw new NotFoundException('Vacancy not found');
        }

        if (!vacancy.isActive) {
            throw new BadRequestException('Vacancy is not active');
        }

        // Check max applicants quota
        if (vacancy.applications && vacancy.applications.length >= vacancy.maxApplicants) {
            throw new BadRequestException('Vacancy is full');
        }

        // Check if user already applied
        const existingApplication = await this.applicationRepository.findOne({
            where: { userId, vacancyId },
        });

        if (existingApplication) {
            throw new ConflictException('You have already applied to this vacancy');
        }

        // Check user active applications limit (max 3)
        // Note: The requirement strictly says "Un coder no puede postularse a más de tres vacantes activas"
        // Assuming active applications means applications to active vacancies or simply max 3 applications total.
        // I will interpret it as max 3 applications to active vacancies currently.
        const userApplications = await this.applicationRepository.find({
            where: { userId },
            relations: ['vacancy'],
        });

        const activeApplicationsCount = userApplications.filter(app => app.vacancy && app.vacancy.isActive).length;

        if (activeApplicationsCount >= 3) {
            throw new BadRequestException('You cannot have more than 3 active applications');
        }

        const application = this.applicationRepository.create({
            userId,
            vacancyId,
        });

        await this.applicationRepository.save(application);

        return { message: 'Application submitted successfully' };
    }

    async findAllByVacancy(vacancyId: string) {
        return await this.applicationRepository.find({
            where: { vacancyId },
            relations: ['user'],
        });
    }

    async findAllByUser(userId: string) {
        return await this.applicationRepository.find({
            where: { userId },
            relations: ['vacancy'],
        });
    }

    async findAll() {
        return await this.applicationRepository.find({
            relations: ['user', 'vacancy'],
            order: { appliedAt: 'DESC' },
        });
    }

    async removeByUser(userId: string, applicationId: string) {
        const application = await this.applicationRepository.findOne({
            where: { id: applicationId, userId },
        });

        if (!application) {
            throw new NotFoundException('Application not found');
        }

        await this.applicationRepository.remove(application);
        return { message: 'Application removed successfully' };
    }
}
