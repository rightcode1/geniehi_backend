import { CustomRequest } from '../../../shared/interface/custom-request.interface';
import { OrganizationService } from './organization.service';
import { CreateOrganizationRequestDto } from './dto/req/create-organization-request.dto';
import { UpdateOrganizationRequestDto } from './dto/req/update-organization-request.dto';
import { QueryOrganizationRequestDto } from './dto/req/query-organization-request.dto';
import { QueryOrganizationAdHistoryRequestDto } from './dto/req/query-organization-ad-history-request.dto';
import { OrganizationCodeRequestDto } from './dto/req/organization-code-request.dto';
import { CreateOrganizationCouponRequestDto } from './dto/req/create-organization-coupon-request.dto';
import { QueryOrganizationCouponRequestDto, QueryOrganizationCouponUseRequestDto } from './dto/req/query-organization-coupon-request.dto';
import { OrganizationAdHistoryResponseDto, OrganizationMemberResponseDto, OrganizationCodeResponseDto, OrganizationCouponResponseDto, OrganizationCouponUseResponseDto, OrganizationResponseDto } from './dto/res/organization-response.dto';
export declare class OrganizationController {
    private readonly organizationService;
    constructor(organizationService: OrganizationService);
    verifyCode(requestDto: OrganizationCodeRequestDto): Promise<import("../../../shared/dto/response.dto").ResponseDto<OrganizationCodeResponseDto>>;
    join(request: CustomRequest, requestDto: OrganizationCodeRequestDto): Promise<import("../../../shared/dto/response.dto").ResponseDto<OrganizationCodeResponseDto>>;
    findMyCoupons(request: CustomRequest): Promise<import("../../../shared/dto/response.dto").ResponseDto<OrganizationCouponResponseDto[]>>;
    create(requestDto: CreateOrganizationRequestDto): Promise<import("../../../shared/dto/response.dto").ResponseDto<OrganizationResponseDto>>;
    findAll(queries: QueryOrganizationRequestDto): Promise<import("../../../shared/dto/response.dto").ResponseDto<OrganizationResponseDto[]>>;
    findOne(id: number): Promise<import("../../../shared/dto/response.dto").ResponseDto<OrganizationResponseDto>>;
    update(id: number, requestDto: UpdateOrganizationRequestDto): Promise<import("../../../shared/dto/response.dto").ResponseDto<OrganizationResponseDto>>;
    findMembers(id: number): Promise<import("../../../shared/dto/response.dto").ResponseDto<OrganizationMemberResponseDto[]>>;
    findAdHistories(id: number, queries: QueryOrganizationAdHistoryRequestDto): Promise<import("../../../shared/dto/response.dto").ResponseDto<OrganizationAdHistoryResponseDto[]>>;
    findCoupons(id: number, queries: QueryOrganizationCouponRequestDto): Promise<import("../../../shared/dto/response.dto").ResponseDto<OrganizationCouponResponseDto[]>>;
    createCoupon(id: number, requestDto: CreateOrganizationCouponRequestDto): Promise<import("../../../shared/dto/response.dto").ResponseDto<OrganizationCouponResponseDto>>;
    findCouponUses(id: number, couponId: number, queries: QueryOrganizationCouponUseRequestDto): Promise<import("../../../shared/dto/response.dto").ResponseDto<OrganizationCouponUseResponseDto[]>>;
    removeCoupon(id: number, couponId: number): Promise<import("../../../shared/dto/response.dto").ResponseDto<OrganizationCouponResponseDto>>;
}
