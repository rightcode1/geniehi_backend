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
import { ApiOperation, ApiTags } from '@nestjs/swagger';

import { CreateTemplateRequestDto } from './dto/req/create-template-request.dto';
import { UpdateTemplateRequestDto } from './dto/req/update-template-request.dto';
import { QueryFindAllTemplateRequestDto } from './dto/req/query-find-all-template-request.dto';
import { TemplateResponseDto } from './dto/res/template-response.dto';

import { CustomApiCreatedResponse } from '../../../shared/decorator/custom-api-created-response.decorator';
import { CustomApiOkResponse } from '../../../shared/decorator/custom-api-ok-response.decorator';
import { ResponseDto } from '../../../shared/dto/response.dto';

import {
  AuthPublic,
  AuthRoles,
} from '../../../shared/decorator/auth.decorator';
import { RoleEnum } from '../../../shared/enum/role.enum';

import { TemplateService } from './template.service';

@ApiTags('Template - 템플릿')
@Controller('template')
export class TemplateController {
  constructor(private readonly templateService: TemplateService) {}

  @ApiOperation({
    summary: '[ADMIN] 템플릿 생성',
    description:
      '여러 할인(Discount)을 묶는 템플릿을 생성한다. (title, diff, latitude, longitude, distance, active, priority)',
  })
  @CustomApiCreatedResponse(TemplateResponseDto)
  @AuthRoles(RoleEnum.ADMIN, RoleEnum.BUSINESS)
  @Post()
  create(@Body() dto: CreateTemplateRequestDto) {
    return this.templateService.create(dto);
  }

  @ApiOperation({
    summary: '[NONE] 템플릿 전체 조회',
    description:
      '템플릿을 페이지네이션으로 조회한다. 검색/필터(예: title, diff, active) 지원.',
  })
  @CustomApiOkResponse(TemplateResponseDto, true)
  @AuthPublic()
  @Get()
  findAll(@Query() queries: QueryFindAllTemplateRequestDto) {
    return this.templateService.findAll(queries);
  }

  @ApiOperation({
    summary: '[NONE] 템플릿 단건 조회',
    description:
      '템플릿 상세를 조회한다. 연결된 할인(discounts) 리스트도 함께 반환된다.',
  })
  @CustomApiOkResponse(TemplateResponseDto)
  @AuthPublic()
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.templateService.findOne(+id);
  }

  @ApiOperation({
    summary: '[ADMIN, BUSINESS] 템플릿 수정',
    description: '템플릿 정보를 수정한다.',
  })
  @CustomApiOkResponse(TemplateResponseDto)
  @AuthRoles(RoleEnum.ADMIN, RoleEnum.BUSINESS)
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateTemplateRequestDto) {
    return this.templateService.update(+id, dto);
  }

  @ApiOperation({
    summary: '[ADMIN, BUSINESS] 템플릿 삭제',
    description: '템플릿을 삭제한다.',
  })
  @CustomApiOkResponse(ResponseDto)
  @AuthRoles(RoleEnum.ADMIN, RoleEnum.BUSINESS)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.templateService.remove(+id);
  }
}
