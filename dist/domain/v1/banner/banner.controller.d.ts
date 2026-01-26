import { BannerService } from './banner.service';
import { CreateBannerRequestDto } from './dto/req/create-banner-request.dto';
import { UpdateBannerRequestDto } from './dto/req/update-banner-request.dto';
import { QueryFindAllBannerRequestDto } from './dto/req/query-find-all-banner-request.dto';
import { BannerResponseDto } from './dto/res/banner-response.dto';
import { ResponseDto } from '../../../shared/dto/response.dto';
export declare class BannerController {
    private readonly bannerService;
    constructor(bannerService: BannerService);
    create(dto: CreateBannerRequestDto): Promise<ResponseDto<BannerResponseDto>>;
    findAll(queries: QueryFindAllBannerRequestDto): Promise<ResponseDto<BannerResponseDto[]>>;
    incrementImpression(id: string): Promise<ResponseDto<BannerResponseDto>>;
    incrementClick(id: string): Promise<ResponseDto<BannerResponseDto>>;
    findOne(id: string): Promise<ResponseDto<BannerResponseDto>>;
    update(id: string, dto: UpdateBannerRequestDto): Promise<ResponseDto<BannerResponseDto>>;
    registerFiles(id: string, files: Express.MulterS3.File[]): Promise<ResponseDto<unknown>>;
    registerThumbnail(id: string, file: Express.MulterS3.File): Promise<ResponseDto<unknown>>;
    setThumbnail(id: string, imageId: string): Promise<ResponseDto<unknown>>;
    clearThumbnail(id: string): Promise<ResponseDto<unknown>>;
    removeFile(imageId: string): Promise<ResponseDto<unknown>>;
    remove(id: string): Promise<ResponseDto<BannerResponseDto>>;
}
