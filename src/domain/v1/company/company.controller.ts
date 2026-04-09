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
import { CompanyService } from './company.service';
import { CreateCompanyRequestDto } from './dto/req/create-company-request.dto';
import { UpdateCompanyRequestDto } from './dto/req/update-company-request.dto';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { CustomApiCreatedResponse } from '../../../shared/decorator/custom-api-created-response.decorator';
import { CompanyResponseDto } from './dto/res/company-response.dto';
import {
  AuthPublic,
  AuthRoles,
} from '../../../shared/decorator/auth.decorator';
import { RoleEnum } from '../../../shared/enum/role.enum';
import { CustomApiOkResponse } from '../../../shared/decorator/custom-api-ok-response.decorator';
import { QueryFindAllCompanyRequestDto } from './dto/req/query-find-all-company-request.dto';
import { QueryCompanyNearbyRequestDto } from './dto/req/query-company-nearby-request.dto';
import { QueryCompanyStatRequestDto } from './dto/req/query-company-stat-request.dto';
import { CompanyStatResponseDto } from './dto/res/company-stat-response.dto';
import { CustomApiFileRequest } from '../../../shared/decorator/custom-api-file-request.decorator';
import { ResponseDto } from '../../../shared/dto/response.dto';
import { FilesInterceptor } from '@nestjs/platform-express';
import { S3Utils } from '../../../shared/utils/s3.utils';
import { UpdateCompanyImageOrderRequestDto } from './dto/req/update-company-image-order-request.dto';
import { CommonImageResponseDto } from '../../../shared/dto/common-image-response.dto';

@ApiTags('Company - 업체')
@Controller('company')
export class CompanyController {
  constructor(private readonly companyService: CompanyService) {}

  @ApiOperation({
    summary: '[ADMIN] 업체 등록',
    description: '업체를 등록한다. 관리자만 등록할 수 있다.',
  })
  @CustomApiCreatedResponse(CompanyResponseDto)
  @AuthRoles(RoleEnum.ADMIN, RoleEnum.BUSINESS)
  @Post()
  create(@Body() requestDto: CreateCompanyRequestDto) {
    return this.companyService.create(requestDto);
  }

  @ApiOperation({
    summary: '[NONE] 업체 전체 조회',
    description: '업체를 전체 조회한다.',
  })
  @CustomApiOkResponse(CompanyResponseDto, true)
  @AuthPublic()
  @Get()
  findAll(@Query() queries: QueryFindAllCompanyRequestDto) {
    return this.companyService.findAll(queries);
  }

  @ApiOperation({
    summary: '[NONE] 주변 업체 조회',
    description: '위도/경도와 반경 기준으로 주변 업체를 조회한다.',
  })
  @CustomApiOkResponse(CompanyResponseDto, true)
  @AuthPublic()
  @Get('nearby')
  findNearby(@Query() queries: QueryCompanyNearbyRequestDto) {
    return this.companyService.findNearby(queries);
  }

  @ApiOperation({
    summary: '[ADMIN] 업체 통계 조회',
    description: '기간별 업체 노출/클릭 통계를 조회한다.',
  })
  @CustomApiOkResponse(CompanyStatResponseDto)
  @AuthRoles(RoleEnum.ADMIN)
  @Get(':id/stats')
  getStats(
    @Param('id') id: string,
    @Query() queries: QueryCompanyStatRequestDto,
  ) {
    return this.companyService.getStats(+id, queries.startDate, queries.endDate);
  }

  @ApiOperation({
    summary: '[NONE] 업체 단건 조회',
    description: '업체를 단건 조회한다.',
  })
  @CustomApiOkResponse(CompanyResponseDto, true)
  @AuthPublic()
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.companyService.findOne(+id);
  }

  @ApiOperation({
    summary: '[ADMIN] 업체 수정',
    description: '업체를 수정한다. 관리자만 수정가능하다.',
  })
  @CustomApiOkResponse(CompanyResponseDto)
  @AuthRoles(RoleEnum.ADMIN, RoleEnum.BUSINESS)
  @Patch(':id')
  update(@Param('id') id: string, @Body() requestDto: UpdateCompanyRequestDto) {
    return this.companyService.update(+id, requestDto);
  }

  @ApiOperation({
    summary: '[ADMIN, USER] 업체 이미지 등록 (최대 10장)',
    description:
      '업체 고유키를 전달받아 해당 내역에 대한 이미지를 등록한다.\n\n배열로 전달받아 여러 장의 이미지를 등록할 수 있다.',
  })
  @CustomApiFileRequest({ isArray: true })
  @CustomApiCreatedResponse(CommonImageResponseDto, true)
  @AuthRoles(RoleEnum.ADMIN, RoleEnum.BUSINESS)
  @Post('files')
  @UseInterceptors(
    FilesInterceptor('image', 10, S3Utils.multerConfig('company/')),
  )
  async registerFiles(
    @UploadedFiles() files: Express.MulterS3.File[],
    @Query('companyId') companyId: number,
  ) {
    return this.companyService.registerFiles(companyId, files);
  }

  @ApiOperation({
    summary: '[ADMIN, USER] 업체 이미지 순서 변경',
    description: '업체 이미지 노출 순서를 변경한다.',
  })
  @CustomApiOkResponse(ResponseDto)
  @AuthRoles(RoleEnum.ADMIN, RoleEnum.BUSINESS)
  @Patch(':id/files/order')
  async updateFileOrders(
    @Param('id') id: string,
    @Body() requestDto: UpdateCompanyImageOrderRequestDto,
  ) {
    return this.companyService.updateFileOrders(+id, requestDto.imageIds);
  }

  @ApiOperation({
    summary: '[ADMIN, USER] 업체 이미지 삭제',
    description: '업체 이미지 고유키를 전달받아 해당하는 이미지를 삭제한다.',
  })
  @CustomApiOkResponse(ResponseDto)
  @AuthRoles(RoleEnum.ADMIN, RoleEnum.BUSINESS)
  @Delete('file/:id')
  async removeFiles(@Param('id') id: string) {
    return this.companyService.removeFile(+id);
  }

  @ApiOperation({
    summary: '[ADMIN] 업체 삭제',
    description: '업체를 삭제한다. 관리자만 삭제 가능하다.',
  })
  @CustomApiOkResponse(CompanyResponseDto)
  @AuthRoles(RoleEnum.ADMIN, RoleEnum.BUSINESS)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.companyService.remove(+id);
  }
}
