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
} from '@nestjs/common';
import { DiscountService } from './discount.service';
import { CreateDiscountRequestDto } from './dto/req/create-discount-request.dto';
import { UpdateDiscountRequestDto } from './dto/req/update-discount-request.dto';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { DiscountResponseDto } from './dto/res/discount-response.dto';
import { CustomApiCreatedResponse } from '../../../shared/decorator/custom-api-created-response.decorator';
import {
  AuthPublic,
  AuthRoles,
  AuthUser,
} from '../../../shared/decorator/auth.decorator';
import { RoleEnum } from '../../../shared/enum/role.enum';
import { CustomApiOkResponse } from '../../../shared/decorator/custom-api-ok-response.decorator';
import { QueryFindAllDiscountRequestDto } from './dto/req/query-find-all-discount-request.dto';
import { CustomApiFileRequest } from '../../../shared/decorator/custom-api-file-request.decorator';
import { ResponseDto } from '../../../shared/dto/response.dto';
import { FilesInterceptor } from '@nestjs/platform-express';
import { S3Utils } from '../../../shared/utils/s3.utils';

@ApiTags('Discount - 할인 정보')
@Controller('discount')
export class DiscountController {
  constructor(private readonly discountService: DiscountService) {}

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
    summary: '[NONE] 할인 정보 전체 조회',
    description: '할인 정보를 전체 조회한다.',
  })
  @CustomApiOkResponse(DiscountResponseDto, true)
  @AuthPublic()
  @Get()
  findAll(
    @Query() queries: QueryFindAllDiscountRequestDto,
    @AuthUser() user?: any, // ✅ 선택적
  ) {
    return this.discountService.findAll(queries, user?.id); // ✅ 전달
  }

  @ApiOperation({
    summary: '[NONE] 할인 정보 단건 조회',
    description: '할인 정보를 단건 조회한다.',
  })
  @CustomApiOkResponse(DiscountResponseDto)
  @AuthPublic()
  @Get(':id')
  findOne(@Param('id') id: string, @AuthUser() user?: any) {
    return this.discountService.findOne(+id, user?.id); // ✅ 전달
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
    summary: '[ADMIN, USER] 할인 정보 이미지 등록 (최대 10장)',
    description:
      '할인 정보 고유키를 전달받아 해당 내역에 대한 이미지를 등록한다.\n\n배열로 전달받아 여러 장의 이미지를 등록할 수 있다.',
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
    summary: '[ADMIN, USER] 할인 정보 이미지 삭제',
    description:
      '할인 정보 이미지 고유키를 전달받아 해당하는 이미지를 삭제한다.',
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

  @ApiOperation({ summary: '[USER] 할인 찜 토글' })
  @AuthRoles(RoleEnum.USER, RoleEnum.BUSINESS)
  @Post(':id/bookmark')
  toggleBookmark(@Param('id') id: string, @AuthUser() user: any) {
    return this.discountService.toggleBookmark(user.id, +id);
  }

  @ApiOperation({ summary: '[USER] 내가 찜한 할인 리스트' })
  @AuthRoles(RoleEnum.USER)
  @Get('bookmarks/me')
  findMyBookmarks(
    @Query() queries: QueryFindAllDiscountRequestDto,
    @AuthUser() user: any,
  ) {
    return this.discountService.findMyBookmarks(user.id, queries);
  }
}
