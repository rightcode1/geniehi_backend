import { CouponService } from './coupon.service';
import { CreateCouponRequestDto } from './dto/req/create-coupon-request.dto';
import { QueryCouponRequestDto } from './dto/req/query-coupon-request.dto';
import { CouponResponseDto } from './dto/res/coupon-response.dto';
export declare class CouponController {
    private readonly couponService;
    constructor(couponService: CouponService);
    create(dto: CreateCouponRequestDto): Promise<import("../../../shared/dto/response.dto").ResponseDto<CouponResponseDto>>;
    findAll(query: QueryCouponRequestDto): Promise<import("../../../shared/dto/response.dto").ResponseDto<CouponResponseDto[]>>;
    findOne(id: string): Promise<import("../../../shared/dto/response.dto").ResponseDto<CouponResponseDto>>;
    use(id: string, companyId?: number): Promise<import("../../../shared/dto/response.dto").ResponseDto<CouponResponseDto>>;
    remove(id: string): Promise<import("../../../shared/dto/response.dto").ResponseDto<CouponResponseDto>>;
}
