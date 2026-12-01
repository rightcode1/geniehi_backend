import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthRoles, AuthUser } from '../../../shared/decorator/auth.decorator';
import { CustomApiOkResponse } from '../../../shared/decorator/custom-api-ok-response.decorator';
import { RoleEnum } from '../../../shared/enum/role.enum';
import { CustomJwtPayload } from '../../../shared/interface/jwt-payload.interface';
import { S3Utils } from '../../../shared/utils/s3.utils';
import { InquiryService } from './inquiry.service';
import {
  CreateInquiryRequestDto,
  QueryInquiryAdminRequestDto,
  QueryInquiryRequestDto,
  ReplyInquiryRequestDto,
} from './dto/req/inquiry-request.dto';
import { InquiryResponseDto } from './dto/res/inquiry-response.dto';

@ApiTags('Inquiry - 1:1 문의')
@Controller('inquiry')
export class InquiryController {
  constructor(private readonly inquiryService: InquiryService) {}

  @ApiOperation({ summary: '문의 작성', description: 'images 최대 3장' })
  @ApiConsumes('multipart/form-data')
  @CustomApiOkResponse(InquiryResponseDto)
  @UseInterceptors(
    FilesInterceptor('images', 3, S3Utils.multerConfig('inquiry/')),
  )
  @Post()
  create(
    @AuthUser() user: CustomJwtPayload,
    @Body() requestDto: CreateInquiryRequestDto,
    @UploadedFiles() files: Express.MulterS3.File[] = [],
  ) {
    return this.inquiryService.create(user.sub, requestDto, files);
  }

  @ApiOperation({ summary: '내 문의 목록' })
  @CustomApiOkResponse(InquiryResponseDto, true)
  @Get()
  findMine(
    @AuthUser() user: CustomJwtPayload,
    @Query() queries: QueryInquiryRequestDto,
  ) {
    return this.inquiryService.findMine(user.sub, queries);
  }

  @ApiOperation({ summary: '[ADMIN] 전체 문의' })
  @AuthRoles(RoleEnum.ADMIN)
  @Get('admin/all')
  adminFindAll(@Query() queries: QueryInquiryAdminRequestDto) {
    return this.inquiryService.adminFindAll(queries);
  }

  @ApiOperation({ summary: '[ADMIN] 문의 답변' })
  @AuthRoles(RoleEnum.ADMIN)
  @Patch('admin/:id/reply')
  adminReply(
    @Param('id', ParseIntPipe) id: number,
    @Body() requestDto: ReplyInquiryRequestDto,
  ) {
    return this.inquiryService.adminReply(id, requestDto);
  }

  @ApiOperation({ summary: '내 문의 상세' })
  @CustomApiOkResponse(InquiryResponseDto)
  @Get(':id')
  findMineOne(
    @AuthUser() user: CustomJwtPayload,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.inquiryService.findMineOne(user.sub, id);
  }
}
