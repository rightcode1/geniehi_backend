import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { NoticeService } from './notice.service';
import { CreateNoticeRequestDto } from './dto/req/create-notice-request.dto';
import { UpdateNoticeRequestDto } from './dto/req/update-notice-request.dto';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { CustomApiCreatedResponse } from '../../../shared/decorator/custom-api-created-response.decorator';
import { NoticeResponseDto } from './dto/res/notice-response.dto';
import {
  AuthPublic,
  AuthRoles,
} from '../../../shared/decorator/auth.decorator';
import { RoleEnum } from '../../../shared/enum/role.enum';
import { CustomApiOkResponse } from '../../../shared/decorator/custom-api-ok-response.decorator';
import { QueryNoticeRequestDto } from './dto/req/query-notice-request.dto';

@ApiTags('Notice - 공지사항')
@Controller('notice')
export class NoticeController {
  constructor(private readonly noticeService: NoticeService) {}

  @ApiOperation({
    summary: '[ADMIN] 공지 등록',
    description: '공지사항을 등록한다.',
  })
  @CustomApiCreatedResponse(NoticeResponseDto)
  @AuthRoles(RoleEnum.ADMIN)
  @Post()
  create(@Body() requestDto: CreateNoticeRequestDto) {
    return this.noticeService.create(requestDto);
  }

  @ApiOperation({ summary: '[ADMIN, USER] 공지 전체 조회' })
  @CustomApiOkResponse(NoticeResponseDto)
  @AuthPublic()
  @Get()
  findAll(@Query() queries: QueryNoticeRequestDto) {
    return this.noticeService.findAll(queries);
  }

  @ApiOperation({ summary: '[ADMIN, USER] 공지 단건 조회' })
  @CustomApiOkResponse(NoticeResponseDto)
  @AuthPublic()
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.noticeService.findOne(id);
  }

  @ApiOperation({ summary: '[ADMIN] 공지 수정' })
  @CustomApiOkResponse(NoticeResponseDto)
  @AuthRoles(RoleEnum.ADMIN)
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() requestDto: UpdateNoticeRequestDto,
  ) {
    return this.noticeService.update(id, requestDto);
  }

  @ApiOperation({ summary: '[ADMIN] 공지 삭제' })
  @CustomApiOkResponse(NoticeResponseDto)
  @AuthRoles(RoleEnum.ADMIN)
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.noticeService.remove(id);
  }
}
