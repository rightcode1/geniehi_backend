import { InquiryService } from './inquiry.service';
import { CreateInquiryRequestDto } from './dto/req/create-inquiry-request.dto';
import { UpdateInquiryRequestDto } from './dto/req/update-inquiry-request.dto';
import { InquiryResponseDto } from './dto/res/inquiry-response.dto';
import { QueryFindAllInquiryRequestDto } from './dto/req/query-find-all-inquiry-request.dto';
export declare class InquiryController {
    private readonly inquiryService;
    constructor(inquiryService: InquiryService);
    create(requestDto: CreateInquiryRequestDto): Promise<import("../../../shared/dto/response.dto").ResponseDto<InquiryResponseDto>>;
    findAll(queries: QueryFindAllInquiryRequestDto): Promise<import("../../../shared/dto/response.dto").ResponseDto<InquiryResponseDto[]>>;
    findOne(id: string): Promise<import("../../../shared/dto/response.dto").ResponseDto<InquiryResponseDto>>;
    update(id: string, requestDto: UpdateInquiryRequestDto): Promise<import("../../../shared/dto/response.dto").ResponseDto<InquiryResponseDto>>;
    remove(id: string): Promise<import("../../../shared/dto/response.dto").ResponseDto<InquiryResponseDto>>;
}
