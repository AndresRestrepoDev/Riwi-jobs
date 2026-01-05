import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User, UserRole } from '../../users/entities/user.entity';

@Injectable()
export class SeedService {
    private readonly logger = new Logger(SeedService.name);

    constructor(
        @InjectRepository(User)
        private readonly userRepository: Repository<User>,
    ) { }

    async seed() {
        await this.seedUsers();
    }

    private async seedUsers() {
        const adminEmail = 'admin@riwi.io';
        const gestorEmail = 'gestor@riwi.io';
        const password = await bcrypt.hash('123456', 10);

        const admin = await this.userRepository.findOne({ where: { email: adminEmail } });
        if (!admin) {
            await this.userRepository.save({
                name: 'Admin User',
                email: adminEmail,
                password,
                role: UserRole.ADMIN,
            });
            this.logger.log('Admin user created');
        }

        const gestor = await this.userRepository.findOne({ where: { email: gestorEmail } });
        if (!gestor) {
            await this.userRepository.save({
                name: 'Gestor User',
                email: gestorEmail,
                password,
                role: UserRole.GESTOR,
            });
            this.logger.log('Gestor user created');
        }
    }
}
