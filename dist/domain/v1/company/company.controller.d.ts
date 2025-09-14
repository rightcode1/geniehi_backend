import { CompanyService } from './company.service';
import { CreateCompanyRequestDto } from './dto/req/create-company-request.dto';
import { UpdateCompanyRequestDto } from './dto/req/update-company-request.dto';
import { CompanyResponseDto } from './dto/res/company-response.dto';
import { QueryFindAllCompanyRequestDto } from './dto/req/query-find-all-company-request.dto';
import { ResponseDto } from '../../../shared/dto/response.dto';
export declare class CompanyController {
    private readonly companyService;
    constructor(companyService: CompanyService);
    create(requestDto: CreateCompanyRequestDto): Promise<ResponseDto<CompanyResponseDto>>;
    findAll(queries: QueryFindAllCompanyRequestDto): Promise<ResponseDto<CompanyResponseDto[]>>;
    findOne(id: string): Promise<ResponseDto<CompanyResponseDto>>;
    update(id: string, requestDto: UpdateCompanyRequestDto): Promise<ResponseDto<CompanyResponseDto>>;
    registerFiles(files: Express.MulterS3.File[], companyId: number): Promise<ResponseDto<unknown>>;
    removeFiles(id: string): Promise<ResponseDto<unknown>>;
    remove(id: string): Promise<ResponseDto<CompanyResponseDto>>;
}
