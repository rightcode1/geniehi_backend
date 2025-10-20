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
import { InterestService } from './interest.service';
import { CreateInterestRequestDto } from './dto/req/create-interest-request.dto';
import { UpdateInterestRequestDto } from './dto/req/update-interest-request.dto';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { CustomApiCreatedResponse } from '../../../shared/decorator/custom-api-created-response.decorator';
import { InterestResponseDto } from './dto/res/interest-response.dto';
import { AuthPublic } from '../../../shared/decorator/auth.decorator';
import { CustomApiOkResponse } from '../../../shared/decorator/custom-api-ok-response.decorator';
import { QueryFindAllInterestRequestDto } from './dto/req/query-find-all-interest-request.dto';

@ApiTags('Interest - 관심 정보')
@Controller('interest')
export class InterestController {
  constructor(private readonly interestService: InterestService) {}

  @ApiOperation({
    summary: '관심 등록',
    description: '관심 카테고리와 지역을 등록합니다.',
  })
  @CustomApiCreatedResponse(InterestResponseDto)
  @AuthPublic()
  @Post()
  create(@Body() requestDto: CreateInterestRequestDto) {
    return this.interestService.create(requestDto);
  }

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

  @ApiOperation({
    summary: '[ADMIN] 관심 수정',
    description: '관심을 수정한다',
  })
  @CustomApiOkResponse(InterestResponseDto)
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
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.interestService.remove(+id);
  }
}
