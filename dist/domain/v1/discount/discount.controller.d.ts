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
    findOne(id: string): Promise<string>;
    update(id: string, updateDiscountDto: UpdateDiscountRequestDto): Promise<string>;
    remove(id: string): Promise<string>;
}
