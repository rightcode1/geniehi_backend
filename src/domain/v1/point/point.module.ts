import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../user/entities/user.entity';
import { PointController } from './point.controller';
import { PointService } from './point.service';
import { Point } from './entities/point.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Point, User])],
  controllers: [PointController],
  providers: [PointService],
})
export class PointModule {}
