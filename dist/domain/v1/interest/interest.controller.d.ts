import { InterestService } from './interest.service';
import { CreateInterestRequestDto } from './dto/req/create-interest-request.dto';
import { UpdateInterestRequestDto } from './dto/req/update-interest-request.dto';
import { UpdateInterestChoiceRequestDto } from './dto/req/update-interest-choice-request.dto';
import { InterestResponseDto } from './dto/res/interest-response.dto';
import { QueryFindAllInterestRequestDto } from './dto/req/query-find-all-interest-request.dto';
export declare class InterestController {
    private readonly interestService;
    constructor(interestService: InterestService);
    create(req: Request & {
        user?: {
            sub: number;
        };
    }, requestDto: CreateInterestRequestDto): Promise<import("../../../shared/dto/response.dto").ResponseDto<InterestResponseDto>>;
    findAll(queries: QueryFindAllInterestRequestDto): Promise<import("../../../shared/dto/response.dto").ResponseDto<InterestResponseDto[]>>;
    findOne(id: string): Promise<import("../../../shared/dto/response.dto").ResponseDto<InterestResponseDto>>;
    updateChoiceByToken(id: string, token: string, requestDto: UpdateInterestChoiceRequestDto): Promise<import("../../../shared/dto/response.dto").ResponseDto<InterestResponseDto>>;
    update(id: string, requestDto: UpdateInterestRequestDto): Promise<import("../../../shared/dto/response.dto").ResponseDto<InterestResponseDto>>;
    removeByToken(id: string, token: string): Promise<import("../../../shared/dto/response.dto").ResponseDto<InterestResponseDto>>;
    remove(id: string): Promise<import("../../../shared/dto/response.dto").ResponseDto<InterestResponseDto>>;
}
