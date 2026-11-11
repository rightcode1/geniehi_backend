import { Body, Controller, Get, Patch, Res } from '@nestjs/common';
import type { Response } from 'express';
import { ApiOperation, ApiTags } from '@nestjs/swagger';

import { TermsService } from './terms.service';
import { UpdateTermsRequestDto } from './dto/req/update-terms-request.dto';
import { TermsResponseDto } from './dto/res/terms-response.dto';

import { CustomApiOkResponse } from '../../../shared/decorator/custom-api-ok-response.decorator';
import { AuthPublic, AuthRoles } from '../../../shared/decorator/auth.decorator';
import { RoleEnum } from '../../../shared/enum/role.enum';

@ApiTags('Terms - 이용약관')
@Controller('terms')
export class TermsController {
  constructor(private readonly termsService: TermsService) {}

  @ApiOperation({
    summary: '[PUBLIC] 이용약관 조회',
    description: '이용약관 내용을 조회한다.',
  })
  @CustomApiOkResponse(TermsResponseDto)
  @AuthPublic()
  @Get()
  get() {
    return this.termsService.get();
  }

  /**
   * 이용약관 웹페이지 (스토어 심사 등에 제출하는 이용약관 URL)
   * 응답 인터셉터를 거치지 않도록 @Res() 로 HTML 을 직접 보낸다.
   */
  @ApiOperation({
    summary: '[PUBLIC] 이용약관 웹페이지',
    description: '이용약관을 브라우저에서 볼 수 있는 HTML 페이지로 반환한다.',
  })
  @AuthPublic()
  @Get('page')
  async page(@Res() res: Response) {
    const html = await this.termsService.getPageHtml();
    res.type('html').send(html);
  }

  @ApiOperation({
    summary: '[ADMIN] 이용약관 수정',
    description: '이용약관 내용을 수정한다.',
  })
  @CustomApiOkResponse(TermsResponseDto)
  @AuthRoles(RoleEnum.ADMIN)
  @Patch()
  update(@Body() dto: UpdateTermsRequestDto) {
    return this.termsService.update(dto);
  }
}
