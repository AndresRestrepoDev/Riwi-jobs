import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Vacancy } from './entities/vacancy.entity';
import { Application } from '../applications/entities/application.entity';
import { CreateVacancyDto, UpdateVacancyDto } from './dto/create-vacancy.dto';

@Injectable()
export class VacanciesService {
    constructor(
        @InjectRepository(Vacancy)
        private readonly vacancyRepository: Repository<Vacancy>,
        @InjectRepository(Application)
        private readonly applicationRepository: Repository<Application>,
    ) { }

    async create(createVacancyDto: CreateVacancyDto): Promise<Vacancy> {
        const vacancy = this.vacancyRepository.create(createVacancyDto);
        return await this.vacancyRepository.save(vacancy);
    }

    async findAll(page: number = 1, limit: number = 10): Promise<Vacancy[]> {
        return await this.vacancyRepository.find({
            skip: (page - 1) * limit,
            take: limit,
            order: { createdAt: 'DESC' },
            where: { isActive: true },
        });
    }

    async Alls() {
        return await this.vacancyRepository.find({
            order: { createdAt: 'DESC' },
        });
    }

    async findOne(id: string): Promise<Vacancy> {
        const vacancy = await this.vacancyRepository.findOne({ where: { id } });
        if (!vacancy) {
            throw new NotFoundException(`Vacancy with ID ${id} not found`);
        }
        return vacancy;
    }

    async update(id: string, updateVacancyDto: UpdateVacancyDto): Promise<Vacancy> {
        const vacancy = await this.findOne(id);
        this.vacancyRepository.merge(vacancy, updateVacancyDto);
        return await this.vacancyRepository.save(vacancy);
    }

    async updateStatus(id: string, isActive: boolean): Promise<Vacancy> {
        const vacancy = await this.findOne(id);
        vacancy.isActive = !vacancy.isActive;
        return await this.vacancyRepository.save(vacancy);
    }

    async remove(id: string): Promise<void> {
        const vacancy = await this.findOne(id);
        await this.applicationRepository.delete({ vacancyId: id });
        await this.vacancyRepository.remove(vacancy);
    }
}
