import {
  Body,
  Controller,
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
import {
  OrganizationAdHistoryResponseDto,
  OrganizationCodeResponseDto,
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
}
