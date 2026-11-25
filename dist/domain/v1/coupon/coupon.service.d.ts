import { Repository } from 'typeorm';
import { ResponseDto } from '../../../shared/dto/response.dto';
import { Company } from '../company/entities/company.entity';
import { Coupon } from './entities/coupon.entity';
import { CreateCouponRequestDto } from './dto/req/create-coupon-request.dto';
import { CreateBulkCouponRequestDto } from './dto/req/create-bulk-coupon-request.dto';
import { PurchaseCouponRequestDto } from './dto/req/purchase-coupon-request.dto';
import { AppleStoreClient } from '../subscription/store/apple-store.client';
import { GooglePlayClient } from '../subscription/store/google-play.client';
import { QueryCouponRequestDto } from './dto/req/query-coupon-request.dto';
import { CouponResponseDto } from './dto/res/coupon-response.dto';
export declare class CouponService {
    private readonly couponRepository;
    private readonly companyRepository;
    private readonly appleStoreClient;
    private readonly googlePlayClient;
    constructor(couponRepository: Repository<Coupon>, companyRepository: Repository<Company>, appleStoreClient: AppleStoreClient, googlePlayClient: GooglePlayClient);
    private statusOf;
    private toResponse;
    create(dto: CreateCouponRequestDto): Promise<ResponseDto<CouponResponseDto>>;
    createBulk(dto: CreateBulkCouponRequestDto): Promise<ResponseDto<{
        count: number;
    }>>;
    purchase(userId: number, dto: PurchaseCouponRequestDto): Promise<ResponseDto<CouponResponseDto>>;
    findMine(userId: number, query: QueryCouponRequestDto): Promise<ResponseDto<CouponResponseDto[]>>;
    findAll(query: QueryCouponRequestDto, companyIds?: number[]): Promise<ResponseDto<CouponResponseDto[]>>;
    findOne(id: number): Promise<ResponseDto<CouponResponseDto>>;
    use(id: number, companyId?: number): Promise<ResponseDto<CouponResponseDto>>;
    remove(id: number): Promise<ResponseDto<CouponResponseDto>>;
}
