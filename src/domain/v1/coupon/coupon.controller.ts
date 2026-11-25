import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';

import { CustomApiCreatedResponse } from '../../../shared/decorator/custom-api-created-response.decorator';
import { CustomApiOkResponse } from '../../../shared/decorator/custom-api-ok-response.decorator';
import { AuthRoles } from '../../../shared/decorator/auth.decorator';
import { RoleEnum } from '../../../shared/enum/role.enum';
import { CustomRequest } from '../../../shared/interface/custom-request.interface';
import { CouponService } from './coupon.service';
import { CreateCouponRequestDto } from './dto/req/create-coupon-request.dto';
import { CreateBulkCouponRequestDto } from './dto/req/create-bulk-coupon-request.dto';
import { QueryCouponRequestDto } from './dto/req/query-coupon-request.dto';
import { PurchaseCouponRequestDto } from './dto/req/purchase-coupon-request.dto';
import { CouponResponseDto } from './dto/res/coupon-response.dto';

@ApiTags('Coupon - 광고 쿠폰')
@Controller('coupon')
export class CouponController {
  constructor(private readonly couponService: CouponService) {}

  private userIdOf(request: CustomRequest) {
    const userId = request.user?.sub;
    if (!userId) throw new BadRequestException('userId가 없습니다.');
    return userId;
  }

  @ApiOperation({ summary: '[ADMIN] 쿠폰 생성' })
  @CustomApiCreatedResponse(CouponResponseDto)
  @AuthRoles(RoleEnum.ADMIN)
  @Post()
  create(@Body() dto: CreateCouponRequestDto) {
    return this.couponService.create(dto);
  }

  @ApiOperation({
    summary: '[ADMIN] 쿠폰 일괄 생성',
    description: '같은 쿠폰을 여러 업체에 한 번에 발급한다. (업체마다 1장)',
  })
  @AuthRoles(RoleEnum.ADMIN)
  @Post('bulk')
  createBulk(@Body() dto: CreateBulkCouponRequestDto) {
    return this.couponService.createBulk(dto);
  }

  @ApiOperation({
    summary: '[BUSINESS] 반경 쿠폰 구매',
    description:
      '인앱 결제 완료 후 호출한다. 내 업체에 반경 쿠폰을 발급한다. (유효기간 1년)',
  })
  @CustomApiCreatedResponse(CouponResponseDto)
  @AuthRoles(RoleEnum.BUSINESS)
  @Post('purchase')
  purchase(
    @Req() request: CustomRequest,
    @Body() dto: PurchaseCouponRequestDto,
  ) {
    return this.couponService.purchase(this.userIdOf(request), dto);
  }

  @ApiOperation({ summary: '[BUSINESS] 내 업체 쿠폰 목록' })
  @CustomApiOkResponse(CouponResponseDto, true)
  @AuthRoles(RoleEnum.BUSINESS)
  @Get('me')
  findMine(
    @Req() request: CustomRequest,
    @Query() query: QueryCouponRequestDto,
  ) {
    return this.couponService.findMine(this.userIdOf(request), query);
  }

  @ApiOperation({ summary: '[ADMIN] 쿠폰 목록 조회' })
  @CustomApiOkResponse(CouponResponseDto, true)
  @AuthRoles(RoleEnum.ADMIN)
  @Get()
  findAll(@Query() query: QueryCouponRequestDto) {
    return this.couponService.findAll(query);
  }

  @ApiOperation({ summary: '[ADMIN] 쿠폰 단건 조회' })
  @CustomApiOkResponse(CouponResponseDto)
  @AuthRoles(RoleEnum.ADMIN)
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.couponService.findOne(+id);
  }

  @ApiOperation({
    summary: '[ADMIN] 쿠폰 사용 처리',
    description:
      '광고 발송 시 사용 처리는 서버가 직접 한다. 관리자 수동 처리용.',
  })
  @CustomApiOkResponse(CouponResponseDto)
  @AuthRoles(RoleEnum.ADMIN)
  @Patch(':id/use')
  use(@Param('id') id: string, @Body('companyId') companyId?: number) {
    return this.couponService.use(
      +id,
      companyId ? Number(companyId) : undefined,
    );
  }

  @ApiOperation({ summary: '[ADMIN] 쿠폰 삭제' })
  @CustomApiOkResponse(CouponResponseDto)
  @AuthRoles(RoleEnum.ADMIN)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.couponService.remove(+id);
  }
}
