import { Repository } from 'typeorm';
import { CreateDiscountRequestDto } from './dto/req/create-discount-request.dto';
import { UpdateDiscountRequestDto } from './dto/req/update-discount-request.dto';
import { QueryFindAllDiscountRequestDto } from './dto/req/query-find-all-discount-request.dto';
import { Discount } from './entities/discount.entity';
import { DiscountImage } from './entities/discount-image.entity';
import { DiscountStat } from './entities/discount-stat.entity';
import { Company } from '../company/entities/company.entity';
import { DiscountResponseDto } from './dto/res/discount-response.dto';
import { ResponseDto } from '../../../shared/dto/response.dto';
import { RoleEnum } from '../../../shared/enum/role.enum';
import { DiscountBookmark } from './entities/discount-bookmark.entity';
export declare class DiscountService {
    private readonly discountRepository;
    private readonly discountImageRepository;
    private readonly companyRepository;
    private readonly bookmarkRepo;
    private readonly discountStatRepository;
    constructor(discountRepository: Repository<Discount>, discountImageRepository: Repository<DiscountImage>, companyRepository: Repository<Company>, bookmarkRepo: Repository<DiscountBookmark>, discountStatRepository: Repository<DiscountStat>);
    private kstDateString;
    private buildRegionVariants;
    private applyRegionFilter;
    incrementImpressionBulk(discountIds: number[]): Promise<ResponseDto<{
        updated: number;
    }>>;
    incrementClick(discountId: number): Promise<ResponseDto<{
        updated: number;
    }>>;
    create(requestDto: CreateDiscountRequestDto): Promise<ResponseDto<DiscountResponseDto>>;
    findAll(queries: QueryFindAllDiscountRequestDto, userId?: number, userRole?: RoleEnum): Promise<ResponseDto<{
        bookmarkCount: number;
        isBookmarked: boolean | undefined;
        id: number;
        company?: import("../company/dto/res/company-response.dto").CompanyResponseDto;
        category1: string[];
        category2: string[];
        name: string;
        description: string;
        price: number;
        discountPrice: number;
        url: string;
        adStartedAt?: Date | null;
        images: import("../../../shared/dto/common-image-response.dto").CommonImageResponseDto[];
        createdAt: string;
        updatedAt: string;
    }[]>>;
    findOne(id: number, userId?: number, userRole?: RoleEnum): Promise<ResponseDto<DiscountResponseDto>>;
    update(id: number, requestDto: UpdateDiscountRequestDto): Promise<ResponseDto<DiscountResponseDto>>;
    registerFiles(discountId: number, files: Express.MulterS3.File[]): Promise<ResponseDto<unknown>>;
    removeFile(id: number): Promise<ResponseDto<unknown>>;
    remove(id: number): Promise<ResponseDto<DiscountResponseDto>>;
    toggleBookmark(userId: number, discountId: number): Promise<ResponseDto<{
        removed: boolean;
    }> | ResponseDto<{
        recovered: boolean;
        id: number;
    }> | ResponseDto<{
        created: boolean;
        id: number;
    }>>;
    findMyBookmarks(userId: number, queries: QueryFindAllDiscountRequestDto): Promise<ResponseDto<{
        isBookmarked: boolean;
        bookmarkCount: number;
        id: number;
        company?: import("../company/dto/res/company-response.dto").CompanyResponseDto;
        category1: string[];
        category2: string[];
        name: string;
        description: string;
        price: number;
        discountPrice: number;
        url: string;
        adStartedAt?: Date | null;
        images: import("../../../shared/dto/common-image-response.dto").CommonImageResponseDto[];
        createdAt: string;
        updatedAt: string;
    }[]>>;
    private getBookmarkCountMap;
}
