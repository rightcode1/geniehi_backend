import { Repository } from 'typeorm';
import { ResponseDto } from '../../../shared/dto/response.dto';
import { Company } from '../company/entities/company.entity';
import { Coupon } from './entities/coupon.entity';
import { CreateCouponRequestDto } from './dto/req/create-coupon-request.dto';
import { QueryCouponRequestDto } from './dto/req/query-coupon-request.dto';
import { CouponResponseDto } from './dto/res/coupon-response.dto';
export declare class CouponService {
    private readonly couponRepository;
    private readonly companyRepository;
    constructor(couponRepository: Repository<Coupon>, companyRepository: Repository<Company>);
    private statusOf;
    private toResponse;
    create(dto: CreateCouponRequestDto): Promise<ResponseDto<CouponResponseDto>>;
    findAll(query: QueryCouponRequestDto): Promise<ResponseDto<CouponResponseDto[]>>;
    findOne(id: number): Promise<ResponseDto<CouponResponseDto>>;
    use(id: number, companyId?: number): Promise<ResponseDto<CouponResponseDto>>;
    remove(id: number): Promise<ResponseDto<CouponResponseDto>>;
}
