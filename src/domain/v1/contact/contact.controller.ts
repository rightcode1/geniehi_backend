import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthUser } from '../../../shared/decorator/auth.decorator';
import { CustomJwtPayload } from '../../../shared/interface/jwt-payload.interface';
import { CustomApiOkResponse } from '../../../shared/decorator/custom-api-ok-response.decorator';
import { ContactService } from './contact.service';
import { SyncContactRequestDto } from './dto/req/sync-contact-request.dto';
import { CreateBlockRequestDto } from './dto/req/create-block-request.dto';
import {
  ContactBlockResponseDto,
  ContactSummaryResponseDto,
} from './dto/res/contact-response.dto';

@ApiTags('Contact - 연락처·지인망')
@Controller('contact')
export class ContactController {
  constructor(private readonly contactService: ContactService) {}

  @ApiOperation({ summary: '연락처 해시 동기화 (전체 교체)' })
  @CustomApiOkResponse(ContactSummaryResponseDto)
  @Put('sync')
  sync(
    @AuthUser() user: CustomJwtPayload,
    @Body() requestDto: SyncContactRequestDto,
  ) {
    return this.contactService.sync(user.sub, requestDto);
  }

  @ApiOperation({ summary: '지인망 요약' })
  @CustomApiOkResponse(ContactSummaryResponseDto)
  @Get('summary')
  summary(@AuthUser() user: CustomJwtPayload) {
    return this.contactService.summary(user.sub);
  }

  @ApiOperation({ summary: '차단 목록' })
  @CustomApiOkResponse(ContactBlockResponseDto, true)
  @Get('block')
  findBlocks(@AuthUser() user: CustomJwtPayload) {
    return this.contactService.findBlocks(user.sub);
  }

  @ApiOperation({ summary: '연락처 차단' })
  @CustomApiOkResponse(ContactBlockResponseDto)
  @Post('block')
  createBlock(
    @AuthUser() user: CustomJwtPayload,
    @Body() requestDto: CreateBlockRequestDto,
  ) {
    return this.contactService.createBlock(user.sub, requestDto);
  }

  @ApiOperation({ summary: '차단 해제' })
  @Delete('block/:id')
  removeBlock(
    @AuthUser() user: CustomJwtPayload,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.contactService.removeBlock(user.sub, id);
  }
}
