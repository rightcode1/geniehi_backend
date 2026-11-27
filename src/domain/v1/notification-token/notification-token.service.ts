import {
  BadRequestException,
  Injectable,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { CreateNotificationTokenRequestDto } from './dto/req/create-notification-token-request.dto';
import { CustomJwtPayload } from '../../../shared/interface/jwt-payload.interface';
import { InjectRepository } from '@nestjs/typeorm';
import { NotificationToken } from './entities/notification-token.entity';
import { Brackets, In, Repository } from 'typeorm';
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
import { Discount } from '../discount/entities/discount.entity';
import { Area } from '../area/entities/area.entity';
import { RegionAdRequestDto } from './dto/req/region-ad-request.dto';
import { RegionAdPreviewResponseDto } from './dto/res/region-ad-preview-response.dto';
import { UpdateNotificationTokenLocationRequestDto } from './dto/req/update-notification-token-location-request.dto';
import { Coupon } from '../coupon/entities/coupon.entity';
import { User } from '../user/entities/user.entity';
import {
  AdPaymentTypeEnum,
  AdSendHistory,
} from './entities/ad-send-history.entity';
import { SubscriptionService } from '../subscription/subscription.service';
import { OrganizationService } from '../organization/organization.service';
import { NotificationInboxService } from '../notification-inbox/notification-inbox.service';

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
    @InjectRepository(Discount)
    private readonly discountRepository: Repository<Discount>,
    @InjectRepository(Area)
    private readonly areaRepository: Repository<Area>,
    @InjectRepository(Coupon)
    private readonly couponRepository: Repository<Coupon>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(AdSendHistory)
    private readonly adSendHistoryRepository: Repository<AdSendHistory>,
    private readonly firebaseAdminService: FirebaseAdminService,
    private readonly subscriptionService: SubscriptionService,
    private readonly organizationService: OrganizationService,
    private readonly notificationInboxService: NotificationInboxService,
  ) {}

  private async syncInterestTokenBindings(params: {
    token: string;
    previousToken?: string;
    userId?: number;
  }) {
    const { token, previousToken, userId } = params;
    const normalizedPrevToken =
      previousToken && previousToken !== token ? previousToken : undefined;

    if (!userId && !normalizedPrevToken) {
      return;
    }

    const updatePayload: Partial<Interest> = {
      token,
      ...(userId ? { userId } : {}),
    };

    await this.interestRepository
      .createQueryBuilder()
      .update(Interest)
      .set(updatePayload)
      .where('"deletedAt" IS NULL')
      .andWhere(
        new Brackets((qb) => {
          if (userId) {
            qb.orWhere('"userId" = :userId', { userId });
          }
          if (normalizedPrevToken) {
            qb.orWhere('token = :previousToken', {
              previousToken: normalizedPrevToken,
            });
          }
        }),
      )
      .execute();
  }

  private async syncNotificationSettingsFromPreviousToken(params: {
    tokenEntity: NotificationToken;
    previousToken?: string;
  }) {
    const { tokenEntity, previousToken } = params;
    const normalizedPrevToken =
      previousToken && previousToken !== tokenEntity.token
        ? previousToken
        : undefined;
    if (!normalizedPrevToken) return;

    const previousEntity = await this.notificationTokenRepository.findOneBy({
      token: normalizedPrevToken,
    });
    if (!previousEntity) return;

    await this.notificationTokenRepository.update(tokenEntity.id, {
      allEnabled: previousEntity.allEnabled ?? true,
      serviceEnabled: previousEntity.serviceEnabled ?? true,
    });

    const previousRegionSettings = await this.regionSettingRepository.find({
      where: { token: normalizedPrevToken },
    });
    if (previousRegionSettings.length === 0) return;

    await this.regionSettingRepository.upsert(
      previousRegionSettings.map((setting) => ({
        token: tokenEntity.token,
        region: setting.region,
        enabled: setting.enabled,
      })),
      ['token', 'region'],
    );

    tokenEntity.allEnabled = previousEntity.allEnabled ?? true;
    tokenEntity.serviceEnabled = previousEntity.serviceEnabled ?? true;
  }

  async create(
    requestDto: CreateNotificationTokenRequestDto,
    user?: CustomJwtPayload,
  ) {
    // FCM 토큰이 바뀐 경우 이전 토큰으로 받은 알림을 새 토큰으로 옮긴다.
    await this.notificationInboxService.migrateToken(
      requestDto.previousToken,
      requestDto.token,
    );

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

      await this.syncInterestTokenBindings({
        token: requestDto.token,
        previousToken: requestDto.previousToken,
        userId: user?.sub,
      });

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

    await this.syncNotificationSettingsFromPreviousToken({
      tokenEntity: entity,
      previousToken: requestDto.previousToken,
    });

    await this.syncInterestTokenBindings({
      token: requestDto.token,
      previousToken: requestDto.previousToken,
      userId: user?.sub,
    });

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

    const regions = this._normalizeRegionList(
      regionsRaw.flatMap((r) => (r.region ?? '').split(',')),
    );

    const settings = regions.length
      ? await this.regionSettingRepository.find({
          where: { token },
        })
      : [];
    const settingMap =
      this._buildTokenRegionSettingMap(settings).get(token) ??
      new Map<string, boolean>();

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

  async updateRegionSettings(
    requestDto: UpdateNotificationRegionSettingsRequestDto,
  ) {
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

  async updateLocation(requestDto: UpdateNotificationTokenLocationRequestDto) {
    const tokenEntity = await this.getOrCreateTokenEntity(requestDto.token);

    await this.notificationTokenRepository.update(tokenEntity.id, {
      lastLatitude: requestDto.latitude,
      lastLongitude: requestDto.longitude,
      lastLocationUpdatedAt: new Date(),
    });

    const updated = await this.notificationTokenRepository.findOneByOrFail({
      id: tokenEntity.id,
    });

    return new ResponseDto(
      plainToInstance(NotificationTokenResponseDto, updated, {
        excludeExtraneousValues: true,
      }),
    );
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

    if (
      tokenEntity.allEnabled === false ||
      tokenEntity.serviceEnabled === false
    ) {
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
      requestDto.title,
    );

    await this.notificationLogRepository.save({
      message: requestDto.message,
      targetCount: 1,
      successCount: pushResult.successCount,
    });
    await this.notificationInboxService.recordForTokens([tokenEntity.token], {
      category: 'admin',
      title: requestDto.title,
      body: requestDto.message,
      data: requestDto.data,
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
      requestDto.title,
    );

    await this.notificationLogRepository.save({
      message: requestDto.message,
      targetCount: tokens.length,
      successCount: pushResult.successCount,
    });
    await this.notificationInboxService.recordForTokens(tokens, {
      category: 'admin',
      title: requestDto.title,
      body: requestDto.message,
      data: requestDto.data,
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

  // --------------------------------------------------------------------------
  // 지역 할인 광고 (BUSINESS)
  // --------------------------------------------------------------------------

  private _normalizeRegionName(region?: string | null) {
    return (region ?? '').trim().replace(/\s+/g, ' ');
  }

  private _isJejuAllRegion(region?: string | null) {
    const value = this._normalizeRegionName(region);
    return value === '제주도 전체' || value === '제주특별자치도';
  }

  private _isJejuCityRegion(region?: string | null) {
    const value = this._normalizeRegionName(region);
    return value.includes('제주') && value.includes('제주시');
  }

  private _isJejuSeogwipoRegion(region?: string | null) {
    const value = this._normalizeRegionName(region);
    return value.includes('제주') && value.includes('서귀포시');
  }

  private _isJejuRegion(region?: string | null) {
    return (
      this._isJejuAllRegion(region) ||
      this._isJejuCityRegion(region) ||
      this._isJejuSeogwipoRegion(region)
    );
  }

  private _regionMatchesSelected(selected: string, interestRegion: string) {
    if (
      this._canonicalRegionToken(selected) ===
      this._canonicalRegionToken(interestRegion)
    ) {
      return true;
    }

    if (this._isJejuAllRegion(selected)) {
      return this._isJejuRegion(interestRegion);
    }

    if (this._isJejuAllRegion(interestRegion)) {
      return this._isJejuRegion(selected);
    }

    if (this._isJejuCityRegion(selected)) {
      return this._isJejuCityRegion(interestRegion);
    }

    if (this._isJejuSeogwipoRegion(selected)) {
      return this._isJejuSeogwipoRegion(interestRegion);
    }

    return false;
  }

  private _canonicalRegionToken(region?: string | null) {
    return this._normalizeRegionName(region).replace(/[·.\s]/g, '');
  }

  private _normalizeRegionList(regions: Array<string | null | undefined>) {
    return Array.from(
      new Set(
        regions
          .map((region) => this._normalizeRegionName(region))
          .filter((region) => region.length > 0),
      ),
    );
  }

  private _buildTokenRegionSettingMap(
    settings: NotificationTokenRegionSetting[],
  ) {
    const settingMap = new Map<string, Map<string, boolean>>();

    for (const setting of settings) {
      const tokenMap =
        settingMap.get(setting.token) ?? new Map<string, boolean>();
      for (const region of this._normalizeRegionList(
        (setting.region ?? '').split(','),
      )) {
        tokenMap.set(region, setting.enabled);
      }
      settingMap.set(setting.token, tokenMap);
    }

    return settingMap;
  }

  private _normalizeDistanceKm(distanceKm?: number | null) {
    return Math.max(0, Math.min(400, Math.round(distanceKm ?? 0)));
  }

  private _isNationwideRadius(dto: RegionAdRequestDto) {
    return dto.adType === 'radius' && dto.isNationwide === true;
  }

  private _hasCoordinate(value?: number | null): value is number {
    return typeof value === 'number' && Number.isFinite(value);
  }

  private _resolveRequestMode(dto: RegionAdRequestDto) {
    if (dto.adType === 'radius' || dto.adType === 'dong') {
      return dto.adType;
    }
    return dto.targets?.length ? 'radius' : 'dong';
  }

  private _discountCategorySet(discount: Discount) {
    return new Set(
      (discount.category1 ?? [])
        .map((category) => (category ?? '').trim())
        .filter((category) => category.length > 0),
    );
  }

  private _interestCategoryMatches(
    rawCategory: string,
    discountCategories: Set<string>,
  ) {
    if (discountCategories.size === 0) return false;
    return rawCategory
      .split(',')
      .map((category) => category.trim())
      .filter((category) => category.length > 0)
      .some((category) => discountCategories.has(category));
  }

  private _parseRegion(region: string) {
    const parts = region.trim().split(' ').filter(Boolean);

    if (parts.length === 0) {
      return { si: '', gu: '', dong: '' };
    }
    if (parts.length === 1) {
      return { si: parts[0], gu: '', dong: '' };
    }
    if (parts.length === 2) {
      return { si: parts[0], gu: parts[1], dong: '' };
    }

    return {
      si: parts[0],
      gu: parts.slice(1, -1).join(' '),
      dong: parts[parts.length - 1],
    };
  }

  private _looksLikeDongUnit(value: string) {
    return /(동|읍|면|리)$/.test(value.trim());
  }

  private _distanceKm(lat1: number, lon1: number, lat2: number, lon2: number) {
    const toRad = (v: number) => (v * Math.PI) / 180;
    const R = 6371;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private async _resolveRegionCenters(regions: string[]) {
    const targetRegions = Array.from(
      new Set(
        regions
          .map((region) => region.trim())
          .filter((region) => region.length > 0),
      ),
    );
    if (targetRegions.length === 0) {
      return new Map<string, { latitude: number; longitude: number }>();
    }

    const pairs = targetRegions
      .map((r) => {
        const parsed = this._isJejuAllRegion(r)
          ? { si: '제주특별자치도', gu: '', dong: '' }
          : this._parseRegion(r);
        const parts = r.trim().split(' ').filter(Boolean);
        const isDongOnly =
          !this._isJejuAllRegion(r) &&
          parts.length === 1 &&
          this._looksLikeDongUnit(parts[0]);
        const isSiDong =
          !this._isJejuAllRegion(r) &&
          parts.length === 2 &&
          this._looksLikeDongUnit(parts[1]);

        return {
          region: r,
          ...parsed,
          isDongOnly,
          isSiDong,
        };
      })
      .filter((p) => p.si.length > 0);

    if (pairs.length === 0) {
      return new Map<string, { latitude: number; longitude: number }>();
    }

    const parseDongFromAddress = (address?: string) => {
      const parts = (address ?? '').trim().split(/\s+/).filter(Boolean);
      if (parts.length < 3) return '';
      return parts[2];
    };

    const qb = this.areaRepository.createQueryBuilder('area');
    pairs.forEach((p, idx) => {
      const siKey = `si${idx}`;
      const guKey = `gu${idx}`;
      const dongKey = `dong${idx}`;

      if (p.isDongOnly) {
        qb.orWhere(
          `(
            area.dong = :${dongKey}
            OR REPLACE(REPLACE(REPLACE(area.dong, '·', ''), '.', ''), ' ', '') = :${dongKey}Canonical
            OR area.address LIKE :${dongKey}Addr
            OR REPLACE(REPLACE(REPLACE(area.address, '·', ''), '.', ''), ' ', '') LIKE :${dongKey}AddrCanonical
          )`,
          {
            [dongKey]: p.si,
            [`${dongKey}Canonical`]: this._canonicalRegionToken(p.si),
            [`${dongKey}Addr`]: `%${p.si}%`,
            [`${dongKey}AddrCanonical`]: `%${this._canonicalRegionToken(p.si)}%`,
          },
        );
      } else if (p.isSiDong) {
        qb.orWhere(
          `(
            area.si = :${siKey}
            AND (
              area.dong = :${guKey}
              OR REPLACE(REPLACE(REPLACE(area.dong, '·', ''), '.', ''), ' ', '') = :${guKey}Canonical
              OR area.address LIKE :${guKey}Addr
              OR REPLACE(REPLACE(REPLACE(area.address, '·', ''), '.', ''), ' ', '') LIKE :${guKey}AddrCanonical
            )
          )`,
          {
            [siKey]: p.si,
            [guKey]: p.gu,
            [`${guKey}Canonical`]: this._canonicalRegionToken(p.gu),
            [`${guKey}Addr`]: `%${p.gu}%`,
            [`${guKey}AddrCanonical`]: `%${this._canonicalRegionToken(p.gu)}%`,
          },
        );
      } else if (p.dong) {
        qb.orWhere(
          `(
            area.si = :${siKey}
            AND area.gu = :${guKey}
            AND (
              area.dong = :${dongKey}
              OR REPLACE(REPLACE(REPLACE(area.dong, '·', ''), '.', ''), ' ', '') = :${dongKey}Canonical
              OR area.address LIKE :${dongKey}Addr
              OR REPLACE(REPLACE(REPLACE(area.address, '·', ''), '.', ''), ' ', '') LIKE :${dongKey}AddrCanonical
            )
          )`,
          {
            [siKey]: p.si,
            [guKey]: p.gu,
            [dongKey]: p.dong,
            [`${dongKey}Canonical`]: this._canonicalRegionToken(p.dong),
            [`${dongKey}Addr`]: `%${p.dong}%`,
            [`${dongKey}AddrCanonical`]: `%${this._canonicalRegionToken(p.dong)}%`,
          },
        );
      } else if (p.gu) {
        qb.orWhere(`(area.si = :${siKey} AND area.gu = :${guKey})`, {
          [siKey]: p.si,
          [guKey]: p.gu,
        });
      } else {
        qb.orWhere(`(area.si = :${siKey})`, {
          [siKey]: p.si,
        });
      }
    });

    const areas = await qb.getMany();

    type Center = { sumLat: number; sumLng: number; count: number };
    const centerMap = new Map<string, Center>();

    const addCenter = (key: string, lat: number, lng: number) => {
      if (!key) return;
      const cur = centerMap.get(key);
      if (!cur) {
        centerMap.set(key, { sumLat: lat, sumLng: lng, count: 1 });
        return;
      }
      cur.sumLat += lat;
      cur.sumLng += lng;
      cur.count += 1;
    };

    for (const a of areas) {
      const si = (a.si ?? '').trim();
      const gu = (a.gu ?? '').trim();
      const dong = (
        (a.dong ?? '').trim() || parseDongFromAddress(a.address)
      ).trim();
      if (!si) continue;

      addCenter(`${si}||`, a.latitude, a.longitude);
      if (gu) addCenter(`${si}|${gu}|`, a.latitude, a.longitude);
      if (dong) addCenter(`${si}|${dong}`, a.latitude, a.longitude);
      if (gu && dong) addCenter(`${si}|${gu}|${dong}`, a.latitude, a.longitude);
      if (dong) addCenter(dong, a.latitude, a.longitude);
      if (dong)
        addCenter(
          `${si}|${this._canonicalRegionToken(dong)}`,
          a.latitude,
          a.longitude,
        );
      if (gu && dong)
        addCenter(
          `${si}|${gu}|${this._canonicalRegionToken(dong)}`,
          a.latitude,
          a.longitude,
        );
      if (dong)
        addCenter(this._canonicalRegionToken(dong), a.latitude, a.longitude);
    }

    const centerByRegion = new Map<
      string,
      { latitude: number; longitude: number }
    >();
    for (const p of pairs) {
      const key = p.isDongOnly
        ? this._canonicalRegionToken(p.si)
        : p.isSiDong
          ? `${p.si}|${this._canonicalRegionToken(p.gu)}`
          : p.dong
            ? `${p.si}|${p.gu}|${this._canonicalRegionToken(p.dong)}`
            : p.gu
              ? `${p.si}|${p.gu}|`
              : `${p.si}||`;
      const center = centerMap.get(key);
      if (!center) continue;

      centerByRegion.set(p.region, {
        latitude: center.sumLat / center.count,
        longitude: center.sumLng / center.count,
      });
    }

    return centerByRegion;
  }

  private async _resolveDiscount(discountId: number) {
    const entity = await this.discountRepository.findOne({
      where: { id: discountId },
      relations: { company: true, images: true },
    });
    if (!entity) {
      throw new NotFoundException(
        `해당 할인 정보를 찾을 수 없습니다. discountId=${discountId}`,
      );
    }
    if (!entity.company) {
      throw new NotFoundException(
        `해당 할인에 연결된 업체 정보를 찾을 수 없습니다. discountId=${discountId}`,
      );
    }
    return entity;
  }

  private async _queryCategoryMatchedInterestRows(discount: Discount) {
    const discountCategories = this._discountCategorySet(discount);
    if (discountCategories.size === 0) {
      return [];
    }

    const qb = this.interestRepository
      .createQueryBuilder('interest')
      .select(['interest.token', 'interest.region', 'interest.category'])
      .where('interest.token IS NOT NULL');

    qb.andWhere(
      new Brackets((categoryQb) => {
        Array.from(discountCategories).forEach((category, index) => {
          categoryQb.orWhere(`interest.category LIKE :category${index}`, {
            [`category${index}`]: `%${category}%`,
          });
        });
      }),
    );

    const rows = await qb.getRawMany<{
      interest_token: string;
      interest_region: string;
      interest_category: string;
    }>();

    return rows.filter((row) =>
      this._interestCategoryMatches(
        row.interest_category ?? '',
        discountCategories,
      ),
    );
  }

  private async _buildRadiusRegionAdTargets(
    dto: RegionAdRequestDto,
    discount: Discount,
  ) {
    const centerLatitude = dto.centerLatitude;
    const centerLongitude = dto.centerLongitude;
    const isNationwide = this._isNationwideRadius(dto);
    const distanceKm = isNationwide
      ? null
      : this._normalizeDistanceKm(dto.distanceKm);
    if (
      !isNationwide &&
      (!this._hasCoordinate(centerLatitude) ||
        !this._hasCoordinate(centerLongitude))
    ) {
      return { discount, regions: [], tokens: [], targetCount: 0 };
    }

    const interestRows = await this._queryCategoryMatchedInterestRows(discount);
    const tokenRegions = new Map<string, Set<string>>();
    for (const row of interestRows) {
      const token = row.interest_token;
      if (!token) continue;

      const existing = tokenRegions.get(token) ?? new Set<string>();
      for (const region of this._normalizeRegionList(
        (row.interest_region ?? '').split(','),
      )) {
        existing.add(region);
      }
      if (existing.size > 0) {
        tokenRegions.set(token, existing);
      }
    }
    const candidateTokens = Array.from(tokenRegions.keys());
    if (candidateTokens.length === 0) {
      return {
        discount,
        regions: [],
        tokens: [],
        targetCount: 0,
      };
    }

    const tokenEntities = await this.notificationTokenRepository.find({
      where: { token: In(candidateTokens) },
    });
    const enabledTokenEntities = tokenEntities.filter(
      (tokenEntity) =>
        (tokenEntity.allEnabled ?? true) &&
        (tokenEntity.serviceEnabled ?? true),
    );
    if (enabledTokenEntities.length === 0) {
      return {
        discount,
        regions: [],
        tokens: [],
        targetCount: 0,
      };
    }

    const enabledTokens = enabledTokenEntities.map((entity) => entity.token);
    const interestRegions = this._normalizeRegionList(
      Array.from(tokenRegions.values()).flatMap((regions) =>
        Array.from(regions),
      ),
    );
    const interestCenters = await this._resolveRegionCenters(interestRegions);
    const regionSettings = interestRegions.length
      ? await this.regionSettingRepository.find({
          where: {
            token: In(enabledTokens),
          },
        })
      : [];
    const settingMap = this._buildTokenRegionSettingMap(regionSettings);

    const finalTokens: string[] = [];
    for (const tokenEntity of enabledTokenEntities) {
      const token = tokenEntity.token;
      const regions = tokenRegions.get(token);
      if (!regions || regions.size === 0) continue;
      const tokenSetting = settingMap.get(token);
      const hasEnabledRegion = Array.from(regions).some((region) => {
        const enabled = tokenSetting?.get(region);
        return enabled !== false;
      });
      if (!hasEnabledRegion) continue;

      if (isNationwide) {
        finalTokens.push(token);
        continue;
      }

      const hasLiveLocation =
        this._hasCoordinate(tokenEntity.lastLatitude) &&
        this._hasCoordinate(tokenEntity.lastLongitude);
      if (hasLiveLocation) {
        const liveDistance = this._distanceKm(
          centerLatitude!,
          centerLongitude!,
          tokenEntity.lastLatitude!,
          tokenEntity.lastLongitude!,
        );
        if (liveDistance <= distanceKm!) {
          finalTokens.push(token);
          continue;
        }
      }

      let matchedByInterestRegion = false;
      for (const region of regions) {
        const enabled = tokenSetting?.get(region);
        if (enabled === false) continue;

        const interestCenter = interestCenters.get(region);
        if (!interestCenter) continue;

        const currentDistance = this._distanceKm(
          centerLatitude!,
          centerLongitude!,
          interestCenter.latitude,
          interestCenter.longitude,
        );
        if (currentDistance <= distanceKm!) {
          matchedByInterestRegion = true;
          break;
        }
      }

      if (matchedByInterestRegion) {
        finalTokens.push(token);
      }
    }

    return {
      discount,
      regions: [],
      tokens: finalTokens,
      targetCount: finalTokens.length,
    };
  }

  private async _buildDongRegionAdTargets(
    dto: RegionAdRequestDto,
    discount: Discount,
  ) {
    const selectedRegions = this._normalizeRegionList(dto.regions ?? []);
    if (selectedRegions.length === 0) {
      return { discount, regions: [], tokens: [], targetCount: 0 };
    }

    const selectedRegionSet = new Set(
      selectedRegions.map((region) => this._canonicalRegionToken(region)),
    );
    const interestRows = await this._queryCategoryMatchedInterestRows(discount);
    const tokenRegions = new Map<string, Set<string>>();

    for (const row of interestRows) {
      const token = row.interest_token;
      if (!token) continue;

      const matchedRegions = this._normalizeRegionList(
        (row.interest_region ?? '').split(','),
      ).filter((region) => {
        if (selectedRegionSet.has(this._canonicalRegionToken(region))) {
          return true;
        }
        return selectedRegions.some((selected) =>
          this._regionMatchesSelected(selected, region),
        );
      });

      if (matchedRegions.length === 0) continue;
      tokenRegions.set(token, new Set(matchedRegions));
    }

    return this._finalizeFixedRegionAdTargets({
      discount,
      tokenRegions,
      selectedRegions,
    });
  }

  private async _finalizeFixedRegionAdTargets(params: {
    discount: Discount;
    tokenRegions: Map<string, Set<string>>;
    selectedRegions: string[];
  }) {
    const { discount, tokenRegions, selectedRegions } = params;
    const candidateTokens = Array.from(tokenRegions.keys());
    if (candidateTokens.length === 0) {
      return {
        discount,
        regions: selectedRegions,
        tokens: [],
        targetCount: 0,
      };
    }

    const tokenEntities = await this.notificationTokenRepository.find({
      where: { token: In(candidateTokens) },
    });
    const enabledTokens = tokenEntities
      .filter((tokenEntity) => {
        return (
          (tokenEntity.allEnabled ?? true) &&
          (tokenEntity.serviceEnabled ?? true)
        );
      })
      .map((tokenEntity) => tokenEntity.token);

    if (enabledTokens.length === 0) {
      return {
        discount,
        regions: selectedRegions,
        tokens: [],
        targetCount: 0,
      };
    }

    const matchedRegions = Array.from(
      new Set(
        Array.from(tokenRegions.values()).flatMap((regions) =>
          Array.from(regions),
        ),
      ),
    );
    const regionSettings = matchedRegions.length
      ? await this.regionSettingRepository.find({
          where: {
            token: In(enabledTokens),
          },
        })
      : [];
    const settingMap = this._buildTokenRegionSettingMap(regionSettings);

    const finalTokens: string[] = [];
    for (const token of enabledTokens) {
      const regions = tokenRegions.get(token);
      if (!regions || regions.size === 0) continue;
      const tokenSetting = settingMap.get(token);

      let ok = false;
      for (const region of regions) {
        const enabled = tokenSetting?.get(region);
        if (enabled === false) continue;
        ok = true;
        break;
      }
      if (ok) finalTokens.push(token);
    }

    return {
      discount,
      regions: selectedRegions,
      tokens: finalTokens,
      targetCount: finalTokens.length,
    };
  }

  private async _buildRegionAdTargets(dto: RegionAdRequestDto) {
    const discount = await this._resolveDiscount(dto.discountId);
    const mode = this._resolveRequestMode(dto);

    if (mode === 'dong') {
      return this._buildDongRegionAdTargets(dto, discount);
    }

    if (
      !this._hasCoordinate(dto.centerLatitude) &&
      !this._hasCoordinate(dto.centerLongitude) &&
      dto.targets?.length
    ) {
      dto.centerRegion = dto.targets[0]?.region;
      dto.distanceKm = dto.targets[0]?.distanceKm;
    }

    if (
      !this._hasCoordinate(dto.centerLatitude) ||
      !this._hasCoordinate(dto.centerLongitude)
    ) {
      const centerRegion = this._normalizeRegionName(dto.centerRegion);
      if (centerRegion) {
        const targetCenters = await this._resolveRegionCenters([centerRegion]);
        const center = targetCenters.get(centerRegion);
        if (center) {
          dto.centerLatitude = center.latitude;
          dto.centerLongitude = center.longitude;
        }
      }
    }

    return this._buildRadiusRegionAdTargets(dto, discount);
  }

  private async _validateCouponIfRequested(
    dto: RegionAdRequestDto,
    discount: Discount,
  ) {
    if (!dto.couponId) return null;

    const coupon = await this.couponRepository.findOne({
      where: { id: dto.couponId },
    });
    if (!coupon) {
      throw new NotFoundException(
        `쿠폰을 찾을 수 없습니다. couponId=${dto.couponId}`,
      );
    }
    if (coupon.companyId !== discount.companyId) {
      throw new BadRequestException('해당 할인 업체의 쿠폰이 아닙니다.');
    }
    if (coupon.refundedAt) {
      throw new BadRequestException('환불된 쿠폰입니다.');
    }
    if (coupon.usedAt) {
      throw new BadRequestException('이미 사용된 쿠폰입니다.');
    }
    if (new Date(coupon.startAt).getTime() > Date.now()) {
      throw new BadRequestException('아직 사용할 수 없는 쿠폰입니다.');
    }
    if (new Date(coupon.endAt).getTime() < Date.now()) {
      throw new BadRequestException('기간이 만료된 쿠폰입니다.');
    }
    const requestIsNationwide = dto.isNationwide === true;
    if (coupon.isNationwide !== requestIsNationwide) {
      throw new BadRequestException(
        '쿠폰 종류와 광고 반경이 일치하지 않습니다.',
      );
    }
    if (!coupon.isNationwide && coupon.distanceKm !== dto.distanceKm) {
      throw new BadRequestException(
        '쿠폰 종류와 광고 반경이 일치하지 않습니다.',
      );
    }

    return coupon;
  }

  async previewRegionAd(dto: RegionAdRequestDto) {
    const res = await this._buildRegionAdTargets(dto);
    return new ResponseDto(
      plainToInstance(
        RegionAdPreviewResponseDto,
        { targetCount: res.targetCount ?? 0 },
        { excludeExtraneousValues: true },
      ),
    );
  }

  /**
   * 손님 불러오기 이용 권한 확인: 단체 코드 등록 또는 구독 중이어야 한다.
   * 단체/구독은 가맹 비용이므로 손님 불러오기는 별도로 반경 쿠폰(구매 또는 단체 쿠폰)이 필요하다.
   */
  private async _resolveAdSender(userId: number) {
    const user = await this.userRepository.findOneBy({ id: userId });
    if (!user) {
      throw new NotFoundException(`유저를 찾을 수 없습니다. userId=${userId}`);
    }
    if (user.organizationId) {
      return { organizationId: user.organizationId };
    }
    if (await this.subscriptionService.hasActiveSubscription(userId)) {
      return { organizationId: undefined };
    }
    throw new ForbiddenException(
      '구독 또는 단체 코드 등록 후 손님 불러오기를 이용할 수 있습니다.',
    );
  }

  private _regionAdTargetLabel(dto: RegionAdRequestDto, regions: string[]) {
    if (dto.adType === 'dong') {
      return regions.length > 0 ? regions.join(', ') : '-';
    }
    if (dto.isNationwide) return '전국';
    return dto.distanceKm ? `반경 ${dto.distanceKm}km` : '반경';
  }

  async sendRegionAd(dto: RegionAdRequestDto, userId: number) {
    // 손님 불러오기는 반경 쿠폰으로만 발송한다. (동 지정 광고와 포인트 차감 방식은 없앴다)
    if (dto.adType !== 'radius') {
      throw new BadRequestException(
        '동 지정 광고는 더 이상 지원하지 않습니다. 반경 쿠폰으로 발송해주세요.',
      );
    }
    if (!dto.couponId && !dto.organizationCouponId) {
      throw new BadRequestException(
        '사용할 쿠폰을 선택해주세요. 쿠폰은 결제하기에서 구매할 수 있습니다.',
      );
    }
    const sender = await this._resolveAdSender(userId);
    const res = await this._buildRegionAdTargets(dto);
    const tokens = res.tokens;
    const discount = res.discount;
    // 승인 전(비활성) 업체의 할인은 업체 주인·관리자에게만 보이므로,
    // 발송하면 받은 사람이 알림을 눌러도 할인이 보이지 않는다.
    if (!discount.company.active) {
      throw new BadRequestException(
        '관리자 승인 후 손님 불러오기를 이용할 수 있습니다. 업체 승인을 기다려주세요.',
      );
    }
    if (dto.couponId && dto.organizationCouponId) {
      throw new BadRequestException('쿠폰은 하나만 사용할 수 있습니다.');
    }
    const coupon = await this._validateCouponIfRequested(dto, discount);
    const organizationCoupon = dto.organizationCouponId
      ? await this.organizationService.validateCouponForAd(
          userId,
          dto.organizationCouponId,
          {
            isNationwide: dto.isNationwide === true,
            distanceKm: dto.distanceKm,
          },
        )
      : null;

    if (tokens.length === 0) {
      await this.notificationLogRepository.save({
        message: '[광고] 대상 없음',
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

    await this.discountRepository.update(discount.id, {
      adStartedAt: new Date(),
    });

    const title = '직할시 할인이 도착했어요';
    const body = `${discount.name} ${discount.discountPrice}원`;
    const imageUrl = discount.images?.[0]?.url;

    // 단체 쿠폰은 발송 전에 사용 처리하여 동시 요청으로 두 번 쓰이지 않게 한다.
    const organizationCouponUse = organizationCoupon
      ? await this.organizationService.markCouponUsed(
          organizationCoupon.id,
          userId,
        )
      : null;

    const pushData: Record<string, string> = {
      clickAction: 'discountDetail',
      storeId: String(discount.companyId),
      productId: String(discount.id),
      ...(imageUrl ? { imageUrl: String(imageUrl) } : {}),
    };

    let pushResult: Awaited<ReturnType<FirebaseAdminService['appPush']>>;
    try {
      pushResult = await this.firebaseAdminService.appPush(
        body,
        tokens,
        pushData,
        title,
      );
    } catch (e) {
      if (organizationCouponUse) {
        await this.organizationService.cancelCouponUse(organizationCouponUse);
      }
      throw e;
    }
    if (coupon) {
      coupon.usedAt = new Date();
      await this.couponRepository.save(coupon);
    }

    await this.notificationLogRepository.save({
      message: `${title} | ${body}`,
      targetCount: tokens.length,
      successCount: pushResult.successCount,
    });
    // 앱 알림 화면에 표시되도록 받는 기기마다 알림함에 저장한다.
    await this.notificationInboxService.recordForTokens(tokens, {
      category: 'discount',
      title,
      body,
      data: pushData,
    });

    const paymentType = coupon
      ? AdPaymentTypeEnum.COUPON
      : AdPaymentTypeEnum.ORGANIZATION_COUPON;

    const history = await this.adSendHistoryRepository.save(
      this.adSendHistoryRepository.create({
        userId,
        companyId: discount.companyId,
        discountId: discount.id,
        discountName: discount.name,
        adType: dto.adType,
        targetLabel: this._regionAdTargetLabel(dto, res.regions),
        targetCount: tokens.length,
        successCount: pushResult.successCount,
        paymentType,
        organizationId: sender.organizationId,
        organizationCouponId: organizationCoupon?.id,
      }),
    );
    if (organizationCouponUse) {
      await this.organizationService.linkCouponUseHistory(
        organizationCouponUse.id,
        history.id,
      );
    }

    return new ResponseDto(
      plainToInstance(SendPushResponseDto, {
        targetCount: res.targetCount ?? 0,
        successCount: pushResult.successCount,
        failureCount: pushResult.failureCount,
        errorCodes: pushResult.errorCodes,
      }),
    );
  }
}
