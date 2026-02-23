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
import { AreaService } from './area.service';
import { CreateAreaRequestDto } from './dto/req/create-area-request.dto';
import { UpdateAreaRequestDto } from './dto/req/update-area-request.dto';
import { CustomApiCreatedResponse } from '../../../shared/decorator/custom-api-created-response.decorator';
import { AreaResponseDto } from './dto/res/area-response.dto';
import { CustomApiOkResponse } from '../../../shared/decorator/custom-api-ok-response.decorator';
import { QueryAreaRequestDto } from './dto/req/query-area-request.dto';
import { QueryAreaNearRequestDto } from './dto/req/query-area-near-request.dto';
import { AuthPublic, AuthRoles } from '../../../shared/decorator/auth.decorator';
import { RoleEnum } from '../../../shared/enum/role.enum';

@ApiTags('Area - 지역')
@Controller('area')
export class AreaController {
  constructor(private readonly areaService: AreaService) {}

  @ApiOperation({
    summary: '[USER] 지역 등록',
    description: '지역을 등록한다.',
  })
  @CustomApiCreatedResponse(AreaResponseDto)
  @AuthRoles(RoleEnum.USER)
  @Post()
  create(@Body() requestDto: CreateAreaRequestDto) {
    return this.areaService.create(requestDto);
  }

  @ApiOperation({
    summary: '[USER] 지역 리스트',
    description: '지역 리스트를 조회한다.',
  })
  @CustomApiOkResponse(AreaResponseDto, true)
  @AuthRoles(RoleEnum.USER)
  @Get()
  findAll(@Query() queries: QueryAreaRequestDto) {
    return this.areaService.findAll(queries);
  }

  @ApiOperation({
    summary: '[PUBLIC] 가까운 지역 리스트',
    description: '위도/경도 기준으로 가까운 지역 리스트를 조회한다.',
  })
  @CustomApiOkResponse(AreaResponseDto, true)
  @AuthPublic()
  @Get('nearby')
  findNearby(@Query() queries: QueryAreaNearRequestDto) {
    return this.areaService.findNearby(queries);
  }

  @ApiOperation({
    summary: '[PUBLIC] SGIS 동 중심좌표 반영',
    description: 'sgis_* 원천 테이블을 사용해 area 테이블에 동 중심좌표를 반영한다.',
  })
  @AuthPublic()
  @Post('import-sgis-dong')
  importSgisDong() {
    return this.areaService.importSgisDong();
  }

  @ApiOperation({
    summary: '[PUBLIC] 동 없는 지역 삭제',
    description: 'area 테이블에서 dong이 비어있는 데이터를 삭제한다.',
  })
  @AuthPublic()
  @Delete('without-dong')
  removeWithoutDong() {
    return this.areaService.removeWithoutDong();
  }

  @ApiOperation({
    summary: '[USER] 지역 상세보기',
    description: '지역 상세보기를 조회한다.',
  })
  @CustomApiOkResponse(AreaResponseDto)
  @AuthRoles(RoleEnum.USER)
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.areaService.findOne(+id);
  }

  @ApiOperation({
    summary: '[USER] 지역 변경',
    description: '지역 정보를 수정한다.',
  })
  @CustomApiOkResponse(AreaResponseDto)
  @AuthRoles(RoleEnum.USER)
  @Patch(':id')
  update(@Param('id') id: string, @Body() requestDto: UpdateAreaRequestDto) {
    return this.areaService.update(+id, requestDto);
  }

  @ApiOperation({
    summary: '[USER] 지역 삭제',
    description: '지역을 삭제한다.',
  })
  @CustomApiOkResponse(AreaResponseDto)
  @AuthRoles(RoleEnum.USER)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.areaService.remove(+id);
  }
}
