import { Test, TestingModule } from '@nestjs/testing';
import { ApplicationsService } from './applications.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Application } from './entities/application.entity';
import { Vacancy } from '../vacancies/entities/vacancy.entity';
import { ConflictException } from '@nestjs/common';

const mockApplicationRepository = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
    find: jest.fn(),
};

const mockVacancyRepository = {
    findOne: jest.fn(),
};

describe('ApplicationsService', () => {
    let service: ApplicationsService;

    beforeEach(async () => {
        jest.clearAllMocks();
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                ApplicationsService,
                {
                    provide: getRepositoryToken(Application),
                    useValue: mockApplicationRepository,
                },
                {
                    provide: getRepositoryToken(Vacancy),
                    useValue: mockVacancyRepository,
                },
            ],
        }).compile();

        service = module.get<ApplicationsService>(ApplicationsService);
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    describe('create', () => {
        it('should create an application', async () => {
            const userId = 'user-1';
            const vacancyId = 'vacancy-1';
            const dto = { vacancyId };

            mockVacancyRepository.findOne.mockResolvedValue({
                id: vacancyId,
                isActive: true,
                maxApplicants: 3,
                applications: [],
            });
            mockApplicationRepository.findOne.mockResolvedValue(null);
            mockApplicationRepository.find.mockResolvedValue([]);
            mockApplicationRepository.create.mockReturnValue({ userId, vacancyId });
            mockApplicationRepository.save.mockResolvedValue({ id: 'app-1', userId, vacancyId });

            await expect(service.create(userId, dto)).resolves.toEqual({
                message: 'Application submitted successfully',
            });
        });

        it('should throw ConflictException when already applied', async () => {
            const userId = 'user-1';
            const vacancyId = 'vacancy-1';
            const dto = { vacancyId };

            mockVacancyRepository.findOne.mockResolvedValue({
                id: vacancyId,
                isActive: true,
                maxApplicants: 3,
                applications: [],
            });
            mockApplicationRepository.findOne.mockResolvedValue({ id: 'app-1', userId, vacancyId });

            await expect(service.create(userId, dto)).rejects.toThrow(ConflictException);
        });
    });
});
