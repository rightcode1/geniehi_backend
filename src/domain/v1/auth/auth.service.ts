import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { CustomJwtPayload } from '../../../shared/interface/jwt-payload.interface';
import { SignInAuthRequestDto } from './dto/req/sign-in-auth-request.dto';
import { SignUpAuthRequestDto } from './dto/req/sign-up-auth-request.dto';
import { DataSource, Repository } from 'typeorm';
import { CertCodeSendAuthRequestDto } from './dto/req/cert-code-send-auth-request.dto';
import { User } from '../user/entities/user.entity';
import { CipherUtils } from '../../../shared/utils/cipher.utils';
import { SolapiUtils } from '../../../shared/utils/solapi.utils';
import { AuthCertCode } from './entities/auth-cert-code.entity';
import { CertCodeConfirmAuthRequestDto } from './dto/req/cert-code-confirm-auth-request.dto';
import { ResponseDto } from '../../../shared/dto/response.dto';
import { AuthCertCodeEnum } from './enum/auth-cert-code.enum';
import dayjs from 'dayjs';
import { plainToInstance } from 'class-transformer';
import { SignUpAuthResponseDto } from './dto/res/sign-up-auth-response.dto';
import { BcryptUtils } from '../../../shared/utils/bcrypt.utils';
import { SignInAuthResponseDto } from './dto/res/sign-in-auth-response.dto';
import { QueryUserPasswordRequestDto } from './dto/req/query-user-password-request.dto';
import { UserPasswordUpdateRequestDto } from './dto/req/user-password-update-request.dto';
import { RoleEnum } from '../../../shared/enum/role.enum';
import { UserLostPasswordUpdateRequestDto } from './dto/req/user-lost-password-update-request.dto';
import { UserUsernameResponseDto } from './dto/res/user-username-response.dto';
import { QueryUserFindUsernameRequestDto } from './dto/req/query-user-find-username-request.dto';
import { QueryUserSignOutRequestDto } from '../user/dto/req/query-user-sign-out-request.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { NotificationToken } from '../notification-token/entities/notification-token.entity';
import { QueryUserWithdrawalRequestDto } from './dto/req/query-user-withdrawal-request.dto';
import { SignUpBusinessAuthRequestDto } from './dto/req/sign-up-business-auth-request.dto';
import { Company } from '../company/entities/company.entity';
import { CompanyImage } from '../company/entities/company-image.entity';
import { MapService } from '../map/map.service';
import { S3Utils } from '../../../shared/utils/s3.utils';
import { OrganizationService } from '../organization/organization.service';
import { SubscriptionService } from '../subscription/subscription.service';
import { SubscriptionPlatformEnum } from '../subscription/enum/subscription-platform.enum';
import { SnsVerifyService } from './sns-verify.service';
import { AppleAuthService } from './apple-auth.service';
import { SnsTypeEnum } from '../../../shared/enum/sns-type.enum';
import { isReviewAccount } from './review-account.constant';

@Injectable()
export class AuthService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly jwtService: JwtService,
    @InjectRepository(NotificationToken)
    private readonly notificationTokenRepository: Repository<NotificationToken>,
    private readonly mapService: MapService,
    private readonly organizationService: OrganizationService,
    private readonly subscriptionService: SubscriptionService,
    private readonly snsVerifyService: SnsVerifyService,
    private readonly appleAuthService: AppleAuthService,
  ) {}

  /**
   * 인증번호를 전송한다.
   * @param requestDto
   */
  async certCodeSend(requestDto: CertCodeSendAuthRequestDto) {
    const queryRunner = this.dataSource.createQueryRunner();

    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      /* 테스트 번호일 경우, 인증번호 전송을 생략한다. */
      if (requestDto.tel === process.env.TEST_TEL) {
        return;
      }

      /* 유저 테이블에 해당하는 전화번호가 존재하는지 확인한다. */
      const encryptedTel = await CipherUtils.encryptWithAES256CTR(
        requestDto.tel,
      );

      const foundUserEntity = await queryRunner.manager.findOneBy(User, {
        tel: encryptedTel,
      });

      if (foundUserEntity && requestDto.type == AuthCertCodeEnum.JOIN) {
        throw new BadRequestException('이미 등록된 휴대번호입니다.');
      }

      /* 인증번호 테이블에 기존 번호가 존재할 경우, 제거한다. (무결성) */
      const foundAuthCertCodeEntity = await queryRunner.manager.findOneBy(
        AuthCertCode,
        {
          tel: await CipherUtils.encryptWithAES256CTR(requestDto.tel),
          type: requestDto.type,
        },
      );

      if (foundAuthCertCodeEntity) {
        await queryRunner.manager.softRemove(foundAuthCertCodeEntity);
      }

      /* 인증 테이블에 데이터를 등록한 후, 인증번호를 전송한다. */
      const code = (
        Math.floor(Math.random() * (999999 - 100000)) + 100000
      ).toString();

      const authCertCodeEntity = await requestDto.toEntity({
        code: await CipherUtils.encryptWithAES256CTR(code),
      });
      await queryRunner.manager.save(authCertCodeEntity);

      await SolapiUtils.sendSMS({
        to: requestDto.tel,
        text: `인증번호를 입력해주세요. 인증번호: ${code}`,
      });

      await queryRunner.commitTransaction();

      return new ResponseDto();
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * 인증번호를 확인한다.
   *
   * 유효하지 않을 경우, BadRequestException 을 발생시킨다.
   * @param requestDto
   */
  async certCodeConfirm(requestDto: CertCodeConfirmAuthRequestDto) {
    const queryRunner = this.dataSource.createQueryRunner();

    await queryRunner.connect();

    try {
      if (requestDto.tel === process.env.TEST_TEL) {
        return true;
      }

      /* request.tel 의 기존 인증 정보를 찾는다. */
      const foundCertEntity = await queryRunner.manager.findOneBy(
        AuthCertCode,
        {
          used: false,
          tel: await CipherUtils.encryptWithAES256CTR(requestDto.tel),
        },
      );

      if (!foundCertEntity) {
        throw new BadRequestException('조회된 인증정보가 없습니다.');
      }

      /* 3분이 지났을 경우 예외를 반환한다. 또한, 불러온 엔티티를 제거한다. */
      const expireAt = dayjs(foundCertEntity.expireAt);
      if (dayjs().isAfter(expireAt)) {
        await queryRunner.manager.softRemove(foundCertEntity);
        throw new BadRequestException('인증시간이 만료되었습니다.');
      }

      /* 인증번호가 일치하지 않을 경우, 예외를 반환한다. */
      const decryptedCode = await CipherUtils.decryptWithAES256CTR(
        foundCertEntity.code,
      );

      /* 전달받은 코드와 불러온 엔티티의 코드 값을 비교한다. */
      if (decryptedCode !== requestDto.code) {
        throw new BadRequestException('인증번호가 일치하지 않습니다.');
      }

      /* 인증이 성공되었을 경우, 현재 인증정보를 성공으로 변경한다. */
      await queryRunner.manager.save(foundCertEntity.certComplete());

      return new ResponseDto();
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * 존재하는 계정인지 체크한다.
   * @param username
   */
  async checkUsername(username: string) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();

    try {
      const foundUserEntity = await queryRunner.manager.findOneBy(User, {
        username: username,
      });

      if (foundUserEntity) {
        throw new ConflictException('이미 존재하는 계정입니다.');
      }

      return true;
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * 회원가입을 수행한다.
   *
   * 요청자가 관리자일 경우 즉시 회원 생성이 가능하다.
   *
   * 인증정보를 체크하며, 마지막 인증 성공 이후 10분이 지났을 경우 예외를 반환한다.
   * @param requestDto
   */
  async signUp(requestDto: SignUpAuthRequestDto, user?: CustomJwtPayload) {
    const isAdmin = user?.role === RoleEnum.ADMIN;

    // 공개 API 이므로 관리자 계정은 관리자만 생성할 수 있다.
    if (requestDto.role === RoleEnum.ADMIN && !isAdmin) {
      throw new ForbiddenException('관리자 계정은 생성할 수 없습니다.');
    }

    // SNS 계정 소유자 검증 (관리자에 의한 생성은 생략)
    if (!isAdmin) {
      await this.snsVerifyService.assertSnsIdentity(
        requestDto.provider,
        requestDto.username,
        requestDto.snsAccessToken,
      );
    }

    const queryRunner = this.dataSource.createQueryRunner();

    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // 인증된 유저인지 체크한다. 단, 테스트 휴대번호일 경우 체크를 생략한다.
      // if (!isAdmin && requestDto.tel !== process.env.TEST_TEL) {
      //   // 인증정보에서 가입하려는 유저의 가장 마지막 인증 정보를 가져온다.
      //   // 만일, 존재하지 않을 경우 예외를 발생시킨다.
      //   const foundCertEntity = await queryRunner.manager.findOneBy(
      //     AuthCertCode,
      //     {
      //       tel: await CipherUtils.encryptWithAES256CTR(requestDto.tel),
      //       used: true,
      //       type: AuthCertCodeEnum.JOIN,
      //     },
      //   );
      //
      //   if (!foundCertEntity) {
      //     throw new BadRequestException('인증정보가 없습니다.');
      //   }
      //
      //   /* 인증 정보가 10분이 지났을 경우 예외를 발생시킨다. */
      //   const diff = dayjs().diff(dayjs(foundCertEntity.createdAt), 'minute');
      //
      //   if (diff > 10) {
      //     throw new BadRequestException('인증시간이 만료되었습니다.');
      //   }
      //
      //   /* 인증 성공 시, 인증 정보를 제거한다. */
      //   await queryRunner.manager.softRemove(foundCertEntity);
      // }

      /* 유저 등록 로직 */

      // 동일한 유저가 존재하는지 체크한다.
      const foundUserEntity = await queryRunner.manager.findOneBy(User, {
        username: `${requestDto.provider}${requestDto.username}`,
      });

      if (foundUserEntity) {
        throw new BadRequestException('이미 존재하는 유저입니다.');
      }

      // 유저를 데이터베이스에 등록한다.
      const userEntity = await requestDto.toEntity();

      await queryRunner.manager.save(userEntity);
      await queryRunner.commitTransaction();

      await this.saveAppleRefreshToken(
        userEntity.id,
        requestDto.provider,
        requestDto.appleAuthorizationCode,
      );

      return await this.toSignUpResponse(userEntity);
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * 업체 회원가입을 수행한다.
   * 유저(BUSINESS), 업체(비활성 상태), 업체 사진을 하나의 트랜잭션으로 등록한다.
   * 등록에 실패할 경우, 이미 업로드된 S3 사진도 함께 제거한다.
   */
  async signUpBusiness(
    requestDto: SignUpBusinessAuthRequestDto,
    files: Express.MulterS3.File[] = [],
  ) {
    // SNS 계정 소유자 검증 (실패 시 이미 업로드된 사진은 제거한다)
    try {
      await this.snsVerifyService.assertSnsIdentity(
        requestDto.provider,
        requestDto.username,
        requestDto.snsAccessToken,
      );
    } catch (err) {
      if (files.length > 0) {
        await S3Utils.deleteFiles(files.map((file) => file.key)).catch(
          (deleteErr) => console.log(deleteErr),
        );
      }
      throw err;
    }

    const queryRunner = this.dataSource.createQueryRunner();

    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // 동일한 유저가 존재하는지 체크한다.
      const foundUserEntity = await queryRunner.manager.findOneBy(User, {
        username: `${requestDto.provider}${requestDto.username}`,
      });

      if (foundUserEntity) {
        throw new BadRequestException('이미 존재하는 유저입니다.');
      }

      // 업체 회원은 단체 코드 또는 구독 결제가 있어야 가입할 수 있다.
      // 구독 결제는 유저 생성 전에 스토어에서 검증하며, 확인되지 않으면 가입을 거절한다.
      const subscriptionState = requestDto.organizationCode
        ? undefined
        : await this.verifySignUpSubscription(requestDto);

      const { latitude, longitude } =
        await this.resolveCompanyCoordinates(requestDto);

      // 유저를 등록한다.
      const userEntity = await requestDto.toUserEntity();
      await queryRunner.manager.save(userEntity);

      // 단체 코드를 입력한 경우 단체에 등록한다. (계약 수 초과 시 가입 전체를 취소)
      if (requestDto.organizationCode) {
        await this.organizationService.assignOrganization(
          queryRunner.manager,
          userEntity,
          requestDto.organizationCode,
        );
      }

      // 업체를 등록한다. 관리자 확인 전까지 비활성 상태로 둔다.
      const companyEntity = await queryRunner.manager.save(
        Object.assign(new Company(), {
          userId: userEntity.id,
          name: requestDto.companyName,
          category: requestDto.companyCategory,
          description: '',
          address: requestDto.companyAddress,
          addressDetail: requestDto.companyAddressDetail ?? '',
          ownerName: requestDto.companyOwnerName ?? requestDto.name ?? '',
          latitude,
          longitude,
          tel: requestDto.companyTel,
          active: false,
        }),
      );

      // 검증된 구독을 새 유저에게 연결한다.
      if (subscriptionState) {
        await this.subscriptionService.linkForSignUp(
          queryRunner.manager,
          subscriptionState,
          userEntity.id,
        );
      }

      // 업체 사진을 등록한다. (선택)
      if (files.length > 0) {
        await queryRunner.manager.save(
          files.map((file, index) =>
            Object.assign(new CompanyImage(), {
              companyId: companyEntity.id,
              url: file.location,
              name: file.originalname,
              size: file.size,
              type: file.contentType,
              displayOrder: index,
            }),
          ),
        );
      }

      await queryRunner.commitTransaction();

      await this.saveAppleRefreshToken(
        userEntity.id,
        requestDto.provider,
        requestDto.appleAuthorizationCode,
      );

      return await this.toSignUpResponse(userEntity);
    } catch (err) {
      await queryRunner.rollbackTransaction();

      if (files.length > 0) {
        await S3Utils.deleteFiles(files.map((file) => file.key)).catch(
          (deleteErr) => console.log(deleteErr),
        );
      }

      throw err;
    } finally {
      await queryRunner.release();
    }
  }

  private async verifySignUpSubscription(
    requestDto: SignUpBusinessAuthRequestDto,
  ) {
    const platform = requestDto.subscriptionPlatform;
    const transactionId = requestDto.subscriptionTransactionId;
    const purchaseToken = requestDto.subscriptionPurchaseToken;

    if (
      !platform ||
      (platform === SubscriptionPlatformEnum.IOS && !transactionId) ||
      (platform === SubscriptionPlatformEnum.ANDROID && !purchaseToken)
    ) {
      throw new BadRequestException(
        '단체 코드를 입력하거나 구독 결제를 완료해야 가입할 수 있습니다.',
      );
    }

    return this.subscriptionService.verifyForSignUp(
      { platform, transactionId, purchaseToken },
      `${requestDto.provider}${requestDto.username}`,
    );
  }

  /**
   * 업체 좌표를 결정한다. 앱에서 좌표를 전달하지 않은 경우, 주소로 좌표를 조회한다.
   */
  private async resolveCompanyCoordinates(
    requestDto: SignUpBusinessAuthRequestDto,
  ) {
    const { companyLatitude, companyLongitude } = requestDto;

    if (
      typeof companyLatitude === 'number' &&
      !Number.isNaN(companyLatitude) &&
      typeof companyLongitude === 'number' &&
      !Number.isNaN(companyLongitude)
    ) {
      return { latitude: companyLatitude, longitude: companyLongitude };
    }

    try {
      const geocode = await this.mapService.resolveGeocode(
        requestDto.companyAddress,
      );
      return { latitude: geocode.latitude, longitude: geocode.longitude };
    } catch (err) {
      console.log(err);
      throw new BadRequestException(
        '업체 주소의 위치를 확인할 수 없습니다. 주소를 다시 선택해주세요.',
      );
    }
  }

  private async toSignUpResponse(userEntity: User) {
    return new ResponseDto(
      plainToInstance(
        SignUpAuthResponseDto,
        {
          ...userEntity,
          /* ClassTransformer 의 @Transform 데코레이터는 동기식으로 동작한다. 따라서 tel 프로퍼티를 먼저 복호화 후 변환한다. */
          tel: await CipherUtils.decryptWithAES256CTR(userEntity.tel),
        },
        {
          excludeExtraneousValues: true,
        },
      ),
    );
  }

  /**
   * 로그인을 수행한다.
   * @param requestDto
   */
  async signIn(
    requestDto: SignInAuthRequestDto,
  ): Promise<ResponseDto<SignInAuthResponseDto>> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();

    try {
      const userEntity = await queryRunner.manager.findOneBy(User, {
        username: requestDto.username,
      });

      if (!userEntity) {
        throw new UnauthorizedException(
          '아이디 혹은 비밀번호가 일치하지 않습니다.',
        );
      }

      /* 불러온 유저 엔티티의 비밀번호를 검증한다. */
      const isVerified = await BcryptUtils.match(
        requestDto.password,
        userEntity.password,
      );

      if (!isVerified) {
        throw new UnauthorizedException(
          '아이디 혹은 비밀번호가 일치하지 않습니다.',
        );
      }

      /* SNS 계정 소유자 검증 (네이버·카카오는 액세스 토큰, 애플은 identityToken 으로 검증한다)
       * 앱 심사 전용 계정은 SNS 연동이 없으므로 비밀번호만 검증한다. */
      if (
        !isReviewAccount(userEntity.username) &&
        this.snsVerifyService.supportsVerification(userEntity.provider)
      ) {
        const prefix = userEntity.provider;
        if (!userEntity.username.startsWith(prefix)) {
          throw new UnauthorizedException(
            '아이디 혹은 비밀번호가 일치하지 않습니다.',
          );
        }
        await this.snsVerifyService.assertSnsIdentity(
          userEntity.provider,
          userEntity.username.slice(prefix.length),
          requestDto.snsAccessToken,
        );
      }

      /* 활성화 여부가 false 인 경우, 403 예외를 반환한다. */
      if (!userEntity.isActive) {
        throw new ForbiddenException('미인가 사용자입니다.');
      }

      const payload: CustomJwtPayload = {
        sub: userEntity.id,
        username: userEntity.username,
        role: userEntity.role,
        tel: await CipherUtils.decryptWithAES256CTR(userEntity.tel),
      };

      await this.saveAppleRefreshToken(
        userEntity.id,
        userEntity.provider,
        requestDto.appleAuthorizationCode,
      );

      const token = await this.jwtService.signAsync(payload);
      return new ResponseDto(
        plainToInstance(
          SignInAuthResponseDto,
          { accessToken: token },
          {
            excludeExtraneousValues: true,
          },
        ),
      );
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * 로그아웃한다. 로그아웃 시, 기존에 등록되어있던 Notification Token 도 함께 제거한다.
   */
  async signOut(user: CustomJwtPayload, queries: QueryUserSignOutRequestDto) {
    if (queries.token) {
      const tokenEntity = await this.notificationTokenRepository.findOneBy({
        token: queries.token,
      });

      if (tokenEntity) {
        await tokenEntity.remove();
      }
    }

    return new ResponseDto();
  }

  /**
   * 회원탈퇴한다.
   *
   * 탈퇴 즉시, 해당 유저의 Notification Token 도 모두 제거한다.
   * @param user
   */
  async withdrawal(
    user: CustomJwtPayload,
    queries: QueryUserWithdrawalRequestDto,
  ) {
    const queryRunner = this.dataSource.createQueryRunner();

    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // 관리자는 전달받은 userId 를, 그 외(USER, BUSINESS)는 본인을 탈퇴 대상으로 한다.
      const targetUserId =
        user.role === RoleEnum.ADMIN ? queries.userId : user.sub;

      // id 가 undefined 이면 TypeORM 이 조건을 무시하고 임의의 유저를 조회하므로 반드시 막는다.
      if (!targetUserId) {
        throw new BadRequestException('탈퇴할 유저의 userId 가 필요합니다.');
      }

      // 유저 엔티티를 조회한다.
      const userEntity = await queryRunner.manager.findOneBy(User, {
        id: targetUserId,
      });

      // 유저 엔티티가 존재하지 않을 경우 예외를 발생시킨다.
      if (!userEntity) {
        throw new NotFoundException(
          `유저를 찾을 수 없습니다. userId=${targetUserId}`,
        );
      }

      // Notification Token 을 모두 제거한다.
      await queryRunner.manager.delete(NotificationToken, {
        userId: userEntity.id,
      });

      // 탈퇴 회원의 업체도 함께 삭제(soft delete)하여 앱/관리자 목록과 할인 노출에서 제외한다.
      await queryRunner.manager.softDelete(Company, { userId: userEntity.id });

      // Apple 로그인 회원은 탈퇴 후 Apple 토큰을 revoke 하기 위해 refresh token 을 미리 읽어둔다.
      const appleRefreshToken =
        userEntity.provider === SnsTypeEnum.APPLE
          ? (
              await queryRunner.manager.findOne(User, {
                where: { id: userEntity.id },
                select: { id: true, appleRefreshToken: true },
              })
            )?.appleRefreshToken
          : null;

      // 유저 엔티티를 softRemove 한다.
      await queryRunner.manager.softRemove(userEntity);

      await queryRunner.commitTransaction();

      // Apple 계정 연결 해제 (실패해도 탈퇴는 완료된 상태로 둔다)
      if (appleRefreshToken) {
        const decrypted =
          await CipherUtils.decryptWithAES256CTR(appleRefreshToken);
        await this.appleAuthService.revokeRefreshToken(decrypted);
      }

      return new ResponseDto();
    } catch (err) {
      console.log(err);
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * Apple 로그인 회원의 authorizationCode 를 refresh token 으로 교환하여 (암호화 후) 보관한다.
   * 탈퇴 시 Apple 토큰 revoke 에 사용하며, 교환에 실패해도 가입/로그인은 막지 않는다.
   */
  private async saveAppleRefreshToken(
    userId: number,
    provider: SnsTypeEnum | undefined | null,
    authorizationCode?: string,
  ): Promise<void> {
    if (provider !== SnsTypeEnum.APPLE || !authorizationCode) return;

    try {
      const refreshToken =
        await this.appleAuthService.exchangeAuthorizationCode(
          authorizationCode,
        );
      if (!refreshToken) return;

      await this.dataSource.getRepository(User).update(userId, {
        appleRefreshToken: await CipherUtils.encryptWithAES256CTR(refreshToken),
      });
    } catch (err) {
      console.log('[Apple] refresh token 저장 실패', err);
    }
  }

  async findUsername(queries: QueryUserFindUsernameRequestDto) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();

    try {
      // 인증된 유저인지 체크한다. 단, 테스트 휴대번호일 경우 체크를 생략한다.
      if (queries.tel !== process.env.TEST_TEL) {
        // 인증정보에서 가입하려는 유저의 가장 마지막 인증 정보를 가져온다.
        // 만일, 존재하지 않을 경우 예외를 발생시킨다.
        const foundCertEntity = await queryRunner.manager.findOneBy(
          AuthCertCode,
          {
            tel: await CipherUtils.encryptWithAES256CTR(queries.tel),
            used: true,
            type: AuthCertCodeEnum.FIND,
          },
        );

        if (!foundCertEntity) {
          throw new BadRequestException('인증정보가 없습니다.');
        }

        /* 인증 정보가 10분이 지났을 경우 예외를 발생시킨다. */
        const diff = dayjs().diff(dayjs(foundCertEntity.createdAt), 'minute');

        if (diff > 10) {
          throw new BadRequestException('인증시간이 만료되었습니다.');
        }

        /* 인증 성공 시, 인증 정보를 제거한다. */
        await queryRunner.manager.softRemove(foundCertEntity);
      }

      // 유저 엔티티를 조회한다.
      const userEntity = await queryRunner.manager.findOneBy(User, {
        tel: await CipherUtils.encryptWithAES256CTR(queries.tel),
      });

      if (!userEntity) {
        throw new NotFoundException('가입된 계정을 찾을 수 없습니다.');
      }

      return new ResponseDto(
        plainToInstance(UserUsernameResponseDto, userEntity, {
          excludeExtraneousValues: true,
        }),
      );
    } finally {
      await queryRunner.release();
    }
  }

  async updateLostPassword(requestDto: UserLostPasswordUpdateRequestDto) {
    const queryRunner = this.dataSource.createQueryRunner();

    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // 인증된 유저인지 체크한다. 단, 테스트 휴대번호일 경우 체크를 생략한다.
      if (requestDto.tel !== process.env.TEST_TEL) {
        // 인증정보에서 비밀번호를 변경하려는 유저의 가장 마지막 인증 정보를 가져온다.
        // 만일, 존재하지 않을 경우 예외를 발생시킨다.
        const foundCertEntity = await queryRunner.manager.findOneBy(
          AuthCertCode,
          {
            tel: await CipherUtils.encryptWithAES256CTR(requestDto.tel),
            used: true,
            type: AuthCertCodeEnum.FIND,
          },
        );

        if (!foundCertEntity) {
          throw new BadRequestException('인증정보가 없습니다.');
        }

        /* 인증 정보가 10분이 지났을 경우 예외를 발생시킨다. */
        const diff = dayjs().diff(dayjs(foundCertEntity.createdAt), 'minute');

        if (diff > 10) {
          throw new BadRequestException('인증시간이 만료되었습니다.');
        }

        /* 인증 성공 시, 인증 정보를 제거한다. */
        await queryRunner.manager.softRemove(foundCertEntity);
      }

      // 유저 엔티티를 조회한다.
      const userEntity = await queryRunner.manager.findOneBy(User, {
        username: requestDto.username,
        tel: await CipherUtils.encryptWithAES256CTR(requestDto.tel),
      });

      if (!userEntity) {
        throw new NotFoundException('가입된 계정을 찾을 수 없습니다.');
      }

      await queryRunner.manager.update<User>(
        User,
        {
          id: userEntity.id,
        },
        {
          password: await BcryptUtils.encrypt(requestDto.updatedPassword),
        },
      );

      await queryRunner.commitTransaction();

      return new ResponseDto(
        plainToInstance(
          SignUpAuthResponseDto,
          {
            ...userEntity,
            /* ClassTransformer 의 @Transform 데코레이터는 동기식으로 동작한다. 따라서 tel 프로퍼티를 먼저 복호화 후 변환한다. */
            tel: await CipherUtils.decryptWithAES256CTR(userEntity.tel),
          },
          {
            excludeExtraneousValues: true,
          },
        ),
      );
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * 유저의 비밀번호를 변경한다.
   * @param user :: 요청 유저 객체
   * @param queries :: 관리자일 경우 변경할 유저 고유키가 담긴 쿼리 객체
   * @param requestDto :: 변경할 비밀번호 객체
   */
  async updatePassword(
    user: CustomJwtPayload,
    queries: QueryUserPasswordRequestDto,
    requestDto: UserPasswordUpdateRequestDto,
  ) {
    const queryRunner = this.dataSource.createQueryRunner();

    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // 해당 값이 true 일 경우, 인증을 건너뛰고 전달받은 userId 를 통해 해당 유저의 비밀번호를 바로 변경하도록 한다.
      const isAdmin = user.role == RoleEnum.ADMIN;

      if (isAdmin && !queries.userId) {
        throw new BadRequestException('유저 고유키가 필요합니다.');
      }

      // 인증된 유저인지 체크한다. 단, 테스트 휴대번호일 경우 체크를 생략한다.
      if (!isAdmin && user.tel !== process.env.TEST_TEL) {
        // 인증정보에서 비밀번호를 변경하려는 유저의 가장 마지막 인증 정보를 가져온다.
        // 만일, 존재하지 않을 경우 예외를 발생시킨다.
        const foundCertEntity = await queryRunner.manager.findOneBy(
          AuthCertCode,
          {
            tel: await CipherUtils.encryptWithAES256CTR(user.tel),
            used: true,
            type: AuthCertCodeEnum.UPDATE,
          },
        );

        if (!foundCertEntity) {
          throw new BadRequestException('인증정보가 없습니다.');
        }

        /* 인증 정보가 10분이 지났을 경우 예외를 발생시킨다. */
        const diff = dayjs().diff(dayjs(foundCertEntity.createdAt), 'minute');

        if (diff > 10) {
          throw new BadRequestException('인증시간이 만료되었습니다.');
        }

        /* 인증 성공 시, 인증 정보를 제거한다. */
        await queryRunner.manager.softRemove(foundCertEntity);
      }

      // 유저 엔티티를 조회한다.
      const userEntity = await queryRunner.manager.findOneBy(User, {
        id: isAdmin ? queries.userId : user.sub,
      });

      if (!userEntity) {
        throw new NotFoundException('유저를 찾을 수 없습니다.');
      }

      await queryRunner.manager.update<User>(
        User,
        {
          id: userEntity.id,
        },
        {
          password: await BcryptUtils.encrypt(requestDto.password),
        },
      );

      await queryRunner.commitTransaction();

      return new ResponseDto(
        plainToInstance(
          SignUpAuthResponseDto,
          {
            ...userEntity,
            /* ClassTransformer 의 @Transform 데코레이터는 동기식으로 동작한다. 따라서 tel 프로퍼티를 먼저 복호화 후 변환한다. */
            tel: await CipherUtils.decryptWithAES256CTR(userEntity.tel),
          },
          {
            excludeExtraneousValues: true,
          },
        ),
      );
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }
}
