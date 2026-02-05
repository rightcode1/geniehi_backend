import { PointService } from './point.service';
import { CreatePointRequestDto } from './dto/req/create-point-request.dto';
import { UpdatePointRequestDto } from './dto/req/update-point-request.dto';
import { PointResponseDto } from './dto/res/point-response.dto';
import { QueryFindAllPointRequestDto } from './dto/req/query-find-all-point-request.dto';
export declare class PointController {
    private readonly pointService;
    constructor(pointService: PointService);
    create(requestDto: CreatePointRequestDto): Promise<import("../../../shared/dto/response.dto").ResponseDto<PointResponseDto>>;
    findAll(queries: QueryFindAllPointRequestDto): Promise<import("../../../shared/dto/response.dto").ResponseDto<PointResponseDto[]>>;
    findOne(id: string): Promise<import("../../../shared/dto/response.dto").ResponseDto<PointResponseDto>>;
    update(id: string, requestDto: UpdatePointRequestDto): Promise<import("../../../shared/dto/response.dto").ResponseDto<PointResponseDto>>;
    remove(id: string): Promise<import("../../../shared/dto/response.dto").ResponseDto<PointResponseDto>>;
}
