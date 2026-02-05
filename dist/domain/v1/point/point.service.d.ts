import { Repository } from 'typeorm';
import { User } from '../user/entities/user.entity';
import { Point } from './entities/point.entity';
import { CreatePointRequestDto } from './dto/req/create-point-request.dto';
import { UpdatePointRequestDto } from './dto/req/update-point-request.dto';
import { QueryFindAllPointRequestDto } from './dto/req/query-find-all-point-request.dto';
import { ResponseDto } from '../../../shared/dto/response.dto';
import { PointResponseDto } from './dto/res/point-response.dto';
export declare class PointService {
    private readonly userRepository;
    private readonly pointRepository;
    constructor(userRepository: Repository<User>, pointRepository: Repository<Point>);
    private getUserOrThrow;
    create(requestDto: CreatePointRequestDto): Promise<ResponseDto<PointResponseDto>>;
    private attachUserExtras;
    findAll(queries: QueryFindAllPointRequestDto): Promise<ResponseDto<PointResponseDto[]>>;
    findOne(id: number): Promise<ResponseDto<PointResponseDto>>;
    update(id: number, requestDto: UpdatePointRequestDto): Promise<ResponseDto<PointResponseDto>>;
    remove(id: number): Promise<ResponseDto<PointResponseDto>>;
}
