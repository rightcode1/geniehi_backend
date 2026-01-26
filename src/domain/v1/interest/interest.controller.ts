import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { InterestService } from './interest.service';
import { CreateInterestRequestDto } from './dto/req/create-interest-request.dto';
import { UpdateInterestRequestDto } from './dto/req/update-interest-request.dto';
import { UpdateInterestChoiceRequestDto } from './dto/req/update-interest-choice-request.dto';
import { CustomApiCreatedResponse } from '../../../shared/decorator/custom-api-created-response.decorator';
import { InterestResponseDto } from './dto/res/interest-response.dto';
import { CustomApiOkResponse } from '../../../shared/decorator/custom-api-ok-response.decorator';
import { QueryFindAllInterestRequestDto } from './dto/req/query-find-all-interest-request.dto';
import {
  AuthPublic,
  AuthRoles,
} from '../../../shared/decorator/auth.decorator';
import { RoleEnum } from '../../../shared/enum/role.enum';
import { CustomRequest } from '../../../shared/interface/custom-request.interface';

@ApiTags('Interest - 관심 정보')
@Controller('interest')
export class InterestController {
  constructor(private readonly interestService: InterestService) {}

  @ApiOperation({
    summary: '관심 등록',
    description: '비회원/회원 모두 관심 카테고리와 지역을 등록합니다.',
  })
  @CustomApiCreatedResponse(InterestResponseDto)
  @Post()
  @AuthPublic()
  create(
    @Req() req: Request & { user?: { sub: number } },
    @Body() requestDto: CreateInterestRequestDto,
  ) {
    const userId = req.user?.sub;
    return this.interestService.create(userId, requestDto);
  }

  @ApiOperation({
    summary: '관심 전체 조회',
    description: '관심 전체 조회한다.',
  })
  @CustomApiOkResponse(InterestResponseDto, true)
  @AuthPublic()
  @Get()
  findAll(@Query() queries: QueryFindAllInterestRequestDto) {
    return this.interestService.findAll(queries);
  }

  @ApiOperation({
    summary: '관심 단건 조회',
    description: '관심 단건 조회한다.',
  })
  @CustomApiOkResponse(InterestResponseDto, true)
  @AuthPublic()
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.interestService.findOne(+id);
  }

  // update/remove는 관리자만 유지(권장)
  @ApiOperation({
    summary: '관심 대표 변경(토큰)',
    description: '토큰으로 대표 여부를 변경한다.',
  })
  @CustomApiOkResponse(InterestResponseDto)
  @AuthPublic()
  @Patch(':id/choice')
  updateChoiceByToken(
    @Param('id') id: string,
    @Query('token') token: string,
    @Body() requestDto: UpdateInterestChoiceRequestDto,
  ) {
    return this.interestService.updateChoiceByToken(+id, token, requestDto);
  }

  @ApiOperation({
    summary: '[ADMIN] 관심 수정',
    description: '관심을 수정한다',
  })
  @CustomApiOkResponse(InterestResponseDto)
  @AuthRoles(RoleEnum.ADMIN)
  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() requestDto: UpdateInterestRequestDto,
  ) {
    return this.interestService.update(+id, requestDto);
  }

  @ApiOperation({
    summary: '관심 삭제(토큰)',
    description: '대표 관심이 아닌 경우 토큰으로 관심을 삭제한다.',
  })
  @CustomApiOkResponse(InterestResponseDto)
  @AuthPublic()
  @Delete(':id')
  removeByToken(@Param('id') id: string, @Query('token') token: string) {
    return this.interestService.removeByToken(+id, token);
  }

  @ApiOperation({
    summary: '[ADMIN] 관심 삭제',
    description: '관심을 삭제한다.',
  })
  @CustomApiOkResponse(InterestResponseDto)
  @AuthRoles(RoleEnum.ADMIN)
  @Delete(':id/admin')
  remove(@Param('id') id: string) {
    return this.interestService.remove(+id);
  }
}
