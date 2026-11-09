import { CompanyService } from './company.service';
import { CreateCompanyRequestDto } from './dto/req/create-company-request.dto';
import { UpdateCompanyRequestDto } from './dto/req/update-company-request.dto';
import { CompanyResponseDto } from './dto/res/company-response.dto';
import { QueryFindAllCompanyRequestDto } from './dto/req/query-find-all-company-request.dto';
import { QueryCompanyNearbyRequestDto } from './dto/req/query-company-nearby-request.dto';
import { QueryCompanyStatRequestDto } from './dto/req/query-company-stat-request.dto';
import { ResponseDto } from '../../../shared/dto/response.dto';
import { UpdateCompanyImageOrderRequestDto } from './dto/req/update-company-image-order-request.dto';
import { CommonImageResponseDto } from '../../../shared/dto/common-image-response.dto';
export declare class CompanyController {
    private readonly companyService;
    constructor(companyService: CompanyService);
    create(requestDto: CreateCompanyRequestDto): Promise<ResponseDto<CompanyResponseDto>>;
    findAll(queries: QueryFindAllCompanyRequestDto): Promise<ResponseDto<{
        discountCount: number;
        couponCount: number;
        impressionCount: number;
        clickCount: number;
        id: number;
        userId: number;
        category: string;
        name: string;
        description: string;
        address: string;
        addressDetail: string;
        ownerName: string;
        latitude: number;
        longitude: number;
        tel: string;
        active: boolean;
        actionButtonType?: string;
        actionButtonUrl?: string;
        images: CommonImageResponseDto[];
        createdAt: string;
        updatedAt: string;
    }[]>>;
    findNearby(queries: QueryCompanyNearbyRequestDto): Promise<ResponseDto<{
        discountCount: number;
        couponCount: number;
        impressionCount: number;
        clickCount: number;
        id: number;
        userId: number;
        category: string;
        name: string;
        description: string;
        address: string;
        addressDetail: string;
        ownerName: string;
        latitude: number;
        longitude: number;
        tel: string;
        active: boolean;
        actionButtonType?: string;
        actionButtonUrl?: string;
        images: CommonImageResponseDto[];
        createdAt: string;
        updatedAt: string;
    }[]>>;
    getStats(id: string, queries: QueryCompanyStatRequestDto): Promise<ResponseDto<{
        totalImpressionCount: number;
        totalClickCount: number;
        byDiscount: never[];
        series: never[];
    }> | ResponseDto<{
        totalImpressionCount: number;
        totalClickCount: number;
        byDiscount: {
            discountId: number;
            discountName: string;
            impressionCount: number;
            clickCount: number;
        }[];
        series: {
            date: string;
            impressionCount: number;
            clickCount: number;
        }[];
        rows: {
            date: string;
            discountId: number;
            impressionCount: number;
            clickCount: number;
        }[];
    }>>;
    findOne(id: string): Promise<ResponseDto<CompanyResponseDto>>;
    update(id: string, requestDto: UpdateCompanyRequestDto): Promise<ResponseDto<CompanyResponseDto>>;
    registerFiles(files: Express.MulterS3.File[], companyId: number): Promise<ResponseDto<CommonImageResponseDto[]>>;
    updateFileOrders(id: string, requestDto: UpdateCompanyImageOrderRequestDto): Promise<ResponseDto<unknown>>;
    removeFiles(id: string): Promise<ResponseDto<unknown>>;
    remove(id: string): Promise<ResponseDto<CompanyResponseDto>>;
}
