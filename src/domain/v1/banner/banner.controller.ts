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
import { BannerService } from './banner.service';
import { CreateBannerRequestDto } from './dto/req/create-banner-request.dto';
import { UpdateBannerRequestDto } from './dto/req/update-banner-request.dto';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { BannerResponseDto } from './dto/res/banner-response.dto';
import { CustomApiCreatedResponse } from '../../../shared/decorator/custom-api-created-response.decorator';
import {
  AuthPublic,
  AuthRoles,
} from '../../../shared/decorator/auth.decorator';
import { RoleEnum } from '../../../shared/enum/role.enum';
import { CustomApiOkResponse } from '../../../shared/decorator/custom-api-ok-response.decorator';
import { QueryFindAllBannerRequestDto } from './dto/req/query-find-all-banner-request.dto';
import { CustomApiFileRequest } from '../../../shared/decorator/custom-api-file-request.decorator';
import { ResponseDto } from '../../../shared/dto/response.dto';
import { FilesInterceptor } from '@nestjs/platform-express';
import { S3Utils } from '../../../shared/utils/s3.utils';

@ApiTags('Banner - 광고 배너')
@Controller('banner')
export class BannerController {
  constructor(private readonly bannerService: BannerService) {}

  @ApiOperation({
    summary: '[ADMIN, BUSINESS] 광고 배너 생성',
    description: '광고 배너를 생성한다. 관리자 및 업체만 등록 가능하다.',
  })
  @CustomApiCreatedResponse(BannerResponseDto)
  @AuthRoles(RoleEnum.ADMIN, RoleEnum.BUSINESS)
  @Post()
  create(@Body() requestDto: CreateBannerRequestDto) {
    return this.bannerService.create(requestDto);
  }

  @ApiOperation({
    summary: '[NONE] 광고 배너 전체 조회',
    description: '광고 배너를 전체 조회한다.',
  })
  @CustomApiOkResponse(BannerResponseDto, true)
  @AuthPublic()
  @Get()
  findAll(@Query() queries: QueryFindAllBannerRequestDto) {
    return this.bannerService.findAll(queries);
  }

  @ApiOperation({
    summary: '[NONE] 광고 배너 단건 조회',
    description: '광고 배너를 단건 조회한다.',
  })
  @CustomApiOkResponse(BannerResponseDto)
  @AuthPublic()
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.bannerService.findOne(+id);
  }

  @ApiOperation({
    summary: '[ADMIN, BUSINESS] 광고 배너 수정',
    description: '광고 배너를 수정한다. 관리자 및 업체만 수정 가능하다.',
  })
  @CustomApiOkResponse(BannerResponseDto)
  @AuthRoles(RoleEnum.ADMIN, RoleEnum.BUSINESS)
  @Patch(':id')
  update(@Param('id') id: string, @Body() requestDto: UpdateBannerRequestDto) {
    return this.bannerService.update(+id, requestDto);
  }

  @ApiOperation({
    summary: '[ADMIN, BUSINESS] 광고 배너 이미지 등록 (최대 10장)',
    description:
      '배너 고유키를 전달받아 해당 배너의 이미지를 등록한다.\n\n배열로 전달받아 여러 장의 이미지를 등록할 수 있다.',
  })
  @CustomApiFileRequest({ isArray: true })
  @CustomApiCreatedResponse(ResponseDto)
  @AuthRoles(RoleEnum.ADMIN, RoleEnum.BUSINESS)
  @Post('files')
  @UseInterceptors(
    FilesInterceptor('image', 10, S3Utils.multerConfig('banner/')),
  )
  async registerFiles(
    @UploadedFiles() files: Express.MulterS3.File[],
    @Query('bannerId') bannerId: number,
  ) {
    return this.bannerService.registerFiles(bannerId, files);
  }

  @ApiOperation({
    summary: '[ADMIN, BUSINESS] 광고 배너 이미지 삭제',
    description: '배너 이미지 고유키를 전달받아 해당 이미지를 삭제한다.',
  })
  @CustomApiOkResponse(ResponseDto)
  @AuthRoles(RoleEnum.ADMIN, RoleEnum.BUSINESS)
  @Delete('file/:id')
  async removeFiles(@Param('id') id: string) {
    return this.bannerService.removeFile(+id);
  }

  @ApiOperation({
    summary: '[ADMIN, BUSINESS] 광고 배너 삭제',
    description: '광고 배너를 삭제한다. 관리자 및 업체만 삭제 가능하다.',
  })
  @CustomApiOkResponse(BannerResponseDto)
  @AuthRoles(RoleEnum.ADMIN, RoleEnum.BUSINESS)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.bannerService.remove(+id);
  }
}
