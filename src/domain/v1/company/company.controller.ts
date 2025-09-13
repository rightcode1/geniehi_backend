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
import { CompanyService } from './company.service';
import { CreateCompanyRequestDto } from './dto/req/create-company-request.dto';
import { UpdateCompanyRequestDto } from './dto/req/update-company-request.dto';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { CustomApiCreatedResponse } from '../../../shared/decorator/custom-api-created-response.decorator';
import { CompanyResponseDto } from './dto/res/company-response.dto';
import {
  AuthPublic,
  AuthRoles,
} from '../../../shared/decorator/auth.decorator';
import { RoleEnum } from '../../../shared/enum/role.enum';
import { CustomApiOkResponse } from '../../../shared/decorator/custom-api-ok-response.decorator';
import { QueryFindAllCompanyRequestDto } from './dto/req/query-find-all-company-request.dto';

@ApiTags('Company - 업체')
@Controller('company')
export class CompanyController {
  constructor(private readonly companyService: CompanyService) {}

  @ApiOperation({
    summary: '[ADMIN] 업체 등록',
    description: '업체를 등록한다. 관리자만 등록할 수 있다.',
  })
  @CustomApiCreatedResponse(CompanyResponseDto)
  @AuthRoles(RoleEnum.ADMIN)
  @Post()
  create(@Body() requestDto: CreateCompanyRequestDto) {
    return this.companyService.create(requestDto);
  }

  @ApiOperation({
    summary: '[NONE] 업체 전체 조회',
    description: '업체를 전체 조회한다.',
  })
  @CustomApiOkResponse(CompanyResponseDto, true)
  @AuthPublic()
  @Get()
  findAll(@Query() queries: QueryFindAllCompanyRequestDto) {
    return this.companyService.findAll(queries);
  }

  @ApiOperation({
    summary: '[NONE] 업체 단건 조회',
    description: '업체를 단건 조회한다.',
  })
  @CustomApiOkResponse(CompanyResponseDto, true)
  @AuthPublic()
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.companyService.findOne(+id);
  }

  @ApiOperation({
    summary: '[ADMIN] 업체 수정',
    description: '업체를 수정한다. 관리자만 수정가능하다.',
  })
  @CustomApiOkResponse(CompanyResponseDto)
  @AuthRoles(RoleEnum.ADMIN)
  @Patch(':id')
  update(@Param('id') id: string, @Body() requestDto: UpdateCompanyRequestDto) {
    return this.companyService.update(+id, requestDto);
  }

  @ApiOperation({
    summary: '[ADMIN] 업체 삭제',
    description: '업체를 삭제한다. 관리자만 삭제 가능하다.',
  })
  @CustomApiOkResponse(CompanyResponseDto)
  @AuthRoles(RoleEnum.ADMIN)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.companyService.remove(+id);
  }
}
