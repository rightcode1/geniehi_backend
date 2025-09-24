import { DiscountService } from './discount.service';
import { CreateBannerRequestDto } from './dto/req/create-banner-request.dto';
import { UpdateDiscountRequestDto } from './dto/req/update-discount-request.dto';
import { BannerResponseDto } from './dto/res/banner-response.dto';
import { QueryFindAllDiscountRequestDto } from './dto/req/query-find-all-banner-request.dto';
import { ResponseDto } from '../../../shared/dto/response.dto';
export declare class DiscountController {
    private readonly discountService;
    constructor(discountService: DiscountService);
    create(requestDto: CreateBannerRequestDto): Promise<ResponseDto<BannerResponseDto>>;
    findAll(queries: QueryFindAllDiscountRequestDto): Promise<ResponseDto<BannerResponseDto[]>>;
    findOne(id: string): Promise<ResponseDto<BannerResponseDto>>;
    update(id: string, requestDto: UpdateDiscountRequestDto): Promise<ResponseDto<BannerResponseDto>>;
    registerFiles(files: Express.MulterS3.File[], discountId: number): Promise<ResponseDto<unknown>>;
    removeFiles(id: string): Promise<ResponseDto<unknown>>;
    remove(id: string): Promise<ResponseDto<BannerResponseDto>>;
}
