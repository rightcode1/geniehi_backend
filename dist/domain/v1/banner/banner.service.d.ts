import { Repository } from 'typeorm';
import { CreateBannerRequestDto } from './dto/req/create-banner-request.dto';
import { UpdateBannerRequestDto } from './dto/req/update-banner-request.dto';
import { QueryFindAllBannerRequestDto } from './dto/req/query-find-all-banner-request.dto';
import { Banner } from './entities/banner.entity';
import { BannerImage } from './entities/banner-image.entity';
import { BannerResponseDto } from './dto/res/banner-response.dto';
import { ResponseDto } from '../../../shared/dto/response.dto';
export declare class BannerService {
    private readonly bannerRepository;
    private readonly bannerImageRepository;
    constructor(bannerRepository: Repository<Banner>, bannerImageRepository: Repository<BannerImage>);
    private applyRegionFilter;
    create(dto: CreateBannerRequestDto): Promise<ResponseDto<BannerResponseDto>>;
    findAll(queries: QueryFindAllBannerRequestDto): Promise<ResponseDto<BannerResponseDto[]>>;
    incrementImpression(id: number): Promise<ResponseDto<BannerResponseDto>>;
    incrementClick(id: number): Promise<ResponseDto<BannerResponseDto>>;
    findOne(id: number): Promise<ResponseDto<BannerResponseDto>>;
    update(id: number, dto: UpdateBannerRequestDto): Promise<ResponseDto<BannerResponseDto>>;
    registerFiles(bannerId: number, files: Express.MulterS3.File[]): Promise<ResponseDto<unknown>>;
    registerThumbnail(bannerId: number, file: Express.MulterS3.File): Promise<ResponseDto<unknown>>;
    setThumbnail(bannerId: number, imageId: number): Promise<ResponseDto<unknown>>;
    clearThumbnail(bannerId: number): Promise<ResponseDto<unknown>>;
    removeFile(imageId: number): Promise<ResponseDto<unknown>>;
    remove(id: number): Promise<ResponseDto<BannerResponseDto>>;
}
