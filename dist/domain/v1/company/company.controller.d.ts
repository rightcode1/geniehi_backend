import { CompanyService } from './company.service';
import { CreateCompanyRequestDto } from './dto/req/create-company-request.dto';
import { UpdateCompanyRequestDto } from './dto/req/update-company-request.dto';
import { CompanyResponseDto } from './dto/res/company-response.dto';
import { QueryFindAllCompanyRequestDto } from './dto/req/query-find-all-company-request.dto';
export declare class CompanyController {
    private readonly companyService;
    constructor(companyService: CompanyService);
    create(requestDto: CreateCompanyRequestDto): Promise<import("../../../shared/dto/response.dto").ResponseDto<CompanyResponseDto>>;
    findAll(queries: QueryFindAllCompanyRequestDto): Promise<import("../../../shared/dto/response.dto").ResponseDto<CompanyResponseDto[]>>;
    findOne(id: string): Promise<import("../../../shared/dto/response.dto").ResponseDto<CompanyResponseDto>>;
    update(id: string, requestDto: UpdateCompanyRequestDto): Promise<import("../../../shared/dto/response.dto").ResponseDto<CompanyResponseDto>>;
    remove(id: string): Promise<import("../../../shared/dto/response.dto").ResponseDto<CompanyResponseDto>>;
}
