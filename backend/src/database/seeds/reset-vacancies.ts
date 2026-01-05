
import { DataSource } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { config } from 'dotenv';
import { Application } from '../../applications/entities/application.entity';
import { Vacancy } from '../../vacancies/entities/vacancy.entity';
import { User } from '../../users/entities/user.entity';

config();

const dataSource = new DataSource({
    type: 'postgres',
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT || '5432'),
    username: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    entities: [User, Vacancy, Application],
    synchronize: false, // Disable sync to avoid validation errors before truncation
});

async function reset() {
    await dataSource.initialize();
    console.log('Connected to database');

    try {
        const queryRunner = dataSource.createQueryRunner();

        // We will truncate tables to clear incompatible data
        // Order matters due to foreign keys
        await queryRunner.query(`TRUNCATE TABLE applications CASCADE`);
        await queryRunner.query(`TRUNCATE TABLE vacancies CASCADE`);
        // detailed user data might be preserved if we want, but let's clear vacancies/apps which are the issue

        console.log('Vacancies and Applications tables cleared.');

    } catch (error) {
        console.error('Error resetting database:', error);
    } finally {
        await dataSource.destroy();
    }
}

reset();
