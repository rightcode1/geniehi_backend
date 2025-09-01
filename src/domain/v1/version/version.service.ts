import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Version } from './entities/version.entity';
import { Repository } from 'typeorm';
import { ResponseDto } from '../../../shared/dto/response.dto';
import { plainToInstance } from 'class-transformer';
import { VersionResponseDto } from './dto/res/version-response.dto';

@Injectable()
export class VersionService {
  constructor(
    @InjectRepository(Version)
    private readonly versionRepository: Repository<Version>,
  ) {}

  // create(createVersionDto: CreateVersionDto) {
  //   return 'This action adds a new version';
  // }
  //
  // findAll() {
  //   return `This action returns all version`;
  // }

  async findOne() {
    const entity = await this.versionRepository.find().then((res) => res[0]);

    return new ResponseDto(
      plainToInstance(VersionResponseDto, entity, {
        excludeExtraneousValues: true,
      }),
    );
  }

  // update(id: number, updateVersionDto: UpdateVersionDto) {
  //   return `This action updates a #${id} version`;
  // }
  //
  // remove(id: number) {
  //   return `This action removes a #${id} version`;
  // }
}
