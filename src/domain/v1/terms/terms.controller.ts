import { Body, Controller, Get, Patch, Query, Res } from '@nestjs/common';
import type { Response } from 'express';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { TermsService } from './terms.service';
import {
  QueryTermsRequestDto,
  UpdateTermsRequestDto,
} from './dto/req/update-terms-request.dto';
import { TermsResponseDto } from './dto/res/terms-response.dto';
import { CustomApiOkResponse } from '../../../shared/decorator/custom-api-ok-response.decorator';
import {
  AuthPublic,
  AuthRoles,
} from '../../../shared/decorator/auth.decorator';
import { RoleEnum } from '../../../shared/enum/role.enum';

@ApiTags('Terms - 약관')
@Controller('terms')
export class TermsController {
  constructor(private readonly termsService: TermsService) {}

  @ApiOperation({ summary: '[PUBLIC] 약관 조회' })
  @CustomApiOkResponse(TermsResponseDto)
  @AuthPublic()
  @Get()
  get(@Query() queries: QueryTermsRequestDto) {
    return this.termsService.get(queries.type);
  }

  /** 응답 인터셉터를 거치지 않도록 @Res() 로 HTML 을 직접 보낸다. */
  @ApiOperation({ summary: '[PUBLIC] 약관 웹페이지 (웹뷰·스토어 제출용)' })
  @AuthPublic()
  @Get('page')
  async page(@Query() queries: QueryTermsRequestDto, @Res() res: Response) {
    res.type('html').send(await this.termsService.getPageHtml(queries.type));
  }

  @ApiOperation({ summary: '[ADMIN] 약관 수정' })
  @CustomApiOkResponse(TermsResponseDto)
  @AuthRoles(RoleEnum.ADMIN)
  @Patch()
  update(@Body() dto: UpdateTermsRequestDto) {
    return this.termsService.update(dto);
  }
}
