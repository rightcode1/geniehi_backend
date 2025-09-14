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
import { DiscountService } from './discount.service';
import { CreateDiscountRequestDto } from './dto/req/create-discount-request.dto';
import { UpdateDiscountRequestDto } from './dto/req/update-discount-request.dto';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { DiscountResponseDto } from './dto/res/discount-response.dto';
import { CustomApiCreatedResponse } from '../../../shared/decorator/custom-api-created-response.decorator';
import {
  AuthPublic,
  AuthRoles,
} from '../../../shared/decorator/auth.decorator';
import { RoleEnum } from '../../../shared/enum/role.enum';
import { CustomApiOkResponse } from '../../../shared/decorator/custom-api-ok-response.decorator';
import { QueryFindAllDiscountRequestDto } from './dto/req/query-find-all-discount-request.dto';

@ApiTags('Discount - 할인 정보')
@Controller('discount')
export class DiscountController {
  constructor(private readonly discountService: DiscountService) {}

  @ApiOperation({
    summary: '[ADMIN, BUSINESS] 할인 정보 생성',
    description: '할인 정보를 생성한다. 관리자 및 업체만 등록 가능하다.',
  })
  @CustomApiCreatedResponse(DiscountResponseDto)
  @AuthRoles(RoleEnum.ADMIN, RoleEnum.BUSINESS)
  @Post()
  create(@Body() requestDto: CreateDiscountRequestDto) {
    return this.discountService.create(requestDto);
  }

  @ApiOperation({
    summary: '[NONE] 할인 정보 전체 조회',
    description: '할인 정보를 전체 조회한다.',
  })
  @CustomApiOkResponse(DiscountResponseDto, true)
  @AuthPublic()
  @Get()
  findAll(@Query() queries: QueryFindAllDiscountRequestDto) {
    return this.discountService.findAll(queries);
  }

  @ApiOperation({
    summary: '[NONE] 할인 정보 단건 조회',
    description: '할인 정보를 단건 조회한다.',
  })
  @CustomApiOkResponse(DiscountResponseDto)
  @AuthPublic()
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.discountService.findOne(+id);
  }

  @ApiOperation({
    summary: '[ADMIN, BUSINESS] 할인 정보 수정',
    description: '할인 정보를 수정한다. 관리자 및 업체만 수정 가능하다.',
  })
  @CustomApiOkResponse(DiscountResponseDto)
  @AuthRoles(RoleEnum.ADMIN, RoleEnum.BUSINESS)
  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() requestDto: UpdateDiscountRequestDto,
  ) {
    return this.discountService.update(+id, requestDto);
  }

  @ApiOperation({
    summary: '[ADMIN, BUSINESS] 할인 정보 삭제',
    description: '할인 정보를 삭제한다. 관리자 및 업체만 삭제 가능하다.',
  })
  @CustomApiOkResponse(DiscountResponseDto)
  @AuthRoles(RoleEnum.ADMIN, RoleEnum.BUSINESS)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.discountService.remove(+id);
  }
}
