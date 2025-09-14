import { DiscountService } from './discount.service';
import { CreateDiscountRequestDto } from './dto/req/create-discount-request.dto';
import { UpdateDiscountRequestDto } from './dto/req/update-discount-request.dto';
import { DiscountResponseDto } from './dto/res/discount-response.dto';
import { QueryFindAllDiscountRequestDto } from './dto/req/query-find-all-discount-request.dto';
export declare class DiscountController {
    private readonly discountService;
    constructor(discountService: DiscountService);
    create(requestDto: CreateDiscountRequestDto): Promise<import("../../../shared/dto/response.dto").ResponseDto<DiscountResponseDto>>;
    findAll(queries: QueryFindAllDiscountRequestDto): Promise<import("../../../shared/dto/response.dto").ResponseDto<DiscountResponseDto[]>>;
    findOne(id: string): Promise<import("../../../shared/dto/response.dto").ResponseDto<DiscountResponseDto>>;
    update(id: string, requestDto: UpdateDiscountRequestDto): Promise<import("../../../shared/dto/response.dto").ResponseDto<DiscountResponseDto>>;
    remove(id: string): Promise<import("../../../shared/dto/response.dto").ResponseDto<DiscountResponseDto>>;
}
