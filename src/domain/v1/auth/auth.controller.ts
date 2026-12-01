import { Body, Controller, Delete, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { AuthPublic, AuthUser } from '../../../shared/decorator/auth.decorator';
import { CustomJwtPayload } from '../../../shared/interface/jwt-payload.interface';
import { AuthService } from './auth.service';
import { CertCodeSendRequestDto } from './dto/req/cert-code-send-request.dto';
import {
  SignInRequestDto,
  SignOutRequestDto,
  SignUpRequestDto,
} from './dto/req/sign-in-request.dto';

@ApiTags('Auth - 인증')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @ApiOperation({
    summary: '[PUBLIC] 인증번호 발송',
    description:
      'type: JOIN(가입) | LOGIN(로그인) | CHANGE_TEL(번호 변경, 로그인 필요)',
  })
  @Throttle({ default: { ttl: 60_000, limit: 5 } })
  @AuthPublic()
  @Post('cert-code/send')
  sendCertCode(
    @Body() requestDto: CertCodeSendRequestDto,
    @AuthUser() user?: CustomJwtPayload,
  ) {
    return this.authService.sendCertCode(requestDto, user);
  }

  @ApiOperation({ summary: '[PUBLIC] 회원가입 (휴대폰 인증)' })
  @Throttle({ default: { ttl: 60_000, limit: 10 } })
  @AuthPublic()
  @Post('sign-up')
  signUp(@Body() requestDto: SignUpRequestDto) {
    return this.authService.signUp(requestDto);
  }

  @ApiOperation({ summary: '[PUBLIC] 로그인 (휴대폰 인증)' })
  @Throttle({ default: { ttl: 60_000, limit: 10 } })
  @AuthPublic()
  @Post('sign-in')
  signIn(@Body() requestDto: SignInRequestDto) {
    return this.authService.signIn(requestDto);
  }

  @ApiOperation({ summary: '로그아웃' })
  @Post('sign-out')
  signOut(
    @AuthUser() user: CustomJwtPayload,
    @Body() requestDto: SignOutRequestDto,
  ) {
    return this.authService.signOut(user.sub, requestDto.fcmToken);
  }

  @ApiOperation({ summary: '회원 탈퇴' })
  @Delete('withdrawal')
  withdrawal(@AuthUser() user: CustomJwtPayload) {
    return this.authService.withdrawal(user.sub);
  }
}
