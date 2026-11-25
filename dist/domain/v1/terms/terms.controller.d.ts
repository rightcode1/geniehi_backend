import type { Response } from 'express';
import { TermsService } from './terms.service';
import { UpdateTermsRequestDto } from './dto/req/update-terms-request.dto';
import { TermsResponseDto } from './dto/res/terms-response.dto';
export declare class TermsController {
    private readonly termsService;
    constructor(termsService: TermsService);
    get(): Promise<import("../../../shared/dto/response.dto").ResponseDto<TermsResponseDto>>;
    page(res: Response): Promise<void>;
    update(dto: UpdateTermsRequestDto): Promise<import("../../../shared/dto/response.dto").ResponseDto<TermsResponseDto>>;
}
