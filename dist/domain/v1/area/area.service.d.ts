import { Repository } from 'typeorm';
import { Area } from './entities/area.entity';
import { CreateAreaRequestDto } from './dto/req/create-area-request.dto';
import { QueryAreaRequestDto } from './dto/req/query-area-request.dto';
import { QueryAreaNearRequestDto } from './dto/req/query-area-near-request.dto';
import { UpdateAreaRequestDto } from './dto/req/update-area-request.dto';
import { ResponseDto } from '../../../shared/dto/response.dto';
import { AreaResponseDto } from './dto/res/area-response.dto';
export declare class AreaService {
    private readonly areaRepository;
    constructor(areaRepository: Repository<Area>);
    private _distanceKm;
    private _extractDongFromAddress;
    private _normalizeDongKeyword;
    private _quoteIdent;
    private _pickColumn;
    create(requestDto: CreateAreaRequestDto): Promise<ResponseDto<AreaResponseDto>>;
    findAll(queries: QueryAreaRequestDto): Promise<ResponseDto<AreaResponseDto[]>>;
    findNearby(queries: QueryAreaNearRequestDto): Promise<ResponseDto<AreaResponseDto[]>>;
    importSgisDong(): Promise<ResponseDto<{
        insertedCount: number;
    }>>;
    removeWithoutDong(): Promise<ResponseDto<{
        deletedCount: number;
    }>>;
    findOne(id: number): Promise<ResponseDto<AreaResponseDto>>;
    update(id: number, requestDto: UpdateAreaRequestDto): Promise<ResponseDto<AreaResponseDto>>;
    remove(id: number): Promise<ResponseDto<AreaResponseDto>>;
}
