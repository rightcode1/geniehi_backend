import { CustomRequest } from '../../../shared/interface/custom-request.interface';
import { OrganizationService } from './organization.service';
import { CreateOrganizationRequestDto } from './dto/req/create-organization-request.dto';
import { UpdateOrganizationRequestDto } from './dto/req/update-organization-request.dto';
import { QueryOrganizationRequestDto } from './dto/req/query-organization-request.dto';
import { QueryOrganizationAdHistoryRequestDto } from './dto/req/query-organization-ad-history-request.dto';
import { OrganizationCodeRequestDto } from './dto/req/organization-code-request.dto';
import { OrganizationAdHistoryResponseDto, OrganizationCodeResponseDto, OrganizationResponseDto } from './dto/res/organization-response.dto';
export declare class OrganizationController {
    private readonly organizationService;
    constructor(organizationService: OrganizationService);
    verifyCode(requestDto: OrganizationCodeRequestDto): Promise<import("../../../shared/dto/response.dto").ResponseDto<OrganizationCodeResponseDto>>;
    join(request: CustomRequest, requestDto: OrganizationCodeRequestDto): Promise<import("../../../shared/dto/response.dto").ResponseDto<OrganizationCodeResponseDto>>;
    create(requestDto: CreateOrganizationRequestDto): Promise<import("../../../shared/dto/response.dto").ResponseDto<OrganizationResponseDto>>;
    findAll(queries: QueryOrganizationRequestDto): Promise<import("../../../shared/dto/response.dto").ResponseDto<OrganizationResponseDto[]>>;
    findOne(id: number): Promise<import("../../../shared/dto/response.dto").ResponseDto<OrganizationResponseDto>>;
    update(id: number, requestDto: UpdateOrganizationRequestDto): Promise<import("../../../shared/dto/response.dto").ResponseDto<OrganizationResponseDto>>;
    findAdHistories(id: number, queries: QueryOrganizationAdHistoryRequestDto): Promise<import("../../../shared/dto/response.dto").ResponseDto<OrganizationAdHistoryResponseDto[]>>;
}
