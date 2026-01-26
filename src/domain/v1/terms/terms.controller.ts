import { Body, Controller, Get, Patch } from '@nestjs/common';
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
