import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  Req,
  Res,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { Response } from 'express';
import {
  AuthPublic,
  AuthRoles,
} from '../../../shared/decorator/auth.decorator';
import { SignInAuthRequestDto } from './dto/req/sign-in-auth-request.dto';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiConflictResponse,
  ApiConsumes,
  ApiForbiddenResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { SignUpAuthRequestDto } from './dto/req/sign-up-auth-request.dto';
import { SignUpBusinessAuthRequestDto } from './dto/req/sign-up-business-auth-request.dto';
import { FilesInterceptor } from '@nestjs/platform-express';
import { S3Utils } from '../../../shared/utils/s3.utils';
import { Throttle } from '@nestjs/throttler';
import { CertCodeSendAuthRequestDto } from './dto/req/cert-code-send-auth-request.dto';
import { CertCodeConfirmAuthRequestDto } from './dto/req/cert-code-confirm-auth-request.dto';
import { CustomApiCreatedResponse } from '../../../shared/decorator/custom-api-created-response.decorator';
import { SignUpAuthResponseDto } from './dto/res/sign-up-auth-response.dto';
import { CustomApiOkResponse } from '../../../shared/decorator/custom-api-ok-response.decorator';
import { SignInAuthResponseDto } from './dto/res/sign-in-auth-response.dto';
import { ResponseDto } from '../../../shared/dto/response.dto';
import { CustomRequest } from '../../../shared/interface/custom-request.interface';
import { QueryUserPasswordRequestDto } from './dto/req/query-user-password-request.dto';
import { UserPasswordUpdateRequestDto } from './dto/req/user-password-update-request.dto';
import { UserUsernameResponseDto } from './dto/res/user-username-response.dto';
import { UserLostPasswordUpdateRequestDto } from './dto/req/user-lost-password-update-request.dto';
import { QueryUserFindUsernameRequestDto } from './dto/req/query-user-find-username-request.dto';
import { RoleEnum } from '../../../shared/enum/role.enum';
import { QueryUserSignOutRequestDto } from '../user/dto/req/query-user-sign-out-request.dto';
import { QueryUserWithdrawalRequestDto } from './dto/req/query-user-withdrawal-request.dto';
import { CustomJwtPayload } from '../../../shared/interface/jwt-payload.interface';

@ApiTags('Auth - 인증')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @ApiOperation({
    summary: '[ALL] 인증코드 전송',
    description:
      '인증번호를 전송한다.\n\n[JOIN]: 회원가입 시 인증번호\n\n[FIND]: 아이디 찾기 또는 패스워드 변경 시 사용\n\n[UPDATE] 회원정보 변경 시 사용',
  })
  @CustomApiCreatedResponse()
  @ApiBadRequestResponse({ description: '존재하는 휴대번호' })
  @Throttle({ default: { limit: 1, ttl: 5000 } })
  @AuthPublic()
  @Post('cert-code/send')
  async certCodeSend(@Body() requestDto: CertCodeSendAuthRequestDto) {
    return this.authService.certCodeSend(requestDto);
  }

  @ApiOperation({
    summary: '[ALL] 인증코드 확인',
    description:
      '인증번호를 확인한다.\n\n3분 간 유효하며, 3분이 지나면 인증번호를 재전송해야한다.',
  })
  @CustomApiCreatedResponse()
  @ApiBadRequestResponse({
    description: '조회된 인증정보 X / 인증 시간 만료 / 인증 번호 불일치',
  })
  @AuthPublic()
  @Post('cert-code/confirm')
  async certCodeConfirm(@Body() requestDto: CertCodeConfirmAuthRequestDto) {
    return this.authService.certCodeConfirm(requestDto);
  }

  @ApiOperation({
    summary: '[ALL] 사용가능한 아이디 체크',
    description:
      'username 을 전달받아 해당 유저가 데이터베이스에 존재하는지 확인한다.\n\n만일 존재할 경우, 409 코드를 반환한다. 사용 가능할 경우, 200 코드를 반환한다.',
  })
  @CustomApiOkResponse()
  @ApiConflictResponse({ description: '존재하는 계정' })
  @AuthPublic()
  @Get('check-username/:username')
  async checkUsername(@Param('username') username: string) {
    return await this.authService.checkUsername(username);
  }

  @ApiOperation({
    summary: '[ALL] SNS 회원가입',
    description: 'SNS 회원가입을 수행한다.',
  })
  @CustomApiCreatedResponse(SignUpAuthResponseDto)
  @ApiBadRequestResponse({ description: '인증실패 / 기존재 유저' })
  @AuthPublic()
  @Post('sign-up/sns')
  async signUp(
    @Body() requestDto: SignUpAuthRequestDto,
    @Req() request: CustomRequest,
  ) {
    return this.authService.signUp(requestDto, request.user);
  }

  @ApiOperation({
    summary: '[ALL] 업체 SNS 회원가입',
    description:
      '업체(BUSINESS) 회원가입과 업체 등록을 함께 수행한다. (multipart/form-data)\n\n등록된 업체는 관리자 확인 전까지 비활성(active=false) 상태이며, 업체 사진은 image 필드로 최대 5장까지 전달할 수 있다.',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({ type: SignUpBusinessAuthRequestDto })
  @CustomApiCreatedResponse(SignUpAuthResponseDto)
  @ApiBadRequestResponse({ description: '기존재 유저 / 업체 주소 확인 불가' })
  @AuthPublic()
  @Post('sign-up/business')
  @UseInterceptors(
    FilesInterceptor('image', 5, S3Utils.multerConfig('company/')),
  )
  async signUpBusiness(
    @Body() requestDto: SignUpBusinessAuthRequestDto,
    @UploadedFiles() files: Express.MulterS3.File[],
  ) {
    return this.authService.signUpBusiness(requestDto, files ?? []);
  }

  @ApiOperation({
    summary: '[ALL] 로그인',
    description:
      '로그인을 수행한다. 성공 시 토큰을 반환하며, 실패 시 401 예외를 반환한다. 로그인된 사용자의 isActive 가 false 일 경우, 403 예외를 반환한다.',
  })
  @AuthPublic()
  @HttpCode(HttpStatus.OK)
  @CustomApiOkResponse(SignInAuthResponseDto)
  @ApiUnauthorizedResponse({
    description: '계정 정보 불일치',
  })
  @ApiForbiddenResponse({
    description: '미인가 사용자',
  })
  @Post('sign-in')
  async signIn(
    @Res({ passthrough: true }) res: Response,
    @Body() requestDto: SignInAuthRequestDto,
  ) {
    const result = await this.authService.signIn(requestDto);
    const expiryDate = new Date(Date.now() + 60 * 60 * 1000 * 24 * 7); // 24 hour 7일
    res.cookie('access-token', result.data!.accessToken, {
      expires: expiryDate,
      httpOnly: true,
      signed: true,
    });

    return result;
  }

  @ApiOperation({
    summary: '[ADMIN, USER] 로그아웃',
    description:
      '로그아웃한다.\n\n로그아웃 시, 현재 데이터베이스에 등록된 Notification Token 도 함께 제거하여 푸시가 전송되지 않도록 한다.',
  })
  @CustomApiOkResponse(ResponseDto)
  @HttpCode(HttpStatus.OK)
  @Post('sign-out')
  async signOut(
    @Req() request: CustomRequest,
    @Res({ passthrough: true }) res: Response,
    @Query() queries: QueryUserSignOutRequestDto,
  ) {
    res.clearCookie('access-token');

    return this.authService.signOut(request.user, queries);
  }

  @ApiOperation({
    summary: '[ADMIN, USER] 회원탈퇴',
    description:
      '회원탈퇴한다. 관리자는 탈퇴할 수 없다.\n\n관리자 권한으로 userId 를 전달받을 경우, 해당하는 유저를 제거한다.',
  })
  @CustomApiOkResponse(ResponseDto)
  @Delete('withdrawal')
  async withdrawal(
    @Req() request: CustomRequest,
    @Res({ passthrough: true }) res: Response,
    @Query() queries: QueryUserWithdrawalRequestDto,
  ) {
    if (request.user?.role !== RoleEnum.ADMIN) {
      res.clearCookie('access-token');
    }

    return this.authService.withdrawal(request.user, queries);
  }

  @ApiOperation({
    summary: '[NONE] 아이디 찾기',
    description:
      '아이디를 찾는다. 권한은 필요 없다.\n\n휴대폰 인증 후 사용해야한다.',
  })
  @CustomApiOkResponse(UserUsernameResponseDto)
  @Get('find/username')
  async findUsername(@Query() queries: QueryUserFindUsernameRequestDto) {
    return this.authService.findUsername(queries);
  }

  @ApiOperation({
    summary: '[NONE] 비밀번호 분실 및 변경',
    description:
      '비밀번호 분실 시 변경한다. 권한은 필요 없다.\n\nBody 로 인증을 수행한 연락처, 변경하려는 계정, 변경할 비밀번호를 전달받는다.\n\n만일, 전달받은 연락처에 대하여 인증을 수행한 이력이 없을 경우 400 예외를 반환한다.<br/>인증 확인 즉시, 전달받은 username 이 해당 인증된 연락처와 일치하는지 확인한다. 그렇지 않을 경우 400 예외를 반환한다.<br/>최종적으로 모든 검증이 확인되었을 경우 비밀번호를 변경한다.',
  })
  @CustomApiOkResponse(ResponseDto)
  @AuthPublic()
  @Patch('find/password')
  async updateLostPassword(
    @Body() requestDto: UserLostPasswordUpdateRequestDto,
  ) {
    return this.authService.updateLostPassword(requestDto);
  }

  @ApiOperation({
    summary: '[ADMIN, USER] 비밀번호 변경',
    description:
      '비밀번호를 변경한다.\n\n관리자에 의한 변경 시 쿼리파라미터로 유저 고유키를 전달받는다.\n\n일반 유저에 의한 변경 시 쿼리파라미터는 필요없다\n\n유저에 의한 변경 시, 휴대폰 인증번호 발송 여부에 따라 변경 가능 여부를 결정한다.',
  })
  @CustomApiOkResponse(ResponseDto)
  @AuthPublic()
  @Patch('password')
  async updatePassword(
    @Req() request: CustomRequest,
    @Query() queries: QueryUserPasswordRequestDto,
    @Body() requestDto: UserPasswordUpdateRequestDto,
  ) {
    return this.authService.updatePassword(request.user, queries, requestDto);
  }
}
