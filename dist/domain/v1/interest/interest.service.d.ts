import { CreateInterestRequestDto } from './dto/req/create-interest-request.dto';
import { UpdateInterestRequestDto } from './dto/req/update-interest-request.dto';
import { UpdateInterestChoiceRequestDto } from './dto/req/update-interest-choice-request.dto';
import { Interest } from './entities/interest.entity';
import { Repository } from 'typeorm';
import { ResponseDto } from '../../../shared/dto/response.dto';
import { InterestResponseDto } from './dto/res/interest-response.dto';
import { QueryFindAllInterestRequestDto } from './dto/req/query-find-all-interest-request.dto';
export declare class InterestService {
    private readonly interestRepository;
    constructor(interestRepository: Repository<Interest>);
    create(userId: number | undefined, requestDto: CreateInterestRequestDto): Promise<ResponseDto<InterestResponseDto>>;
    updateChoiceByToken(id: number, token: string, requestDto: UpdateInterestChoiceRequestDto): Promise<ResponseDto<InterestResponseDto>>;
    findAll(queries: QueryFindAllInterestRequestDto): Promise<ResponseDto<InterestResponseDto[]>>;
    findOne(id: number): Promise<ResponseDto<InterestResponseDto>>;
    update(id: number, requestDto: UpdateInterestRequestDto): Promise<ResponseDto<InterestResponseDto>>;
    removeByToken(id: number, token: string): Promise<ResponseDto<InterestResponseDto>>;
    remove(id: number): Promise<ResponseDto<InterestResponseDto>>;
}
