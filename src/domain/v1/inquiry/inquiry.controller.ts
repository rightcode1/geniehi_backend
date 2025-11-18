import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { InquiryService } from './inquiry.service';
import { CreateInquiryRequestDto } from './dto/req/create-inquiry-request.dto';
import { UpdateInquiryRequestDto } from './dto/req/update-inquiry-request.dto';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { CustomApiCreatedResponse } from '../../../shared/decorator/custom-api-created-response.decorator';
import { InquiryResponseDto } from './dto/res/inquiry-response.dto';
import { AuthPublic } from '../../../shared/decorator/auth.decorator';
import { CustomApiOkResponse } from '../../../shared/decorator/custom-api-ok-response.decorator';
import { QueryFindAllInquiryRequestDto } from './dto/req/query-find-all-inquiry-request.dto';

@ApiTags('Inquiry - 문의 정보')
@Controller('inquiry')
export class InquiryController {
  constructor(private readonly inquiryService: InquiryService) {}

  @ApiOperation({
    summary: '문의 등록',
    description: '문의를 등록합니다.',
  })
  @CustomApiCreatedResponse(InquiryResponseDto)
  @AuthPublic()
  @Post()
  create(@Body() requestDto: CreateInquiryRequestDto) {
    return this.inquiryService.create(requestDto);
  }

  @ApiOperation({
    summary: '문의 전체 조회',
    description: '문의 전체 조회한다.',
  })
  @CustomApiOkResponse(InquiryResponseDto, true)
  @AuthPublic()
  @Get()
  findAll(@Query() queries: QueryFindAllInquiryRequestDto) {
    return this.inquiryService.findAll(queries);
  }

  @ApiOperation({
    summary: '문의 단건 조회',
    description: '문의 단건 조회한다.',
  })
  @CustomApiOkResponse(InquiryResponseDto, true)
  @AuthPublic()
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.inquiryService.findOne(+id);
  }

  @ApiOperation({
    summary: '[ADMIN] 문의 수정',
    description: '문의 수정한다',
  })
  @CustomApiOkResponse(InquiryResponseDto)
  @Patch(':id')
  update(@Param('id') id: string, @Body() requestDto: UpdateInquiryRequestDto) {
    return this.inquiryService.update(+id, requestDto);
  }

  @ApiOperation({
    summary: '문의 삭제',
    description: '문의를 삭제한다. ',
  })
  @CustomApiOkResponse(InquiryResponseDto)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.inquiryService.remove(+id);
  }
}
