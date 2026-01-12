import { User } from './entities/user.entity';
import { Repository } from 'typeorm';
import { CustomRequest } from '../../../shared/interface/custom-request.interface';
import { ResponseDto } from '../../../shared/dto/response.dto';
import { InfoUserResponseDto } from './dto/res/info-user-response.dto';
import { QueryUserRequestDto } from './dto/req/query-user-request.dto';
import { UserAdminUpdateRequestDto } from './dto/req/user-admin-update-request.dto';
import { QueryUserInfoRequestDto } from './dto/req/query-user-info-request.dto';
import { Interest } from '../interest/entities/interest.entity';
export declare class UserService {
    private readonly userRepository;
    private readonly interestRepository;
    constructor(userRepository: Repository<User>, interestRepository: Repository<Interest>);
    private buildLabel;
    info(request: CustomRequest, queries: QueryUserInfoRequestDto): Promise<ResponseDto<InfoUserResponseDto>>;
    findAll(queries: QueryUserRequestDto): Promise<ResponseDto<InfoUserResponseDto[]>>;
    adminUpdate(userId: number, requestDto: UserAdminUpdateRequestDto): Promise<ResponseDto<InfoUserResponseDto>>;
}
