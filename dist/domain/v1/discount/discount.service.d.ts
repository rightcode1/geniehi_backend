import { CreateDiscountRequestDto } from './dto/req/create-discount-request.dto';
import { UpdateDiscountRequestDto } from './dto/req/update-discount-request.dto';
import { Discount } from './entities/discount.entity';
import { Repository } from 'typeorm';
import { Company } from '../company/entities/company.entity';
import { ResponseDto } from '../../../shared/dto/response.dto';
import { DiscountResponseDto } from './dto/res/discount-response.dto';
import { QueryFindAllDiscountRequestDto } from './dto/req/query-find-all-discount-request.dto';
export declare class DiscountService {
    private readonly discountRepository;
    private readonly companyRepository;
    constructor(discountRepository: Repository<Discount>, companyRepository: Repository<Company>);
    create(requestDto: CreateDiscountRequestDto): Promise<ResponseDto<DiscountResponseDto>>;
    findAll(queries: QueryFindAllDiscountRequestDto): Promise<ResponseDto<DiscountResponseDto[]>>;
    findOne(id: number): Promise<ResponseDto<DiscountResponseDto>>;
    update(id: number, requestDto: UpdateDiscountRequestDto): Promise<ResponseDto<DiscountResponseDto>>;
    remove(id: number): Promise<ResponseDto<DiscountResponseDto>>;
}
