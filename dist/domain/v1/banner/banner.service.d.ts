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
    create(requestDto: CreateBannerRequestDto): Promise<ResponseDto<BannerResponseDto>>;
    findAll(queries: QueryFindAllBannerRequestDto): Promise<ResponseDto<BannerResponseDto[]>>;
    findOne(id: number): Promise<ResponseDto<BannerResponseDto>>;
    update(id: number, requestDto: UpdateBannerRequestDto): Promise<ResponseDto<BannerResponseDto>>;
    registerFiles(bannerId: number, files: Express.MulterS3.File[]): Promise<ResponseDto<unknown>>;
    removeFile(id: number): Promise<ResponseDto<unknown>>;
    remove(id: number): Promise<ResponseDto<BannerResponseDto>>;
}
