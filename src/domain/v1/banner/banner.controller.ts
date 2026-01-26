import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UploadedFile,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { FilesInterceptor, FileInterceptor } from '@nestjs/platform-express';

import { BannerService } from './banner.service';

import { CreateBannerRequestDto } from './dto/req/create-banner-request.dto';
import { UpdateBannerRequestDto } from './dto/req/update-banner-request.dto';
import { QueryFindAllBannerRequestDto } from './dto/req/query-find-all-banner-request.dto';
import { BannerResponseDto } from './dto/res/banner-response.dto';

import { CustomApiCreatedResponse } from '../../../shared/decorator/custom-api-created-response.decorator';
import { CustomApiOkResponse } from '../../../shared/decorator/custom-api-ok-response.decorator';
import { CustomApiFileRequest } from '../../../shared/decorator/custom-api-file-request.decorator';
import { ResponseDto } from '../../../shared/dto/response.dto';

import {
  AuthPublic,
  AuthRoles,
} from '../../../shared/decorator/auth.decorator';
import { RoleEnum } from '../../../shared/enum/role.enum';
import { S3Utils } from '../../../shared/utils/s3.utils';

@ApiTags('Banner - 광고 배너')
@Controller('banner')
export class BannerController {
  constructor(private readonly bannerService: BannerService) {}

  @ApiOperation({
    summary: '[ADMIN, BUSINESS] 광고 배너 생성',
    description: '광고 배너를 생성한다. (name, diff, url?, active)',
  })
  @CustomApiCreatedResponse(BannerResponseDto)
  @AuthRoles(RoleEnum.ADMIN, RoleEnum.BUSINESS)
  @Post()
  create(@Body() dto: CreateBannerRequestDto) {
    return this.bannerService.create(dto);
  }

  @ApiOperation({
    summary: '[NONE] 광고 배너 전체 조회',
    description:
      '광고 배너를 페이지네이션으로 조회한다. 검색어(name, diff) + active 필터 지원.',
  })
  @CustomApiOkResponse(BannerResponseDto, true)
  @AuthPublic()
  @Get()
  findAll(@Query() queries: QueryFindAllBannerRequestDto) {
    return this.bannerService.findAll(queries);
  }

  @ApiOperation({
    summary: '[PUBLIC] 배너 노출수 증가',
    description: '배너 노출수를 1 증가시킨다.',
  })
  @CustomApiOkResponse(BannerResponseDto)
  @AuthPublic()
  @Patch(':id/impression')
  incrementImpression(@Param('id') id: string) {
    return this.bannerService.incrementImpression(+id);
  }

  @ApiOperation({
    summary: '[PUBLIC] 배너 조회수 증가',
    description: '배너 조회수를 1 증가시킨다.',
  })
  @CustomApiOkResponse(BannerResponseDto)
  @AuthPublic()
  @Patch(':id/click')
  incrementClick(@Param('id') id: string) {
    return this.bannerService.incrementClick(+id);
  }

  @ApiOperation({
    summary: '[NONE] 광고 배너 단건 조회',
    description: '광고 배너 단건 상세를 조회한다.',
  })
  @CustomApiOkResponse(BannerResponseDto)
  @AuthPublic()
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.bannerService.findOne(+id);
  }

  @ApiOperation({
    summary: '[ADMIN, BUSINESS] 광고 배너 수정',
    description: '광고 배너를 수정한다.',
  })
  @CustomApiOkResponse(BannerResponseDto)
  @AuthRoles(RoleEnum.ADMIN, RoleEnum.BUSINESS)
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateBannerRequestDto) {
    return this.bannerService.update(+id, dto);
  }

  // ========= 이미지 업로드 (다중) =========
  @ApiOperation({
    summary: '[ADMIN, BUSINESS] 광고 배너 이미지 등록 (최대 10장)',
    description:
      '배너 고유키를 전달받아 여러 장의 이미지를 등록한다. 썸네일이 비어있다면 첫 번째 업로드 이미지를 자동으로 썸네일로 지정한다.',
  })
  @CustomApiFileRequest({ isArray: true })
  @CustomApiCreatedResponse(ResponseDto)
  @AuthRoles(RoleEnum.ADMIN, RoleEnum.BUSINESS)
  @Post(':id/files')
  @UseInterceptors(
    FilesInterceptor('image', 10, S3Utils.multerConfig('banner/')),
  )
  registerFiles(
    @Param('id') id: string,
    @UploadedFiles() files: Express.MulterS3.File[],
  ) {
    return this.bannerService.registerFiles(+id, files);
  }

  // ========= 썸네일 업로드(단일) =========
  @ApiOperation({
    summary: '[ADMIN, BUSINESS] 광고 배너 썸네일 업로드(1장)',
    description: '이미지 1장을 업로드하고 해당 이미지를 썸네일로 지정한다.',
  })
  @CustomApiFileRequest()
  @CustomApiCreatedResponse(ResponseDto)
  @AuthRoles(RoleEnum.ADMIN, RoleEnum.BUSINESS)
  @Post(':id/thumbnail')
  @UseInterceptors(
    FileInterceptor('image', S3Utils.multerConfig('banner/thumbnail/')),
  )
  registerThumbnail(
    @Param('id') id: string,
    @UploadedFile() file: Express.MulterS3.File,
  ) {
    return this.bannerService.registerThumbnail(+id, file);
  }

  // ========= 썸네일 지정(기존 이미지 선택) =========
  @ApiOperation({
    summary: '[ADMIN, BUSINESS] 광고 배너 썸네일 지정(기존 이미지)',
    description: '이미 등록된 배너 이미지 중 하나를 썸네일로 지정한다.',
  })
  @CustomApiOkResponse(ResponseDto)
  @AuthRoles(RoleEnum.ADMIN, RoleEnum.BUSINESS)
  @Patch(':id/thumbnail/:imageId')
  setThumbnail(@Param('id') id: string, @Param('imageId') imageId: string) {
    return this.bannerService.setThumbnail(+id, +imageId);
  }

  // ========= 썸네일 해제 =========
  @ApiOperation({
    summary: '[ADMIN, BUSINESS] 광고 배너 썸네일 해제',
    description: '배너의 썸네일 설정을 제거한다.',
  })
  @CustomApiOkResponse(ResponseDto)
  @AuthRoles(RoleEnum.ADMIN, RoleEnum.BUSINESS)
  @Patch(':id/thumbnail/clear')
  clearThumbnail(@Param('id') id: string) {
    return this.bannerService.clearThumbnail(+id);
  }

  // ========= 이미지 삭제(단건) =========
  @ApiOperation({
    summary: '[ADMIN, BUSINESS] 광고 배너 이미지 삭제',
    description:
      '배너 이미지 고유키로 이미지를 삭제한다. (썸네일이면 썸네일도 해제)',
  })
  @CustomApiOkResponse(ResponseDto)
  @AuthRoles(RoleEnum.ADMIN, RoleEnum.BUSINESS)
  @Delete('file/:imageId')
  removeFile(@Param('imageId') imageId: string) {
    return this.bannerService.removeFile(+imageId);
  }

  // ========= 배너 삭제 =========
  @ApiOperation({
    summary: '[ADMIN, BUSINESS] 광고 배너 삭제',
    description: '광고 배너 자체를 삭제한다.',
  })
  @CustomApiOkResponse(BannerResponseDto)
  @AuthRoles(RoleEnum.ADMIN, RoleEnum.BUSINESS)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.bannerService.remove(+id);
  }
}
