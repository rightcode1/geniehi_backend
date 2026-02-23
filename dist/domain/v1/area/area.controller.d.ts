import { AreaService } from './area.service';
import { CreateAreaRequestDto } from './dto/req/create-area-request.dto';
import { UpdateAreaRequestDto } from './dto/req/update-area-request.dto';
import { AreaResponseDto } from './dto/res/area-response.dto';
import { QueryAreaRequestDto } from './dto/req/query-area-request.dto';
import { QueryAreaNearRequestDto } from './dto/req/query-area-near-request.dto';
export declare class AreaController {
    private readonly areaService;
    constructor(areaService: AreaService);
    create(requestDto: CreateAreaRequestDto): Promise<import("../../../shared/dto/response.dto").ResponseDto<AreaResponseDto>>;
    findAll(queries: QueryAreaRequestDto): Promise<import("../../../shared/dto/response.dto").ResponseDto<AreaResponseDto[]>>;
    findNearby(queries: QueryAreaNearRequestDto): Promise<import("../../../shared/dto/response.dto").ResponseDto<AreaResponseDto[]>>;
    importSgisDong(): Promise<import("../../../shared/dto/response.dto").ResponseDto<{
        insertedCount: number;
    }>>;
    removeWithoutDong(): Promise<import("../../../shared/dto/response.dto").ResponseDto<{
        deletedCount: number;
    }>>;
    findOne(id: string): Promise<import("../../../shared/dto/response.dto").ResponseDto<AreaResponseDto>>;
    update(id: string, requestDto: UpdateAreaRequestDto): Promise<import("../../../shared/dto/response.dto").ResponseDto<AreaResponseDto>>;
    remove(id: string): Promise<import("../../../shared/dto/response.dto").ResponseDto<AreaResponseDto>>;
}
