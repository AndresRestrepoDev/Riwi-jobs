import { Test, TestingModule } from '@nestjs/testing';
import { VacanciesService } from './vacancies.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Vacancy, VacancyModality } from './entities/vacancy.entity';
import { Application } from '../applications/entities/application.entity';
import { NotFoundException } from '@nestjs/common';

const mockVacancyRepository = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    merge: jest.fn(),
};

const mockApplicationRepository = {
    delete: jest.fn(),
};

describe('VacanciesService', () => {
    let service: VacanciesService;

    beforeEach(async () => {
        jest.clearAllMocks();
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                VacanciesService,
                {
                    provide: getRepositoryToken(Vacancy),
                    useValue: mockVacancyRepository,
                },
                {
                    provide: getRepositoryToken(Application),
                    useValue: mockApplicationRepository,
                },
            ],
        }).compile();

        service = module.get<VacanciesService>(VacanciesService);
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    describe('create', () => {
        it('should create a vacancy', async () => {
            const dto = {
                title: 'NestJS Dev',
                description: 'Backend role',
                technologies: 'NestJS',
                seniority: 'Senior',
                location: 'Medellin',
                modality: VacancyModality.REMOTE,
                salaryRange: '5000-6000',
                company: 'Riwi',
                maxApplicants: 5,
            };
            const result = { id: 'uuid', ...dto, isActive: true, createdAt: new Date() };

            mockVacancyRepository.create.mockReturnValue(result);
            mockVacancyRepository.save.mockReturnValue(result);

            expect(await service.create(dto)).toEqual(result);
        });
    });

    describe('findAll', () => {
        it('should return an array of vacancies', async () => {
            const result = [{ id: 'uuid', title: 'Test' }];
            mockVacancyRepository.find.mockReturnValue(result);

            expect(await service.findAll()).toEqual(result);
        });
    });

    describe('findOne', () => {
        it('should return a vacancy', async () => {
            const result = { id: 'uuid', title: 'Test' };
            mockVacancyRepository.findOne.mockReturnValue(result);

            expect(await service.findOne('uuid')).toEqual(result);
        });

        it('should throw NotFoundException', async () => {
            mockVacancyRepository.findOne.mockReturnValue(null);
            await expect(service.findOne('uuid')).rejects.toThrow(NotFoundException);
        });
    });
});
