import { BannerService } from './banner.service';
import { CreateBannerRequestDto } from './dto/req/create-banner-request.dto';
import { UpdateBannerRequestDto } from './dto/req/update-banner-request.dto';
import { BannerResponseDto } from './dto/res/banner-response.dto';
import { QueryFindAllBannerRequestDto } from './dto/req/query-find-all-banner-request.dto';
import { ResponseDto } from '../../../shared/dto/response.dto';
export declare class BannerController {
    private readonly bannerService;
    constructor(bannerService: BannerService);
    create(requestDto: CreateBannerRequestDto): Promise<ResponseDto<BannerResponseDto>>;
    findAll(queries: QueryFindAllBannerRequestDto): Promise<ResponseDto<BannerResponseDto[]>>;
    findOne(id: string): Promise<ResponseDto<BannerResponseDto>>;
    update(id: string, requestDto: UpdateBannerRequestDto): Promise<ResponseDto<BannerResponseDto>>;
    registerFiles(files: Express.MulterS3.File[], bannerId: number): Promise<ResponseDto<unknown>>;
    removeFiles(id: string): Promise<ResponseDto<unknown>>;
    remove(id: string): Promise<ResponseDto<BannerResponseDto>>;
}
