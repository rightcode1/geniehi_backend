import { DiscountService } from './discount.service';
import { CreateDiscountRequestDto } from './dto/req/create-discount-request.dto';
import { UpdateDiscountRequestDto } from './dto/req/update-discount-request.dto';
import { DiscountResponseDto } from './dto/res/discount-response.dto';
import { DiscountImpressionRequestDto } from './dto/req/discount-impression-request.dto';
import { QueryFindAllDiscountRequestDto } from './dto/req/query-find-all-discount-request.dto';
import { ResponseDto } from '../../../shared/dto/response.dto';
export declare class DiscountController {
    private readonly discountService;
    constructor(discountService: DiscountService);
    private extractUserId;
    create(requestDto: CreateDiscountRequestDto): Promise<ResponseDto<DiscountResponseDto>>;
    incrementImpression(dto: DiscountImpressionRequestDto): Promise<ResponseDto<{
        updated: number;
    }>>;
    incrementClick(id: string): Promise<ResponseDto<{
        updated: number;
    }>>;
    findAll(queries: QueryFindAllDiscountRequestDto, user?: any): Promise<ResponseDto<{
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
    findOne(id: string, user?: any): Promise<ResponseDto<DiscountResponseDto>>;
    update(id: string, requestDto: UpdateDiscountRequestDto): Promise<ResponseDto<DiscountResponseDto>>;
    registerFiles(files: Express.MulterS3.File[], discountId: number): Promise<ResponseDto<unknown>>;
    removeFiles(id: string): Promise<ResponseDto<unknown>>;
    remove(id: string): Promise<ResponseDto<DiscountResponseDto>>;
    toggleBookmark(id: string, user: any): Promise<ResponseDto<{
        removed: boolean;
    }> | ResponseDto<{
        recovered: boolean;
        id: number;
    }> | ResponseDto<{
        created: boolean;
        id: number;
    }>>;
    findMyBookmarks(queries: QueryFindAllDiscountRequestDto, user: any): Promise<ResponseDto<{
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
}
