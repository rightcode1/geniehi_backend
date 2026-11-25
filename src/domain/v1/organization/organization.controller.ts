import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Req,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import {
  AuthPublic,
  AuthRoles,
} from '../../../shared/decorator/auth.decorator';
import { CustomApiCreatedResponse } from '../../../shared/decorator/custom-api-created-response.decorator';
import { CustomApiOkResponse } from '../../../shared/decorator/custom-api-ok-response.decorator';
import { RoleEnum } from '../../../shared/enum/role.enum';
import { CustomRequest } from '../../../shared/interface/custom-request.interface';
import { OrganizationService } from './organization.service';
import { CreateOrganizationRequestDto } from './dto/req/create-organization-request.dto';
import { UpdateOrganizationRequestDto } from './dto/req/update-organization-request.dto';
import { QueryOrganizationRequestDto } from './dto/req/query-organization-request.dto';
import { QueryOrganizationAdHistoryRequestDto } from './dto/req/query-organization-ad-history-request.dto';
import { OrganizationCodeRequestDto } from './dto/req/organization-code-request.dto';
import { CreateOrganizationCouponRequestDto } from './dto/req/create-organization-coupon-request.dto';
import {
  QueryOrganizationCouponRequestDto,
  QueryOrganizationCouponUseRequestDto,
} from './dto/req/query-organization-coupon-request.dto';
import {
  OrganizationAdHistoryResponseDto,
  OrganizationMemberResponseDto,
  OrganizationCodeResponseDto,
  OrganizationCouponResponseDto,
  OrganizationCouponUseResponseDto,
  OrganizationResponseDto,
} from './dto/res/organization-response.dto';

@ApiTags('Organization - 단체')
@Controller('organization')
export class OrganizationController {
  constructor(private readonly organizationService: OrganizationService) {}

  @ApiOperation({
    summary: '[NONE] 단체 코드 확인',
    description:
      '회원가입 시 입력한 단체 코드가 존재하고 등록 가능한지(계약 수 미만인지) 확인한다.',
  })
  @CustomApiOkResponse(OrganizationCodeResponseDto)
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @AuthPublic()
  @HttpCode(HttpStatus.OK)
  @Post('verify-code')
  verifyCode(@Body() requestDto: OrganizationCodeRequestDto) {
    return this.organizationService.verifyCode(requestDto.code);
  }

  @ApiOperation({
    summary: '[BUSINESS] 단체 코드 등록',
    description: '로그인한 사업자 회원이 단체 코드를 등록한다.',
  })
  @CustomApiOkResponse(OrganizationCodeResponseDto)
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @AuthRoles(RoleEnum.BUSINESS)
  @HttpCode(HttpStatus.OK)
  @Post('join')
  join(
    @Req() request: CustomRequest,
    @Body() requestDto: OrganizationCodeRequestDto,
  ) {
    return this.organizationService.join(request.user, requestDto.code);
  }

  @ApiOperation({
    summary: '[BUSINESS] 내 단체 쿠폰 목록',
    description:
      '소속 단체의 쿠폰 중 기간 내이고 아직 사용하지 않은 쿠폰을 조회한다. (손님 불러오기에서 사용)',
  })
  @CustomApiOkResponse(OrganizationCouponResponseDto, true)
  @AuthRoles(RoleEnum.BUSINESS)
  @Get('coupons/me')
  findMyCoupons(@Req() request: CustomRequest) {
    return this.organizationService.findMyCoupons(request.user);
  }

  @ApiOperation({ summary: '[ADMIN] 단체 생성' })
  @CustomApiCreatedResponse(OrganizationResponseDto)
  @AuthRoles(RoleEnum.ADMIN)
  @Post()
  create(@Body() requestDto: CreateOrganizationRequestDto) {
    return this.organizationService.create(requestDto);
  }

  @ApiOperation({
    summary: '[ADMIN] 단체 목록',
    description:
      '단체명, 계약 수, 사용 수(단체 코드를 등록한 유저 수)를 조회한다.',
  })
  @CustomApiOkResponse(OrganizationResponseDto, true)
  @AuthRoles(RoleEnum.ADMIN)
  @Get()
  findAll(@Query() queries: QueryOrganizationRequestDto) {
    return this.organizationService.findAll(queries);
  }

  @ApiOperation({ summary: '[ADMIN] 단체 상세' })
  @CustomApiOkResponse(OrganizationResponseDto)
  @AuthRoles(RoleEnum.ADMIN)
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.organizationService.findOne(id);
  }

  @ApiOperation({ summary: '[ADMIN] 단체 수정' })
  @CustomApiOkResponse(OrganizationResponseDto)
  @AuthRoles(RoleEnum.ADMIN)
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() requestDto: UpdateOrganizationRequestDto,
  ) {
    return this.organizationService.update(id, requestDto);
  }

  @ApiOperation({
    summary: '[ADMIN] 단체 회원 목록',
    description: '해당 단체 코드를 등록한 회원과 회원별 업체를 조회한다.',
  })
  @CustomApiOkResponse(OrganizationMemberResponseDto, true)
  @AuthRoles(RoleEnum.ADMIN)
  @Get(':id/members')
  findMembers(@Param('id', ParseIntPipe) id: number) {
    return this.organizationService.findMembers(id);
  }

  @ApiOperation({
    summary: '[ADMIN] 단체 손님 불러오기 내역',
    description:
      '해당 단체 코드를 등록한 유저들의 손님 불러오기 발송 내역을 조회한다.',
  })
  @CustomApiOkResponse(OrganizationAdHistoryResponseDto, true)
  @AuthRoles(RoleEnum.ADMIN)
  @Get(':id/ad-histories')
  findAdHistories(
    @Param('id', ParseIntPipe) id: number,
    @Query() queries: QueryOrganizationAdHistoryRequestDto,
  ) {
    return this.organizationService.findAdHistories(id, queries);
  }

  @ApiOperation({ summary: '[ADMIN] 단체 쿠폰 목록' })
  @CustomApiOkResponse(OrganizationCouponResponseDto, true)
  @AuthRoles(RoleEnum.ADMIN)
  @Get(':id/coupons')
  findCoupons(
    @Param('id', ParseIntPipe) id: number,
    @Query() queries: QueryOrganizationCouponRequestDto,
  ) {
    return this.organizationService.findCoupons(id, queries);
  }

  @ApiOperation({
    summary: '[ADMIN] 단체 쿠폰 등록',
    description:
      '단체 코드를 등록한 회원은 기간 내 손님 불러오기에서 인당 사용 개수만큼 사용할 수 있다.',
  })
  @CustomApiCreatedResponse(OrganizationCouponResponseDto)
  @AuthRoles(RoleEnum.ADMIN)
  @Post(':id/coupons')
  createCoupon(
    @Param('id', ParseIntPipe) id: number,
    @Body() requestDto: CreateOrganizationCouponRequestDto,
  ) {
    return this.organizationService.createCoupon(id, requestDto);
  }

  @ApiOperation({
    summary: '[ADMIN] 단체 쿠폰 사용 현황',
    description: '쿠폰을 사용한 회원과 손님 불러오기 발송 내용을 조회한다.',
  })
  @CustomApiOkResponse(OrganizationCouponUseResponseDto, true)
  @AuthRoles(RoleEnum.ADMIN)
  @Get(':id/coupons/:couponId/uses')
  findCouponUses(
    @Param('id', ParseIntPipe) id: number,
    @Param('couponId', ParseIntPipe) couponId: number,
    @Query() queries: QueryOrganizationCouponUseRequestDto,
  ) {
    return this.organizationService.findCouponUses(id, couponId, queries);
  }

  @ApiOperation({ summary: '[ADMIN] 단체 쿠폰 삭제' })
  @CustomApiOkResponse(OrganizationCouponResponseDto)
  @AuthRoles(RoleEnum.ADMIN)
  @Delete(':id/coupons/:couponId')
  removeCoupon(
    @Param('id', ParseIntPipe) id: number,
    @Param('couponId', ParseIntPipe) couponId: number,
  ) {
    return this.organizationService.removeCoupon(id, couponId);
  }
}
