import { CreateInterestRequestDto } from './dto/req/create-interest-request.dto';
import { UpdateInterestRequestDto } from './dto/req/update-interest-request.dto';
import { Interest } from './entities/interest.entity';
import { Repository } from 'typeorm';
import { User } from '../user/entities/user.entity';
import { ResponseDto } from '../../../shared/dto/response.dto';
import { InterestResponseDto } from './dto/res/interest-response.dto';
import { QueryFindAllInterestRequestDto } from './dto/req/query-find-all-interest-request.dto';
export declare class InterestService {
    private readonly userRepository;
    private readonly interestRepository;
    constructor(userRepository: Repository<User>, interestRepository: Repository<Interest>);
    create(userId: number, requestDto: CreateInterestRequestDto): Promise<ResponseDto<InterestResponseDto>>;
    findAll(queries: QueryFindAllInterestRequestDto): Promise<ResponseDto<InterestResponseDto[]>>;
    findOne(id: number): Promise<ResponseDto<InterestResponseDto>>;
    update(id: number, requestDto: UpdateInterestRequestDto): Promise<ResponseDto<InterestResponseDto>>;
    remove(id: number): Promise<ResponseDto<InterestResponseDto>>;
}
