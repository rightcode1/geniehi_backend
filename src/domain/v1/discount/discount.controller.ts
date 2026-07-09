// src/modules/discount/discount.controller.ts
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UploadedFiles,
  UseInterceptors,
  UnauthorizedException,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { FilesInterceptor } from '@nestjs/platform-express';

import { DiscountService } from './discount.service';
import { CreateDiscountRequestDto } from './dto/req/create-discount-request.dto';
import { UpdateDiscountRequestDto } from './dto/req/update-discount-request.dto';
import { DiscountResponseDto } from './dto/res/discount-response.dto';
import { DiscountImpressionRequestDto } from './dto/req/discount-impression-request.dto';
import { QueryFindAllDiscountRequestDto } from './dto/req/query-find-all-discount-request.dto';

import { CustomApiCreatedResponse } from '../../../shared/decorator/custom-api-created-response.decorator';
import { CustomApiOkResponse } from '../../../shared/decorator/custom-api-ok-response.decorator';
import {
  AuthPublic,
  AuthRoles,
  AuthUser,
} from '../../../shared/decorator/auth.decorator';
import { RoleEnum } from '../../../shared/enum/role.enum';
import { ResponseDto } from '../../../shared/dto/response.dto';
import { CustomApiFileRequest } from '../../../shared/decorator/custom-api-file-request.decorator';
import { S3Utils } from '../../../shared/utils/s3.utils';

@ApiTags('Discount - 할인 정보')
@Controller('discount')
export class DiscountController {
  constructor(private readonly discountService: DiscountService) {}

  /** JWT payload에서 userId 추출(id | userId | sub 모두 지원) */
  private extractUserId(user?: any): number | undefined {
    const raw = user?.id ?? user?.userId ?? user?.sub;
    const n = raw !== undefined ? Number(raw) : undefined;
    return Number.isFinite(n as number) ? (n as number) : undefined;
  }

  // =====================
  // CRUD
  // =====================

  @ApiOperation({
    summary: '[ADMIN, BUSINESS] 할인 정보 생성',
    description: '할인 정보를 생성한다. 관리자 및 업체만 등록 가능하다.',
  })
  @CustomApiCreatedResponse(DiscountResponseDto)
  @AuthRoles(RoleEnum.ADMIN, RoleEnum.BUSINESS)
  @Post()
  create(@Body() requestDto: CreateDiscountRequestDto) {
    return this.discountService.create(requestDto);
  }

  @ApiOperation({
    summary: '[PUBLIC] 할인 노출수 증가',
    description: '노출된 할인 리스트의 노출수를 1 증가시킨다.',
  })
  @CustomApiOkResponse(ResponseDto)
  @AuthPublic()
  @Patch('impression')
  incrementImpression(@Body() dto: DiscountImpressionRequestDto) {
    return this.discountService.incrementImpressionBulk(dto.discountIds);
  }

  @ApiOperation({
    summary: '[PUBLIC] 할인 클릭수 증가',
    description: '할인 클릭수를 1 증가시킨다.',
  })
  @CustomApiOkResponse(ResponseDto)
  @AuthPublic()
  @Patch(':id/click')
  incrementClick(@Param('id') id: string) {
    return this.discountService.incrementClick(+id);
  }

  @ApiOperation({
    summary: '[NONE] 할인 정보 전체 조회',
    description:
      '할인 정보를 전체 조회한다. (로그인 상태라면 isBookmarked/bookmarkCount가 포함됩니다)',
  })
  @CustomApiOkResponse(DiscountResponseDto, true)
  @AuthPublic()
  @Get()
  findAll(
    @Query() queries: QueryFindAllDiscountRequestDto,
    @AuthUser() user?: any,
  ) {
    const userId = this.extractUserId(user);
    console.log('[DISCOUNT][LIST] userId=', user?.id);
    return this.discountService.findAll(queries, userId, user?.role);
  }

  @ApiOperation({
    summary: '[NONE] 할인 정보 단건 조회',
    description:
      '할인 정보를 단건 조회한다. (로그인 상태라면 isBookmarked/bookmarkCount가 포함됩니다)',
  })
  @CustomApiOkResponse(DiscountResponseDto)
  @AuthPublic()
  @Get(':id')
  findOne(@Param('id') id: string, @AuthUser() user?: any) {
    const userId = this.extractUserId(user);
    return this.discountService.findOne(+id, userId, user?.role);
  }

  @ApiOperation({
    summary: '[ADMIN, BUSINESS] 할인 정보 수정',
    description: '할인 정보를 수정한다. 관리자 및 업체만 수정 가능하다.',
  })
  @CustomApiOkResponse(DiscountResponseDto)
  @AuthRoles(RoleEnum.ADMIN, RoleEnum.BUSINESS)
  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() requestDto: UpdateDiscountRequestDto,
  ) {
    return this.discountService.update(+id, requestDto);
  }

  @ApiOperation({
    summary: '[ADMIN, BUSINESS] 할인 정보 이미지 등록 (최대 10장)',
    description:
      '할인 정보 고유키를 전달받아 해당 내역에 대한 이미지를 등록한다. 배열로 여러 장 등록 가능.',
  })
  @CustomApiFileRequest({ isArray: true })
  @CustomApiCreatedResponse(ResponseDto)
  @AuthRoles(RoleEnum.ADMIN, RoleEnum.BUSINESS)
  @Post('files')
  @UseInterceptors(
    FilesInterceptor('image', 10, S3Utils.multerConfig('discount/')),
  )
  async registerFiles(
    @UploadedFiles() files: Express.MulterS3.File[],
    @Query('discountId') discountId: number,
  ) {
    return this.discountService.registerFiles(discountId, files);
  }

  @ApiOperation({
    summary: '[ADMIN, BUSINESS] 할인 정보 이미지 삭제',
    description: '할인 정보 이미지 고유키를 전달받아 해당하는 이미지를 삭제한다.',
  })
  @CustomApiOkResponse(ResponseDto)
  @AuthRoles(RoleEnum.ADMIN, RoleEnum.BUSINESS)
  @Delete('file/:id')
  async removeFiles(@Param('id') id: string) {
    return this.discountService.removeFile(+id);
  }

  @ApiOperation({
    summary: '[ADMIN, BUSINESS] 할인 정보 삭제',
    description: '할인 정보를 삭제한다. 관리자 및 업체만 삭제 가능하다.',
  })
  @CustomApiOkResponse(DiscountResponseDto)
  @AuthRoles(RoleEnum.ADMIN, RoleEnum.BUSINESS)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.discountService.remove(+id);
  }

  // =====================
  // 북마크
  // =====================

  @ApiOperation({ summary: '[USER|BUSINESS] 할인 찜 토글' })
  @AuthRoles(RoleEnum.USER, RoleEnum.BUSINESS)
  @Post(':id/bookmark')
  toggleBookmark(@Param('id') id: string, @AuthUser() user: any) {
    console.log('[DISCOUNT][BMK] userId=', user?.id, 'discountId=', id);
    const userId = this.extractUserId(user);
    if (!userId) throw new UnauthorizedException('토큰에 사용자 ID가 없습니다.');
    return this.discountService.toggleBookmark(userId, +id);
  }

  @ApiOperation({ summary: '[USER|BUSINESS] 내가 찜한 할인 리스트' })
  @AuthRoles(RoleEnum.USER, RoleEnum.BUSINESS)
  @Get('bookmarks/me')
  findMyBookmarks(
    @Query() queries: QueryFindAllDiscountRequestDto,
    @AuthUser() user: any,
  ) {
    const userId = this.extractUserId(user);
    if (!userId) throw new UnauthorizedException('토큰에 사용자 ID가 없습니다.');
    return this.discountService.findMyBookmarks(userId, queries);
  }
}
