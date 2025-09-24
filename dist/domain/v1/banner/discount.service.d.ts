import { CreateBannerRequestDto } from './dto/req/create-banner-request.dto';
import { UpdateDiscountRequestDto } from './dto/req/update-discount-request.dto';
import { Discount } from './entities/banner.entity';
import { Repository } from 'typeorm';
import { Company } from '../company/entities/company.entity';
import { ResponseDto } from '../../../shared/dto/response.dto';
import { BannerResponseDto } from './dto/res/banner-response.dto';
import { QueryFindAllDiscountRequestDto } from './dto/req/query-find-all-banner-request.dto';
import { DiscountImage } from './entities/banner-image.entity';
export declare class DiscountService {
    private readonly discountRepository;
    private readonly discountImageRepository;
    private readonly companyRepository;
    constructor(discountRepository: Repository<Discount>, discountImageRepository: Repository<DiscountImage>, companyRepository: Repository<Company>);
    create(requestDto: CreateBannerRequestDto): Promise<ResponseDto<BannerResponseDto>>;
    findAll(queries: QueryFindAllDiscountRequestDto): Promise<ResponseDto<BannerResponseDto[]>>;
    findOne(id: number): Promise<ResponseDto<BannerResponseDto>>;
    update(id: number, requestDto: UpdateDiscountRequestDto): Promise<ResponseDto<BannerResponseDto>>;
    registerFiles(discountId: number, files: Express.MulterS3.File[]): Promise<ResponseDto<unknown>>;
    removeFile(id: number): Promise<ResponseDto<unknown>>;
    remove(id: number): Promise<ResponseDto<BannerResponseDto>>;
}
