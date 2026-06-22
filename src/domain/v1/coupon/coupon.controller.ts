import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';

import { CustomApiCreatedResponse } from '../../../shared/decorator/custom-api-created-response.decorator';
import { CustomApiOkResponse } from '../../../shared/decorator/custom-api-ok-response.decorator';
import { AuthPublic, AuthRoles } from '../../../shared/decorator/auth.decorator';
import { RoleEnum } from '../../../shared/enum/role.enum';
import { CouponService } from './coupon.service';
import { CreateCouponRequestDto } from './dto/req/create-coupon-request.dto';
import { QueryCouponRequestDto } from './dto/req/query-coupon-request.dto';
import { CouponResponseDto } from './dto/res/coupon-response.dto';

@ApiTags('Coupon - 광고 쿠폰')
@Controller('coupon')
export class CouponController {
  constructor(private readonly couponService: CouponService) {}

  @ApiOperation({ summary: '[ADMIN] 쿠폰 생성' })
  @CustomApiCreatedResponse(CouponResponseDto)
  @AuthRoles(RoleEnum.ADMIN)
  @Post()
  create(@Body() dto: CreateCouponRequestDto) {
    return this.couponService.create(dto);
  }

  @ApiOperation({ summary: '[PUBLIC] 쿠폰 목록 조회' })
  @CustomApiOkResponse(CouponResponseDto, true)
  @AuthPublic()
  @Get()
  findAll(@Query() query: QueryCouponRequestDto) {
    return this.couponService.findAll(query);
  }

  @ApiOperation({ summary: '[PUBLIC] 쿠폰 단건 조회' })
  @CustomApiOkResponse(CouponResponseDto)
  @AuthPublic()
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.couponService.findOne(+id);
  }

  @ApiOperation({ summary: '[PUBLIC] 쿠폰 사용 처리' })
  @CustomApiOkResponse(CouponResponseDto)
  @AuthPublic()
  @Patch(':id/use')
  use(@Param('id') id: string, @Body('companyId') companyId?: number) {
    return this.couponService.use(+id, companyId ? Number(companyId) : undefined);
  }

  @ApiOperation({ summary: '[ADMIN] 쿠폰 삭제' })
  @CustomApiOkResponse(CouponResponseDto)
  @AuthRoles(RoleEnum.ADMIN)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.couponService.remove(+id);
  }
}
