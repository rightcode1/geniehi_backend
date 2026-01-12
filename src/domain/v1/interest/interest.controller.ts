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
import { CustomApiCreatedResponse } from '../../../shared/decorator/custom-api-created-response.decorator';
import { InterestResponseDto } from './dto/res/interest-response.dto';
import { CustomApiOkResponse } from '../../../shared/decorator/custom-api-ok-response.decorator';
import { QueryFindAllInterestRequestDto } from './dto/req/query-find-all-interest-request.dto';
import {
  AuthRoles,
  AuthPublic,
} from '../../../shared/decorator/auth.decorator';
import { RoleEnum } from '../../../shared/enum/role.enum';
import { CustomRequest } from '../../../shared/interface/custom-request.interface';

@ApiTags('Interest - 관심 정보')
@Controller('interest')
export class InterestController {
  constructor(private readonly interestService: InterestService) {}

  @ApiOperation({
    summary: '관심 등록',
    description: '관심 카테고리와 지역을 등록합니다.',
  })
  @CustomApiCreatedResponse(InterestResponseDto)
  @AuthRoles(RoleEnum.USER, RoleEnum.BUSINESS, RoleEnum.ADMIN) // ✅ 로그인 필요
  @Post()
  create(
    @Req() req: CustomRequest,
    @Body() requestDto: CreateInterestRequestDto,
  ) {
    return this.interestService.create(req.user.sub, requestDto); // ✅ userId 전달
  }

  // 나머지는 일단 그대로 둬도 됨
  @ApiOperation({
    summary: '관심 전체 조회',
    description: '관심 그룹 전체 조회한다.',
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

  // update/remove도 권한 붙이는 걸 추천(아래 참고)
  @ApiOperation({
    summary: '[ADMIN] 관심 수정',
    description: '관심을 수정한다',
  })
  @CustomApiOkResponse(InterestResponseDto)
  @AuthRoles(RoleEnum.ADMIN) // ✅ 권장
  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() requestDto: UpdateInterestRequestDto,
  ) {
    return this.interestService.update(+id, requestDto);
  }

  @ApiOperation({
    summary: '관심 삭제',
    description: '관심을 삭제한다. ',
  })
  @CustomApiOkResponse(InterestResponseDto)
  @AuthRoles(RoleEnum.ADMIN) // ✅ 권장
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.interestService.remove(+id);
  }
}
