import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Query,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthRoles, AuthUser } from '../../../shared/decorator/auth.decorator';
import { CustomApiOkResponse } from '../../../shared/decorator/custom-api-ok-response.decorator';
import { RoleEnum } from '../../../shared/enum/role.enum';
import { CustomJwtPayload } from '../../../shared/interface/jwt-payload.interface';
import { UserService } from './user.service';
import {
  QueryUserAdminRequestDto,
  UpdateNotificationRequestDto,
  UpdateRegionRequestDto,
  UpdateTelRequestDto,
  UpdateUserAdminRequestDto,
} from './dto/req/update-user-request.dto';
import {
  UserAdminResponseDto,
  UserMeResponseDto,
} from './dto/res/user-me-response.dto';

@ApiTags('User - 사용자')
@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @ApiOperation({ summary: '내 정보' })
  @CustomApiOkResponse(UserMeResponseDto)
  @Get('me')
  findMe(@AuthUser() user: CustomJwtPayload) {
    return this.userService.findMe(user.sub);
  }

  @ApiOperation({ summary: '휴대폰 번호 변경' })
  @CustomApiOkResponse(UserMeResponseDto)
  @Patch('tel')
  updateTel(
    @AuthUser() user: CustomJwtPayload,
    @Body() requestDto: UpdateTelRequestDto,
  ) {
    return this.userService.updateTel(user.sub, requestDto);
  }

  @ApiOperation({ summary: '지역 설정' })
  @CustomApiOkResponse(UserMeResponseDto)
  @Patch('region')
  updateRegion(
    @AuthUser() user: CustomJwtPayload,
    @Body() requestDto: UpdateRegionRequestDto,
  ) {
    return this.userService.updateRegion(user.sub, requestDto);
  }

  @ApiOperation({ summary: '알림 설정' })
  @CustomApiOkResponse(UserMeResponseDto)
  @Patch('notification')
  updateNotification(
    @AuthUser() user: CustomJwtPayload,
    @Body() requestDto: UpdateNotificationRequestDto,
  ) {
    return this.userService.updateNotification(user.sub, requestDto);
  }

  @ApiOperation({ summary: '내 질문·답변 기록 수' })
  @Get('data')
  dataSummary(@AuthUser() user: CustomJwtPayload) {
    return this.userService.dataSummary(user.sub);
  }

  @ApiOperation({ summary: '내 질문·답변 기록 삭제' })
  @Delete('data')
  deleteData(@AuthUser() user: CustomJwtPayload) {
    return this.userService.deleteData(user.sub);
  }

  @ApiOperation({ summary: '[ADMIN] 회원 목록' })
  @CustomApiOkResponse(UserAdminResponseDto, true)
  @AuthRoles(RoleEnum.ADMIN)
  @Get('admin/all')
  adminFindAll(@Query() queries: QueryUserAdminRequestDto) {
    return this.userService.adminFindAll(queries);
  }

  @ApiOperation({ summary: '[ADMIN] 회원 활성/정지' })
  @CustomApiOkResponse(UserAdminResponseDto)
  @AuthRoles(RoleEnum.ADMIN)
  @Patch('admin/:id')
  adminUpdate(
    @Param('id', ParseIntPipe) id: number,
    @Body() requestDto: UpdateUserAdminRequestDto,
  ) {
    return this.userService.adminUpdate(id, requestDto);
  }
}
