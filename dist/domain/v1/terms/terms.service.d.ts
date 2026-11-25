import { Repository } from 'typeorm';
import { Terms } from './entities/terms.entity';
import { UpdateTermsRequestDto } from './dto/req/update-terms-request.dto';
import { TermsResponseDto } from './dto/res/terms-response.dto';
import { ResponseDto } from '../../../shared/dto/response.dto';
export declare class TermsService {
    private readonly termsRepository;
    constructor(termsRepository: Repository<Terms>);
    get(): Promise<ResponseDto<TermsResponseDto>>;
    getPageHtml(): Promise<string>;
    update(dto: UpdateTermsRequestDto): Promise<ResponseDto<TermsResponseDto>>;
}
