import { CreateCompanyRequestDto } from './dto/req/create-company-request.dto';
import { UpdateCompanyRequestDto } from './dto/req/update-company-request.dto';
import { Company } from './entities/company.entity';
import { Repository } from 'typeorm';
import { User } from '../user/entities/user.entity';
import { ResponseDto } from '../../../shared/dto/response.dto';
import { CompanyResponseDto } from './dto/res/company-response.dto';
import { QueryFindAllCompanyRequestDto } from './dto/req/query-find-all-company-request.dto';
import { QueryCompanyNearbyRequestDto } from './dto/req/query-company-nearby-request.dto';
import { CompanyImage } from './entities/company-image.entity';
import { Discount } from '../discount/entities/discount.entity';
import { DiscountStat } from '../discount/entities/discount-stat.entity';
import { CommonImageResponseDto } from '../../../shared/dto/common-image-response.dto';
export declare class CompanyService {
    private readonly userRepository;
    private readonly companyRepository;
    private readonly companyImageRepository;
    private readonly discountRepository;
    private readonly discountStatRepository;
    constructor(userRepository: Repository<User>, companyRepository: Repository<Company>, companyImageRepository: Repository<CompanyImage>, discountRepository: Repository<Discount>, discountStatRepository: Repository<DiscountStat>);
    private distanceKm;
    private enrichCompanies;
    create(requestDto: CreateCompanyRequestDto): Promise<ResponseDto<CompanyResponseDto>>;
    findAll(queries: QueryFindAllCompanyRequestDto): Promise<ResponseDto<{
        discountCount: number;
        impressionCount: number;
        clickCount: number;
        id: number;
        userId: number;
        category: string;
        name: string;
        description: string;
        address: string;
        addressDetail: string;
        latitude: number;
        longitude: number;
        tel: string;
        actionButtonType?: string;
        actionButtonUrl?: string;
        images: CommonImageResponseDto[];
        createdAt: string;
        updatedAt: string;
    }[]>>;
    findNearby(queries: QueryCompanyNearbyRequestDto): Promise<ResponseDto<{
        discountCount: number;
        impressionCount: number;
        clickCount: number;
        id: number;
        userId: number;
        category: string;
        name: string;
        description: string;
        address: string;
        addressDetail: string;
        latitude: number;
        longitude: number;
        tel: string;
        actionButtonType?: string;
        actionButtonUrl?: string;
        images: CommonImageResponseDto[];
        createdAt: string;
        updatedAt: string;
    }[]>>;
    findOne(id: number): Promise<ResponseDto<CompanyResponseDto>>;
    update(id: number, requestDto: UpdateCompanyRequestDto): Promise<ResponseDto<CompanyResponseDto>>;
    registerFiles(companyId: number, files: Express.MulterS3.File[]): Promise<ResponseDto<CommonImageResponseDto[]>>;
    removeFile(id: number): Promise<ResponseDto<unknown>>;
    updateFileOrders(companyId: number, imageIds: number[]): Promise<ResponseDto<unknown>>;
    remove(id: number): Promise<ResponseDto<CompanyResponseDto>>;
    private kstDateString;
    getStats(companyId: number, startDate?: string, endDate?: string): Promise<ResponseDto<{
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
}
