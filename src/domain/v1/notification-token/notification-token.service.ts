import {
  BadRequestException,
  Injectable,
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
import { Point } from '../point/entities/point.entity';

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
    @InjectRepository(Point)
    private readonly pointRepository: Repository<Point>,
    private readonly firebaseAdminService: FirebaseAdminService,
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
      requestDto.title,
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
      requestDto.title,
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

  // --------------------------------------------------------------------------
  // 지역 할인 광고 (BUSINESS)
  // --------------------------------------------------------------------------

  private _normalizeRegions(regions: string[]) {
    const out: string[] = [];
    for (const r of regions) {
      if (!r) continue;
      const parts = r
        .split(',')
        .map((v) => v.trim())
        .filter((v) => v.length > 0);
      out.push(...parts);
    }
    return Array.from(new Set(out));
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
      gu: parts[1],
      dong: parts.slice(2).join(' '),
    };
  }

  private _distanceKm(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number,
  ) {
    const toRad = (v: number) => (v * Math.PI) / 180;
    const R = 6371;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) *
        Math.cos(toRad(lat2)) *
        Math.sin(dLon / 2) ** 2;
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private async _filterRegionsByDistance(
    regions: string[],
    distanceKm: number | undefined,
    centerLat: number,
    centerLng: number,
  ) {
    if (distanceKm == null || distanceKm <= 0) {
      return this._normalizeRegions(regions);
    }
    const targetRegions = this._normalizeRegions(regions);
    if (targetRegions.length === 0) return [];

    const pairs = targetRegions
      .map((r) => ({ region: r, ...this._parseRegion(r) }))
      .filter((p) => p.si.length > 0);

    if (pairs.length === 0) return [];

    const parseDongFromAddress = (address?: string) => {
      const parts = (address ?? '')
        .trim()
        .split(/\s+/)
        .filter(Boolean);
      if (parts.length < 3) return '';
      return parts[2];
    };

    const qb = this.areaRepository.createQueryBuilder('area');
    pairs.forEach((p, idx) => {
      const siKey = `si${idx}`;
      const guKey = `gu${idx}`;
      const dongKey = `dong${idx}`;

      if (p.dong) {
        qb.orWhere(
          `(area.si = :${siKey} AND area.gu = :${guKey} AND (area.dong = :${dongKey} OR area.address LIKE :${dongKey}Addr))`,
          {
            [siKey]: p.si,
            [guKey]: p.gu,
            [dongKey]: p.dong,
            [`${dongKey}Addr`]: `%${p.dong}%`,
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
      const dong = ((a.dong ?? '').trim() || parseDongFromAddress(a.address)).trim();
      if (!si) continue;

      addCenter(`${si}||`, a.latitude, a.longitude);
      if (gu) addCenter(`${si}|${gu}|`, a.latitude, a.longitude);
      if (gu && dong) addCenter(`${si}|${gu}|${dong}`, a.latitude, a.longitude);
    }

    const filtered: string[] = [];
    for (const p of pairs) {
      const key = `${p.si}|${p.gu}|${p.dong}`;
      const center = centerMap.get(key);
      if (!center) continue;

      const lat = center.sumLat / center.count;
      const lng = center.sumLng / center.count;
      const d = this._distanceKm(centerLat, centerLng, lat, lng);

      if (d <= distanceKm) {
        filtered.push(p.region);
      }
    }

    return Array.from(new Set(filtered));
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

  private async _buildRegionAdTargets(dto: RegionAdRequestDto) {
    const discount = await this._resolveDiscount(dto.discountId);
    const centerLat = discount.company.latitude;
    const centerLng = discount.company.longitude;

    const normalizedRegions = this._normalizeRegions(dto.regions ?? []);
    const filteredRegions = await this._filterRegionsByDistance(
      normalizedRegions,
      dto.distanceKm,
      centerLat,
      centerLng,
    );

    if (filteredRegions.length === 0) {
      return {
        discount,
        regions: [],
        tokens: [],
      };
    }

    const interestQb = this.interestRepository
      .createQueryBuilder('interest')
      .select(['interest.token', 'interest.region'])
      .where('interest.token IS NOT NULL');

    interestQb.andWhere(
      new Brackets((or) => {
        filteredRegions.forEach((r, idx) => {
          or.orWhere(`interest.region LIKE :r${idx}`, {
            [`r${idx}`]: `%${r}%`,
          });
        });
      }),
    );

    const interestRows = await interestQb.getRawMany<{
      interest_token: string;
      interest_region: string;
    }>();

    const regionSet = new Set(filteredRegions);
    const tokenRegions = new Map<string, Set<string>>();
    for (const row of interestRows) {
      const token = row.interest_token;
      if (!token) continue;
      const regions = (row.interest_region ?? '')
        .split(',')
        .map((v) => v.trim())
        .filter(Boolean);
      for (const r of regions) {
        if (!regionSet.has(r)) continue;
        const set = tokenRegions.get(token) ?? new Set<string>();
        set.add(r);
        tokenRegions.set(token, set);
      }
    }

    const candidateTokens = Array.from(tokenRegions.keys());
    if (candidateTokens.length === 0) {
      return {
        discount,
        regions: filteredRegions,
        tokens: [],
      };
    }

    const tokenEntities = await this.notificationTokenRepository.find({
      where: { token: In(candidateTokens) },
    });
    const enabledTokens = tokenEntities
      .filter((t) => (t.allEnabled ?? true) && (t.serviceEnabled ?? true))
      .map((t) => t.token);

    if (enabledTokens.length === 0) {
      return {
        discount,
        regions: filteredRegions,
        tokens: [],
      };
    }

    const regionSettings = await this.regionSettingRepository.find({
      where: {
        token: In(enabledTokens),
        region: In(filteredRegions),
      },
    });
    const settingMap = new Map<string, Map<string, boolean>>();
    for (const s of regionSettings) {
      const map = settingMap.get(s.token) ?? new Map<string, boolean>();
      map.set(s.region, s.enabled);
      settingMap.set(s.token, map);
    }

    const finalTokens: string[] = [];
    for (const token of enabledTokens) {
      const regions = tokenRegions.get(token);
      if (!regions || regions.size === 0) continue;
      const setting = settingMap.get(token);

      let ok = false;
      for (const r of regions) {
        const enabled = setting?.get(r);
        if (enabled === false) continue;
        ok = true;
        break;
      }
      if (ok) finalTokens.push(token);
    }

    return {
      discount,
      regions: filteredRegions,
      tokens: finalTokens,
    };
  }

  async previewRegionAd(dto: RegionAdRequestDto) {
    const res = await this._buildRegionAdTargets(dto);
    return new ResponseDto(
      plainToInstance(
        RegionAdPreviewResponseDto,
        { targetCount: res.tokens.length },
        { excludeExtraneousValues: true },
      ),
    );
  }

  async sendRegionAd(dto: RegionAdRequestDto, userId: number) {
    const res = await this._buildRegionAdTargets(dto);
    const tokens = res.tokens;
    const discount = res.discount;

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

    const pushResult = await this.firebaseAdminService.appPush(
      body,
      tokens,
      {
        clickAction: 'discountDetail',
        storeId: String(discount.companyId),
        productId: String(discount.id),
        ...(imageUrl ? { imageUrl: String(imageUrl) } : {}),
      },
      title,
    );

    await this.notificationLogRepository.save({
      message: `${title} | ${body}`,
      targetCount: tokens.length,
      successCount: pushResult.successCount,
    });

    const normalizedRegions = this._normalizeRegions(dto.regions ?? []);
    const regionName = normalizedRegions[0] ?? '광고';
    const point = this.pointRepository.create({
      userId,
      title: `${regionName} 광고 사용`,
      heartCount: 1,
      status: '사용',
    });
    await this.pointRepository.save(point);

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
