import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import { ResponseDto } from '../../../shared/dto/response.dto';
import { RoleEnum } from '../../../shared/enum/role.enum';
import { CustomJwtPayload } from '../../../shared/interface/jwt-payload.interface';
import { CipherUtils } from '../../../shared/utils/cipher.utils';
import { TelUtils } from '../../../shared/utils/tel.utils';
import { User } from '../user/entities/user.entity';
import { UserMeResponseDto } from '../user/dto/res/user-me-response.dto';
import { QuestionService } from '../question/question.service';
import { NotificationService } from '../notification/notification.service';
import { CertCodeService } from './cert-code.service';
import { AuthCertCodeEnum } from './enum/auth-cert-code.enum';
import { CertCodeSendRequestDto } from './dto/req/cert-code-send-request.dto';
import {
  SignInRequestDto,
  SignUpRequestDto,
} from './dto/req/sign-in-request.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly certCodeService: CertCodeService,
    private readonly questionService: QuestionService,
    private readonly notificationService: NotificationService,
  ) {}

  async sendCertCode(
    requestDto: CertCodeSendRequestDto,
    user?: CustomJwtPayload,
  ) {
    const telHash = TelUtils.hash(requestDto.tel);
    const owner = await this.userRepository.findOneBy({ telHash });

    switch (requestDto.type) {
      case AuthCertCodeEnum.JOIN:
        if (owner) throw new BadRequestException('이미 가입된 번호입니다.');
        break;
      case AuthCertCodeEnum.LOGIN:
        if (!owner) throw new NotFoundException('가입되지 않은 번호입니다.');
        if (!owner.isActive)
          throw new ForbiddenException('이용이 정지된 계정입니다.');
        break;
      case AuthCertCodeEnum.CHANGE_TEL:
        if (!user) throw new UnauthorizedException();
        if (owner) {
          throw new BadRequestException(
            owner.id === user.sub
              ? '지금 쓰고 있는 번호예요.'
              : '이미 다른 계정에서 쓰는 번호예요.',
          );
        }
        break;
    }

    return new ResponseDto(
      await this.certCodeService.send(requestDto.tel, requestDto.type),
    );
  }

  async signUp(requestDto: SignUpRequestDto) {
    const telHash = TelUtils.hash(requestDto.tel);
    if (await this.userRepository.existsBy({ telHash })) {
      throw new BadRequestException('이미 가입된 번호입니다.');
    }

    await this.certCodeService.verify(
      requestDto.tel,
      AuthCertCodeEnum.JOIN,
      requestDto.code,
    );

    const agreePush = requestDto.agreePush ?? false;
    const now = new Date();
    let user: User;
    try {
      user = await this.userRepository.save(
        this.userRepository.create({
          tel: await CipherUtils.encryptWithAES256CTR(requestDto.tel),
          telHash,
          role: RoleEnum.USER,
          pushNewQuestion: agreePush,
          pushNewAnswer: agreePush,
          termsAgreedAt: now,
          lastLoginAt: now,
        }),
      );
    } catch (err) {
      if (
        err instanceof QueryFailedError &&
        (err.driverError as { code?: string })?.code === '23505'
      ) {
        throw new ConflictException('이미 가입된 번호입니다.');
      }
      throw err;
    }

    return this.toSignInResponse(user);
  }

  async signIn(requestDto: SignInRequestDto) {
    const user = await this.userRepository.findOneBy({
      telHash: TelUtils.hash(requestDto.tel),
    });
    if (!user) throw new NotFoundException('가입되지 않은 번호입니다.');
    if (!user.isActive)
      throw new ForbiddenException('이용이 정지된 계정입니다.');

    await this.certCodeService.verify(
      requestDto.tel,
      AuthCertCodeEnum.LOGIN,
      requestDto.code,
    );

    user.lastLoginAt = new Date();
    await this.userRepository.save(user);
    return this.toSignInResponse(user);
  }

  async signOut(userId: number, fcmToken?: string) {
    if (fcmToken) {
      await this.notificationService.removeToken(userId, fcmToken);
    }
    return new ResponseDto();
  }

  /** 질문·답변·연락처·차단·알림·문의를 지우고 계정을 삭제한다. */
  async withdrawal(userId: number) {
    await this.questionService.deleteUserData(userId, { includeHelpful: true });
    // 나머지(연락처, 차단, 수신 기록, 알림, 토큰, 문의)는 FK CASCADE 로 함께 지워진다.
    await this.userRepository.delete({ id: userId });
    return new ResponseDto();
  }

  private async toSignInResponse(user: User) {
    const payload: CustomJwtPayload = { sub: user.id, role: user.role };
    const accessToken = await this.jwtService.signAsync(payload);
    return new ResponseDto({
      accessToken,
      user: await UserMeResponseDto.from(user),
    });
  }
}
