import { Module } from '@nestjs/common';
import { CompanyService } from './company.service';
import { CompanyController } from './company.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Company } from './entities/company.entity';
import { User } from '../user/entities/user.entity';
import { CompanyImage } from './entities/company-image.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Company, User, CompanyImage])],
  controllers: [CompanyController],
  providers: [CompanyService],
})
export class CompanyModule {}
