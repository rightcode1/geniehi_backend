import {
  Body,
  Controller,
  Get,
  ParseIntPipe,
  Patch,
  Query,
  Req,
} from '@nestjs/common';
import { UserService } from './user.service';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { CustomApiOkResponse } from '../../../shared/decorator/custom-api-ok-response.decorator';
import { InfoUserResponseDto } from './dto/res/info-user-response.dto';
import { CustomRequest } from '../../../shared/interface/custom-request.interface';
import { QueryUserRequestDto } from './dto/req/query-user-request.dto';
import { RoleEnum } from '../../../shared/enum/role.enum';
import { AuthRoles } from '../../../shared/decorator/auth.decorator';
import { FirebaseAdminService } from '../../../shared/lib/firebase-admin/firebase-admin.service';
import { UserAdminUpdateRequestDto } from './dto/req/user-admin-update-request.dto';
import { QueryUserInfoRequestDto } from './dto/req/query-user-info-request.dto';

@ApiTags('User - 유저')
@Controller('user')
export class UserController {
  constructor(
    private readonly userService: UserService,
    private readonly firebaseAdminService: FirebaseAdminService,
  ) {}

  @ApiOperation({
    summary: '[USER, ADMIN] 유저 정보 조회',
    description:
      '유저 정보를 조회한다.\n\n일반 회원일 경우, 본인의 정보를 반환한다.\n\n관리자일 경우, userId 쿼리파라미터를 통해 해당하는 유저의 정보를 조회할 수 있다. 만일, 권한이 일반 유저인 경우 userId 를 조회하려고 시도할 경우 400 예외를 반환한다.',
  })
  @CustomApiOkResponse(InfoUserResponseDto)
  @Get('info')
  async info(
    @Req() request: CustomRequest,
    @Query() queries: QueryUserInfoRequestDto,
  ) {
    return this.userService.info(request, queries);
  }

  @ApiOperation({
    summary: '[ADMIN] 유저 전체 조회',
    description: '유저를 전체 조회한다. 관리자만 열람할 수 있다.',
  })
  @CustomApiOkResponse(InfoUserResponseDto, true)
  @AuthRoles(RoleEnum.ADMIN)
  @Get('all')
  async fetchAll(@Query() queries: QueryUserRequestDto) {
    return this.userService.findAll(queries);
  }

  @ApiOperation({
    summary: '[ADMIN] 유저 정보 수정',
    description: '관리자가 유저 정보를 수정한다.',
  })
  @CustomApiOkResponse(InfoUserResponseDto)
  @AuthRoles(RoleEnum.ADMIN)
  @Patch('admin')
  async adminUpdate(
    @Query('userId', ParseIntPipe) id: number,
    @Body() requestDto: UserAdminUpdateRequestDto,
  ) {
    return this.userService.adminUpdate(id, requestDto);
  }
}
