import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, OneToMany } from 'typeorm';
import { Application } from '../../applications/entities/application.entity';

export enum VacancyModality {
    REMOTE = 'remote',
    HYBRID = 'hybrid',
    ONSITE = 'onsite',
}

export enum VacancySeniority {
    JUNIOR = 'junior',
    MID_LEVEL = 'mid-level',
    SENIOR = 'senior',
}

export enum VacancyUbication {
    MEDELLIN = 'medellin',
    BARRANQUILLA = 'barranquilla',
    BOGOTA = 'bogota',
    CARTAGENA = 'cartagena',
}

@Entity('vacancies')
export class Vacancy {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column()
    title: string;

    @Column('text')
    description: string;

    @Column()
    technologies: string;

    @Column({
        type: 'enum',
        enum: VacancySeniority,
    })
    seniority: VacancySeniority;

    @Column({
        type: 'enum',
        enum: VacancyUbication,
    })
    location: VacancyUbication;

    @Column({
        type: 'enum',
        enum: VacancyModality,
    })
    modality: VacancyModality;

    @Column()
    salaryRange: string;

    @Column()
    company: string;

    @Column('int')
    maxApplicants: number;

    @Column({ default: true })
    isActive: boolean;

    @CreateDateColumn()
    createdAt: Date;

    @OneToMany(() => Application, (application) => application.vacancy)
    applications: Application[];
}
