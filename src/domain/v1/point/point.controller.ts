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
import { PointService } from './point.service';
import { CreatePointRequestDto } from './dto/req/create-point-request.dto';
import { UpdatePointRequestDto } from './dto/req/update-point-request.dto';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { CustomApiCreatedResponse } from '../../../shared/decorator/custom-api-created-response.decorator';
import { PointResponseDto } from './dto/res/point-response.dto';
import { AuthPublic } from '../../../shared/decorator/auth.decorator';
import { CustomApiOkResponse } from '../../../shared/decorator/custom-api-ok-response.decorator';
import { QueryFindAllPointRequestDto } from './dto/req/query-find-all-point-request.dto';

@ApiTags('Point - 포인트')
@Controller('point')
export class PointController {
  constructor(private readonly pointService: PointService) {}

  @ApiOperation({
    summary: '포인트 등록',
    description: '포인트를 등록합니다.',
  })
  @CustomApiCreatedResponse(PointResponseDto)
  @AuthPublic()
  @Post()
  create(@Body() requestDto: CreatePointRequestDto) {
    return this.pointService.create(requestDto);
  }

  @ApiOperation({
    summary: '포인트 전체 조회',
    description: '포인트 전체 조회한다.',
  })
  @CustomApiOkResponse(PointResponseDto, true)
  @AuthPublic()
  @Get()
  findAll(@Query() queries: QueryFindAllPointRequestDto) {
    return this.pointService.findAll(queries);
  }

  @ApiOperation({
    summary: '포인트 단건 조회',
    description: '포인트 단건 조회한다.',
  })
  @CustomApiOkResponse(PointResponseDto, true)
  @AuthPublic()
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.pointService.findOne(+id);
  }

  @ApiOperation({
    summary: '[ADMIN] 포인트 수정',
    description: '포인트 수정한다',
  })
  @CustomApiOkResponse(PointResponseDto)
  @Patch(':id')
  update(@Param('id') id: string, @Body() requestDto: UpdatePointRequestDto) {
    return this.pointService.update(+id, requestDto);
  }

  @ApiOperation({
    summary: '포인트 삭제',
    description: '포인트를 삭제한다. ',
  })
  @CustomApiOkResponse(PointResponseDto)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.pointService.remove(+id);
  }
}
