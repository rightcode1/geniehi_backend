import { CreateCompanyRequestDto } from './dto/req/create-company-request.dto';
import { UpdateCompanyRequestDto } from './dto/req/update-company-request.dto';
import { Company } from './entities/company.entity';
import { Repository } from 'typeorm';
import { User } from '../user/entities/user.entity';
import { ResponseDto } from '../../../shared/dto/response.dto';
import { CompanyResponseDto } from './dto/res/company-response.dto';
import { QueryFindAllCompanyRequestDto } from './dto/req/query-find-all-company-request.dto';
export declare class CompanyService {
    private readonly userRepository;
    private readonly companyRepository;
    constructor(userRepository: Repository<User>, companyRepository: Repository<Company>);
    create(requestDto: CreateCompanyRequestDto): Promise<ResponseDto<CompanyResponseDto>>;
    findAll(queries: QueryFindAllCompanyRequestDto): Promise<ResponseDto<CompanyResponseDto[]>>;
    findOne(id: number): Promise<ResponseDto<CompanyResponseDto>>;
    update(id: number, requestDto: UpdateCompanyRequestDto): Promise<ResponseDto<CompanyResponseDto>>;
    remove(id: number): Promise<ResponseDto<CompanyResponseDto>>;
}
