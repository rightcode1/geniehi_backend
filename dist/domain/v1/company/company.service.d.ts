import { CreateCompanyRequestDto } from './dto/req/create-company-request.dto';
import { UpdateCompanyRequestDto } from './dto/req/update-company-request.dto';
import { Company } from './entities/company.entity';
import { Repository } from 'typeorm';
import { User } from '../user/entities/user.entity';
import { ResponseDto } from '../../../shared/dto/response.dto';
import { CompanyResponseDto } from './dto/res/company-response.dto';
import { QueryFindAllCompanyRequestDto } from './dto/req/query-find-all-company-request.dto';
import { CompanyImage } from './entities/company-image.entity';
export declare class CompanyService {
    private readonly userRepository;
    private readonly companyRepository;
    private readonly companyImageRepository;
    constructor(userRepository: Repository<User>, companyRepository: Repository<Company>, companyImageRepository: Repository<CompanyImage>);
    create(requestDto: CreateCompanyRequestDto): Promise<ResponseDto<CompanyResponseDto>>;
    findAll(queries: QueryFindAllCompanyRequestDto): Promise<ResponseDto<CompanyResponseDto[]>>;
    findOne(id: number): Promise<ResponseDto<CompanyResponseDto>>;
    update(id: number, requestDto: UpdateCompanyRequestDto): Promise<ResponseDto<CompanyResponseDto>>;
    registerFiles(companyId: number, files: Express.MulterS3.File[]): Promise<ResponseDto<unknown>>;
    removeFile(id: number): Promise<ResponseDto<unknown>>;
    remove(id: number): Promise<ResponseDto<CompanyResponseDto>>;
}
