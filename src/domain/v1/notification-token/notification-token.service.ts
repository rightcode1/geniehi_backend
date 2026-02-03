import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateNotificationTokenRequestDto } from './dto/req/create-notification-token-request.dto';
import { CustomJwtPayload } from '../../../shared/interface/jwt-payload.interface';
import { InjectRepository } from '@nestjs/typeorm';
import { NotificationToken } from './entities/notification-token.entity';
import { Repository } from 'typeorm';
import { ResponseDto } from '../../../shared/dto/response.dto';
import { plainToInstance } from 'class-transformer';
import { NotificationTokenResponseDto } from './dto/res/notification-token-response.dto';
import { Interest } from '../interest/entities/interest.entity';
import { NotificationTokenRegionSetting } from './entities/notification-token-region-setting.entity';
import { UpdateNotificationSettingsRequestDto } from './dto/req/update-notification-settings-request.dto';
import { UpdateNotificationRegionSettingsRequestDto } from './dto/req/update-notification-region-settings-request.dto';
import { NotificationSettingsResponseDto } from './dto/res/notification-settings-response.dto';
import { FirebaseAdminService } from '../../../shared/lib/firebase-admin/firebase-admin.service';
import { SendPushRequestDto } from './dto/req/send-push-request.dto';
import { SendPushResponseDto } from './dto/res/send-push-response.dto';
import { NotificationLog } from '../notification-log/entities/notification-log.entity';

@Injectable()
export class NotificationTokenService {
  constructor(
    @InjectRepository(NotificationToken)
    private readonly notificationTokenRepository: Repository<NotificationToken>,
    @InjectRepository(NotificationTokenRegionSetting)
    private readonly regionSettingRepository: Repository<NotificationTokenRegionSetting>,
    @InjectRepository(Interest)
    private readonly interestRepository: Repository<Interest>,
    @InjectRepository(NotificationLog)
    private readonly notificationLogRepository: Repository<NotificationLog>,
    private readonly firebaseAdminService: FirebaseAdminService,
  ) {}

  async create(
    requestDto: CreateNotificationTokenRequestDto,
    user?: CustomJwtPayload,
  ) {
    /* 데이터베이스에 기존 존재하는 토큰이 있는지 확인한다. 만일, 존재할 경우 등록하지 않는다. 그러나, 요청 유저 고유키가 존재할 경우 기존 존재하는 엔티티의 유저 고유키를 업데이트한다. */
    const tokenEntity = await this.notificationTokenRepository.findOneBy({
      token: requestDto.token,
    });

    if (tokenEntity) {
      if (user?.sub) {
        console.log(
          `===> 토큰이 존재하며, 유저 고유키가 존재합니다. 해당 토큰의 유저 고유키를 업데이트합니다. userId=${user.sub}, token=${requestDto.token}`,
        );
        await tokenEntity.updateUserId(user.sub);
      } else {
        console.log('===> 토큰이 존재합니다. 등록하지 않습니다.');
      }

      return new ResponseDto(
        plainToInstance(NotificationTokenResponseDto, tokenEntity, {
          excludeExtraneousValues: true,
        }),
      );
    }
    console.log('===> 토큰이 존재하지 않습니다. 등록합니다.');

    const entity = await this.notificationTokenRepository.save(
      requestDto.toEntity(user?.sub),
    );

    return new ResponseDto(
      plainToInstance(NotificationTokenResponseDto, entity, {
        excludeExtraneousValues: true,
      }),
    );
  }

  async findAll(user: CustomJwtPayload) {
    const userId = user.sub;

    const entities = await this.notificationTokenRepository.findBy({ userId });

    return new ResponseDto(
      plainToInstance(NotificationTokenResponseDto, entities, {
        excludeExtraneousValues: true,
      }),
    );
  }

  async remove(token: string) {
    const entity = await this.notificationTokenRepository.findOneBy({ token });

    if (!entity) {
      throw new NotFoundException(
        `해당하는 알림 토큰이 존재하지 않습니다. token=${token}`,
      );
    }

    await entity.remove();

    return new ResponseDto(
      plainToInstance(NotificationTokenResponseDto, entity, {
        excludeExtraneousValues: true,
      }),
    );
  }

  private async getOrCreateTokenEntity(token: string) {
    let tokenEntity = await this.notificationTokenRepository.findOneBy({
      token,
    });
    if (!tokenEntity) {
      tokenEntity = await this.notificationTokenRepository.save(
        new NotificationToken({ token }),
      );
    }
    return tokenEntity;
  }

  async getSettings(token: string) {
    if (!token) {
      throw new BadRequestException('token은 필수입니다.');
    }
    const tokenEntity = await this.getOrCreateTokenEntity(token);

    const regionsRaw = await this.interestRepository
      .createQueryBuilder('interest')
      .select('interest.region', 'region')
      .addSelect('MAX(interest.id)', 'maxId')
      .where('interest.token = :token', { token })
      .groupBy('interest.region')
      .orderBy('MAX(interest.id)', 'DESC')
      .getRawMany<{ region: string; maxId: string }>();

    const regions = regionsRaw.map((r) => r.region);

    const settings = regions.length
      ? await this.regionSettingRepository.find({
          where: { token },
        })
      : [];
    const settingMap = new Map(settings.map((s) => [s.region, s.enabled]));

    const regionItems = regions.map((region) => ({
      region,
      enabled: settingMap.get(region) ?? true,
    }));

    return new ResponseDto(
      plainToInstance(
        NotificationSettingsResponseDto,
        {
          token: tokenEntity.token,
          allEnabled: tokenEntity.allEnabled ?? true,
          serviceEnabled: tokenEntity.serviceEnabled ?? true,
          regions: regionItems,
        },
        { excludeExtraneousValues: true },
      ),
    );
  }

  async updateSettings(requestDto: UpdateNotificationSettingsRequestDto) {
    const tokenEntity = await this.getOrCreateTokenEntity(requestDto.token);

    await this.notificationTokenRepository.update(tokenEntity.id, {
      ...(requestDto.allEnabled !== undefined && {
        allEnabled: requestDto.allEnabled,
      }),
      ...(requestDto.serviceEnabled !== undefined && {
        serviceEnabled: requestDto.serviceEnabled,
      }),
    });

    return this.getSettings(requestDto.token);
  }

  async updateRegionSettings(requestDto: UpdateNotificationRegionSettingsRequestDto) {
    await this.getOrCreateTokenEntity(requestDto.token);

    const rows = requestDto.regions.map((r) => ({
      token: requestDto.token,
      region: r.region,
      enabled: r.enabled,
    }));

    if (rows.length > 0) {
      await this.regionSettingRepository.upsert(rows, ['token', 'region']);
    }

    return this.getSettings(requestDto.token);
  }

  async sendServicePush(requestDto: SendPushRequestDto) {
    if (!requestDto.token) {
      throw new BadRequestException('token은 필수입니다.');
    }
    const tokenEntity = await this.notificationTokenRepository.findOneBy({
      token: requestDto.token,
    });
    if (!tokenEntity) {
      throw new NotFoundException('해당 토큰이 존재하지 않습니다.');
    }

    if (tokenEntity.allEnabled === false || tokenEntity.serviceEnabled === false) {
      return new ResponseDto(
        plainToInstance(SendPushResponseDto, {
          targetCount: 0,
          successCount: 0,
          failureCount: 0,
        }),
      );
    }

    const pushResult = await this.firebaseAdminService.appPush(
      requestDto.message,
      [tokenEntity.token],
      requestDto.data,
    );

    await this.notificationLogRepository.save({
      message: requestDto.message,
      targetCount: 1,
      successCount: pushResult.successCount,
    });

    return new ResponseDto(
      plainToInstance(SendPushResponseDto, {
        targetCount: 1,
        successCount: pushResult.successCount,
        failureCount: pushResult.failureCount,
        errorCodes: pushResult.errorCodes,
      }),
    );
  }

  async sendServicePushAll(requestDto: SendPushRequestDto) {
    const entities = await this.notificationTokenRepository
      .createQueryBuilder('token')
      .select(['token.token'])
      .where('(token.allEnabled IS NULL OR token.allEnabled = :allEnabled)', {
        allEnabled: true,
      })
      .andWhere(
        '(token.serviceEnabled IS NULL OR token.serviceEnabled = :serviceEnabled)',
        { serviceEnabled: true },
      )
      .getMany();
    const tokens = entities.map((e) => e.token).filter(Boolean);

    if (tokens.length === 0) {
      await this.notificationLogRepository.save({
        message: requestDto.message,
        targetCount: 0,
        successCount: 0,
      });
      return new ResponseDto(
        plainToInstance(SendPushResponseDto, {
          targetCount: 0,
          successCount: 0,
          failureCount: 0,
        }),
      );
    }

    const pushResult = await this.firebaseAdminService.appPush(
      requestDto.message,
      tokens,
      requestDto.data,
    );

    await this.notificationLogRepository.save({
      message: requestDto.message,
      targetCount: tokens.length,
      successCount: pushResult.successCount,
    });

    return new ResponseDto(
      plainToInstance(SendPushResponseDto, {
        targetCount: tokens.length,
        successCount: pushResult.successCount,
        failureCount: pushResult.failureCount,
        errorCodes: pushResult.errorCodes,
      }),
    );
  }
}
