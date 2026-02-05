import { Version } from './entities/version.entity';
import { Repository } from 'typeorm';
import { ResponseDto } from '../../../shared/dto/response.dto';
import { VersionResponseDto } from './dto/res/version-response.dto';
export declare class VersionService {
    private readonly versionRepository;
    constructor(versionRepository: Repository<Version>);
    findOne(): Promise<ResponseDto<VersionResponseDto>>;
}
