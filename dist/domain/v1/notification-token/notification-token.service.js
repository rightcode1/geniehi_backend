"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationTokenService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const notification_token_entity_1 = require("./entities/notification-token.entity");
const typeorm_2 = require("typeorm");
const response_dto_1 = require("../../../shared/dto/response.dto");
const class_transformer_1 = require("class-transformer");
const notification_token_response_dto_1 = require("./dto/res/notification-token-response.dto");
const interest_entity_1 = require("../interest/entities/interest.entity");
const notification_token_region_setting_entity_1 = require("./entities/notification-token-region-setting.entity");
const notification_settings_response_dto_1 = require("./dto/res/notification-settings-response.dto");
const firebase_admin_service_1 = require("../../../shared/lib/firebase-admin/firebase-admin.service");
const send_push_response_dto_1 = require("./dto/res/send-push-response.dto");
const notification_log_entity_1 = require("../notification-log/entities/notification-log.entity");
const discount_entity_1 = require("../discount/entities/discount.entity");
const area_entity_1 = require("../area/entities/area.entity");
const region_ad_preview_response_dto_1 = require("./dto/res/region-ad-preview-response.dto");
const coupon_entity_1 = require("../coupon/entities/coupon.entity");
const user_entity_1 = require("../user/entities/user.entity");
const ad_send_history_entity_1 = require("./entities/ad-send-history.entity");
const subscription_service_1 = require("../subscription/subscription.service");
const organization_service_1 = require("../organization/organization.service");
const notification_inbox_service_1 = require("../notification-inbox/notification-inbox.service");
let NotificationTokenService = class NotificationTokenService {
    constructor(notificationTokenRepository, regionSettingRepository, interestRepository, notificationLogRepository, discountRepository, areaRepository, couponRepository, userRepository, adSendHistoryRepository, firebaseAdminService, subscriptionService, organizationService, notificationInboxService) {
        this.notificationTokenRepository = notificationTokenRepository;
        this.regionSettingRepository = regionSettingRepository;
        this.interestRepository = interestRepository;
        this.notificationLogRepository = notificationLogRepository;
        this.discountRepository = discountRepository;
        this.areaRepository = areaRepository;
        this.couponRepository = couponRepository;
        this.userRepository = userRepository;
        this.adSendHistoryRepository = adSendHistoryRepository;
        this.firebaseAdminService = firebaseAdminService;
        this.subscriptionService = subscriptionService;
        this.organizationService = organizationService;
        this.notificationInboxService = notificationInboxService;
    }
    async syncInterestTokenBindings(params) {
        const { token, previousToken, userId } = params;
        const normalizedPrevToken = previousToken && previousToken !== token ? previousToken : undefined;
        if (!userId && !normalizedPrevToken) {
            return;
        }
        const updatePayload = {
            token,
            ...(userId ? { userId } : {}),
        };
        await this.interestRepository
            .createQueryBuilder()
            .update(interest_entity_1.Interest)
            .set(updatePayload)
            .where('"deletedAt" IS NULL')
            .andWhere(new typeorm_2.Brackets((qb) => {
            if (userId) {
                qb.orWhere('"userId" = :userId', { userId });
            }
            if (normalizedPrevToken) {
                qb.orWhere('token = :previousToken', {
                    previousToken: normalizedPrevToken,
                });
            }
        }))
            .execute();
    }
    async syncNotificationSettingsFromPreviousToken(params) {
        const { tokenEntity, previousToken } = params;
        const normalizedPrevToken = previousToken && previousToken !== tokenEntity.token
            ? previousToken
            : undefined;
        if (!normalizedPrevToken)
            return;
        const previousEntity = await this.notificationTokenRepository.findOneBy({
            token: normalizedPrevToken,
        });
        if (!previousEntity)
            return;
        await this.notificationTokenRepository.update(tokenEntity.id, {
            allEnabled: previousEntity.allEnabled ?? true,
            serviceEnabled: previousEntity.serviceEnabled ?? true,
        });
        const previousRegionSettings = await this.regionSettingRepository.find({
            where: { token: normalizedPrevToken },
        });
        if (previousRegionSettings.length === 0)
            return;
        await this.regionSettingRepository.upsert(previousRegionSettings.map((setting) => ({
            token: tokenEntity.token,
            region: setting.region,
            enabled: setting.enabled,
        })), ['token', 'region']);
        tokenEntity.allEnabled = previousEntity.allEnabled ?? true;
        tokenEntity.serviceEnabled = previousEntity.serviceEnabled ?? true;
    }
    async create(requestDto, user) {
        await this.notificationInboxService.migrateToken(requestDto.previousToken, requestDto.token);
        const tokenEntity = await this.notificationTokenRepository.findOneBy({
            token: requestDto.token,
        });
        if (tokenEntity) {
            if (user?.sub) {
                console.log(`===> 토큰이 존재하며, 유저 고유키가 존재합니다. 해당 토큰의 유저 고유키를 업데이트합니다. userId=${user.sub}, token=${requestDto.token}`);
                await tokenEntity.updateUserId(user.sub);
            }
            else {
                console.log('===> 토큰이 존재합니다. 등록하지 않습니다.');
            }
            await this.syncInterestTokenBindings({
                token: requestDto.token,
                previousToken: requestDto.previousToken,
                userId: user?.sub,
            });
            return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(notification_token_response_dto_1.NotificationTokenResponseDto, tokenEntity, {
                excludeExtraneousValues: true,
            }));
        }
        console.log('===> 토큰이 존재하지 않습니다. 등록합니다.');
        const entity = await this.notificationTokenRepository.save(requestDto.toEntity(user?.sub));
        await this.syncNotificationSettingsFromPreviousToken({
            tokenEntity: entity,
            previousToken: requestDto.previousToken,
        });
        await this.syncInterestTokenBindings({
            token: requestDto.token,
            previousToken: requestDto.previousToken,
            userId: user?.sub,
        });
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(notification_token_response_dto_1.NotificationTokenResponseDto, entity, {
            excludeExtraneousValues: true,
        }));
    }
    async findAll(user) {
        const userId = user.sub;
        const entities = await this.notificationTokenRepository.findBy({ userId });
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(notification_token_response_dto_1.NotificationTokenResponseDto, entities, {
            excludeExtraneousValues: true,
        }));
    }
    async remove(token) {
        const entity = await this.notificationTokenRepository.findOneBy({ token });
        if (!entity) {
            throw new common_1.NotFoundException(`해당하는 알림 토큰이 존재하지 않습니다. token=${token}`);
        }
        await entity.remove();
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(notification_token_response_dto_1.NotificationTokenResponseDto, entity, {
            excludeExtraneousValues: true,
        }));
    }
    async getOrCreateTokenEntity(token) {
        let tokenEntity = await this.notificationTokenRepository.findOneBy({
            token,
        });
        if (!tokenEntity) {
            tokenEntity = await this.notificationTokenRepository.save(new notification_token_entity_1.NotificationToken({ token }));
        }
        return tokenEntity;
    }
    async getSettings(token) {
        if (!token) {
            throw new common_1.BadRequestException('token은 필수입니다.');
        }
        const tokenEntity = await this.getOrCreateTokenEntity(token);
        const regionsRaw = await this.interestRepository
            .createQueryBuilder('interest')
            .select('interest.region', 'region')
            .addSelect('MAX(interest.id)', 'maxId')
            .where('interest.token = :token', { token })
            .groupBy('interest.region')
            .orderBy('MAX(interest.id)', 'DESC')
            .getRawMany();
        const regions = this._normalizeRegionList(regionsRaw.flatMap((r) => (r.region ?? '').split(',')));
        const settings = regions.length
            ? await this.regionSettingRepository.find({
                where: { token },
            })
            : [];
        const settingMap = this._buildTokenRegionSettingMap(settings).get(token) ??
            new Map();
        const regionItems = regions.map((region) => ({
            region,
            enabled: settingMap.get(region) ?? true,
        }));
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(notification_settings_response_dto_1.NotificationSettingsResponseDto, {
            token: tokenEntity.token,
            allEnabled: tokenEntity.allEnabled ?? true,
            serviceEnabled: tokenEntity.serviceEnabled ?? true,
            regions: regionItems,
        }, { excludeExtraneousValues: true }));
    }
    async updateSettings(requestDto) {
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
    async updateRegionSettings(requestDto) {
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
    async updateLocation(requestDto) {
        const tokenEntity = await this.getOrCreateTokenEntity(requestDto.token);
        await this.notificationTokenRepository.update(tokenEntity.id, {
            lastLatitude: requestDto.latitude,
            lastLongitude: requestDto.longitude,
            lastLocationUpdatedAt: new Date(),
        });
        const updated = await this.notificationTokenRepository.findOneByOrFail({
            id: tokenEntity.id,
        });
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(notification_token_response_dto_1.NotificationTokenResponseDto, updated, {
            excludeExtraneousValues: true,
        }));
    }
    async sendServicePush(requestDto) {
        if (!requestDto.token) {
            throw new common_1.BadRequestException('token은 필수입니다.');
        }
        const tokenEntity = await this.notificationTokenRepository.findOneBy({
            token: requestDto.token,
        });
        if (!tokenEntity) {
            throw new common_1.NotFoundException('해당 토큰이 존재하지 않습니다.');
        }
        if (tokenEntity.allEnabled === false ||
            tokenEntity.serviceEnabled === false) {
            return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(send_push_response_dto_1.SendPushResponseDto, {
                targetCount: 0,
                successCount: 0,
                failureCount: 0,
            }));
        }
        const pushResult = await this.firebaseAdminService.appPush(requestDto.message, [tokenEntity.token], requestDto.data, requestDto.title);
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
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(send_push_response_dto_1.SendPushResponseDto, {
            targetCount: 1,
            successCount: pushResult.successCount,
            failureCount: pushResult.failureCount,
            errorCodes: pushResult.errorCodes,
        }));
    }
    async sendServicePushAll(requestDto) {
        const entities = await this.notificationTokenRepository
            .createQueryBuilder('token')
            .select(['token.token'])
            .where('(token.allEnabled IS NULL OR token.allEnabled = :allEnabled)', {
            allEnabled: true,
        })
            .andWhere('(token.serviceEnabled IS NULL OR token.serviceEnabled = :serviceEnabled)', { serviceEnabled: true })
            .getMany();
        const tokens = entities.map((e) => e.token).filter(Boolean);
        if (tokens.length === 0) {
            await this.notificationLogRepository.save({
                message: requestDto.message,
                targetCount: 0,
                successCount: 0,
            });
            return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(send_push_response_dto_1.SendPushResponseDto, {
                targetCount: 0,
                successCount: 0,
                failureCount: 0,
            }));
        }
        const pushResult = await this.firebaseAdminService.appPush(requestDto.message, tokens, requestDto.data, requestDto.title);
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
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(send_push_response_dto_1.SendPushResponseDto, {
            targetCount: tokens.length,
            successCount: pushResult.successCount,
            failureCount: pushResult.failureCount,
            errorCodes: pushResult.errorCodes,
        }));
    }
    _normalizeRegionName(region) {
        return (region ?? '').trim().replace(/\s+/g, ' ');
    }
    _isJejuAllRegion(region) {
        const value = this._normalizeRegionName(region);
        return value === '제주도 전체' || value === '제주특별자치도';
    }
    _isJejuCityRegion(region) {
        const value = this._normalizeRegionName(region);
        return value.includes('제주') && value.includes('제주시');
    }
    _isJejuSeogwipoRegion(region) {
        const value = this._normalizeRegionName(region);
        return value.includes('제주') && value.includes('서귀포시');
    }
    _isJejuRegion(region) {
        return (this._isJejuAllRegion(region) ||
            this._isJejuCityRegion(region) ||
            this._isJejuSeogwipoRegion(region));
    }
    _regionMatchesSelected(selected, interestRegion) {
        if (this._canonicalRegionToken(selected) ===
            this._canonicalRegionToken(interestRegion)) {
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
    _canonicalRegionToken(region) {
        return this._normalizeRegionName(region).replace(/[·.\s]/g, '');
    }
    _normalizeRegionList(regions) {
        return Array.from(new Set(regions
            .map((region) => this._normalizeRegionName(region))
            .filter((region) => region.length > 0)));
    }
    _buildTokenRegionSettingMap(settings) {
        const settingMap = new Map();
        for (const setting of settings) {
            const tokenMap = settingMap.get(setting.token) ?? new Map();
            for (const region of this._normalizeRegionList((setting.region ?? '').split(','))) {
                tokenMap.set(region, setting.enabled);
            }
            settingMap.set(setting.token, tokenMap);
        }
        return settingMap;
    }
    _normalizeDistanceKm(distanceKm) {
        return Math.max(0, Math.min(400, Math.round(distanceKm ?? 0)));
    }
    _isNationwideRadius(dto) {
        return dto.adType === 'radius' && dto.isNationwide === true;
    }
    _hasCoordinate(value) {
        return typeof value === 'number' && Number.isFinite(value);
    }
    _resolveRequestMode(dto) {
        if (dto.adType === 'radius' || dto.adType === 'dong') {
            return dto.adType;
        }
        return dto.targets?.length ? 'radius' : 'dong';
    }
    _discountCategorySet(discount) {
        return new Set((discount.category1 ?? [])
            .map((category) => (category ?? '').trim())
            .filter((category) => category.length > 0));
    }
    _interestCategoryMatches(rawCategory, discountCategories) {
        if (discountCategories.size === 0)
            return false;
        return rawCategory
            .split(',')
            .map((category) => category.trim())
            .filter((category) => category.length > 0)
            .some((category) => discountCategories.has(category));
    }
    _parseRegion(region) {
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
    _looksLikeDongUnit(value) {
        return /(동|읍|면|리)$/.test(value.trim());
    }
    _distanceKm(lat1, lon1, lat2, lon2) {
        const toRad = (v) => (v * Math.PI) / 180;
        const R = 6371;
        const dLat = toRad(lat2 - lat1);
        const dLon = toRad(lon2 - lon1);
        const a = Math.sin(dLat / 2) ** 2 +
            Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    }
    async _resolveRegionCenters(regions) {
        const targetRegions = Array.from(new Set(regions
            .map((region) => region.trim())
            .filter((region) => region.length > 0)));
        if (targetRegions.length === 0) {
            return new Map();
        }
        const pairs = targetRegions
            .map((r) => {
            const parsed = this._isJejuAllRegion(r)
                ? { si: '제주특별자치도', gu: '', dong: '' }
                : this._parseRegion(r);
            const parts = r.trim().split(' ').filter(Boolean);
            const isDongOnly = !this._isJejuAllRegion(r) &&
                parts.length === 1 &&
                this._looksLikeDongUnit(parts[0]);
            const isSiDong = !this._isJejuAllRegion(r) &&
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
            return new Map();
        }
        const parseDongFromAddress = (address) => {
            const parts = (address ?? '').trim().split(/\s+/).filter(Boolean);
            if (parts.length < 3)
                return '';
            return parts[2];
        };
        const qb = this.areaRepository.createQueryBuilder('area');
        pairs.forEach((p, idx) => {
            const siKey = `si${idx}`;
            const guKey = `gu${idx}`;
            const dongKey = `dong${idx}`;
            if (p.isDongOnly) {
                qb.orWhere(`(
            area.dong = :${dongKey}
            OR REPLACE(REPLACE(REPLACE(area.dong, '·', ''), '.', ''), ' ', '') = :${dongKey}Canonical
            OR area.address LIKE :${dongKey}Addr
            OR REPLACE(REPLACE(REPLACE(area.address, '·', ''), '.', ''), ' ', '') LIKE :${dongKey}AddrCanonical
          )`, {
                    [dongKey]: p.si,
                    [`${dongKey}Canonical`]: this._canonicalRegionToken(p.si),
                    [`${dongKey}Addr`]: `%${p.si}%`,
                    [`${dongKey}AddrCanonical`]: `%${this._canonicalRegionToken(p.si)}%`,
                });
            }
            else if (p.isSiDong) {
                qb.orWhere(`(
            area.si = :${siKey}
            AND (
              area.dong = :${guKey}
              OR REPLACE(REPLACE(REPLACE(area.dong, '·', ''), '.', ''), ' ', '') = :${guKey}Canonical
              OR area.address LIKE :${guKey}Addr
              OR REPLACE(REPLACE(REPLACE(area.address, '·', ''), '.', ''), ' ', '') LIKE :${guKey}AddrCanonical
            )
          )`, {
                    [siKey]: p.si,
                    [guKey]: p.gu,
                    [`${guKey}Canonical`]: this._canonicalRegionToken(p.gu),
                    [`${guKey}Addr`]: `%${p.gu}%`,
                    [`${guKey}AddrCanonical`]: `%${this._canonicalRegionToken(p.gu)}%`,
                });
            }
            else if (p.dong) {
                qb.orWhere(`(
            area.si = :${siKey}
            AND area.gu = :${guKey}
            AND (
              area.dong = :${dongKey}
              OR REPLACE(REPLACE(REPLACE(area.dong, '·', ''), '.', ''), ' ', '') = :${dongKey}Canonical
              OR area.address LIKE :${dongKey}Addr
              OR REPLACE(REPLACE(REPLACE(area.address, '·', ''), '.', ''), ' ', '') LIKE :${dongKey}AddrCanonical
            )
          )`, {
                    [siKey]: p.si,
                    [guKey]: p.gu,
                    [dongKey]: p.dong,
                    [`${dongKey}Canonical`]: this._canonicalRegionToken(p.dong),
                    [`${dongKey}Addr`]: `%${p.dong}%`,
                    [`${dongKey}AddrCanonical`]: `%${this._canonicalRegionToken(p.dong)}%`,
                });
            }
            else if (p.gu) {
                qb.orWhere(`(area.si = :${siKey} AND area.gu = :${guKey})`, {
                    [siKey]: p.si,
                    [guKey]: p.gu,
                });
            }
            else {
                qb.orWhere(`(area.si = :${siKey})`, {
                    [siKey]: p.si,
                });
            }
        });
        const areas = await qb.getMany();
        const centerMap = new Map();
        const addCenter = (key, lat, lng) => {
            if (!key)
                return;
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
            if (!si)
                continue;
            addCenter(`${si}||`, a.latitude, a.longitude);
            if (gu)
                addCenter(`${si}|${gu}|`, a.latitude, a.longitude);
            if (dong)
                addCenter(`${si}|${dong}`, a.latitude, a.longitude);
            if (gu && dong)
                addCenter(`${si}|${gu}|${dong}`, a.latitude, a.longitude);
            if (dong)
                addCenter(dong, a.latitude, a.longitude);
            if (dong)
                addCenter(`${si}|${this._canonicalRegionToken(dong)}`, a.latitude, a.longitude);
            if (gu && dong)
                addCenter(`${si}|${gu}|${this._canonicalRegionToken(dong)}`, a.latitude, a.longitude);
            if (dong)
                addCenter(this._canonicalRegionToken(dong), a.latitude, a.longitude);
        }
        const centerByRegion = new Map();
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
            if (!center)
                continue;
            centerByRegion.set(p.region, {
                latitude: center.sumLat / center.count,
                longitude: center.sumLng / center.count,
            });
        }
        return centerByRegion;
    }
    async _resolveDiscount(discountId) {
        const entity = await this.discountRepository.findOne({
            where: { id: discountId },
            relations: { company: true, images: true },
        });
        if (!entity) {
            throw new common_1.NotFoundException(`해당 할인 정보를 찾을 수 없습니다. discountId=${discountId}`);
        }
        if (!entity.company) {
            throw new common_1.NotFoundException(`해당 할인에 연결된 업체 정보를 찾을 수 없습니다. discountId=${discountId}`);
        }
        return entity;
    }
    async _queryCategoryMatchedInterestRows(discount) {
        const discountCategories = this._discountCategorySet(discount);
        if (discountCategories.size === 0) {
            return [];
        }
        const qb = this.interestRepository
            .createQueryBuilder('interest')
            .select(['interest.token', 'interest.region', 'interest.category'])
            .where('interest.token IS NOT NULL');
        qb.andWhere(new typeorm_2.Brackets((categoryQb) => {
            Array.from(discountCategories).forEach((category, index) => {
                categoryQb.orWhere(`interest.category LIKE :category${index}`, {
                    [`category${index}`]: `%${category}%`,
                });
            });
        }));
        const rows = await qb.getRawMany();
        return rows.filter((row) => this._interestCategoryMatches(row.interest_category ?? '', discountCategories));
    }
    async _buildRadiusRegionAdTargets(dto, discount) {
        const centerLatitude = dto.centerLatitude;
        const centerLongitude = dto.centerLongitude;
        const isNationwide = this._isNationwideRadius(dto);
        const distanceKm = isNationwide
            ? null
            : this._normalizeDistanceKm(dto.distanceKm);
        if (!isNationwide &&
            (!this._hasCoordinate(centerLatitude) ||
                !this._hasCoordinate(centerLongitude))) {
            return { discount, regions: [], tokens: [], targetCount: 0 };
        }
        const interestRows = await this._queryCategoryMatchedInterestRows(discount);
        const tokenRegions = new Map();
        for (const row of interestRows) {
            const token = row.interest_token;
            if (!token)
                continue;
            const existing = tokenRegions.get(token) ?? new Set();
            for (const region of this._normalizeRegionList((row.interest_region ?? '').split(','))) {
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
            where: { token: (0, typeorm_2.In)(candidateTokens) },
        });
        const enabledTokenEntities = tokenEntities.filter((tokenEntity) => (tokenEntity.allEnabled ?? true) &&
            (tokenEntity.serviceEnabled ?? true));
        if (enabledTokenEntities.length === 0) {
            return {
                discount,
                regions: [],
                tokens: [],
                targetCount: 0,
            };
        }
        const enabledTokens = enabledTokenEntities.map((entity) => entity.token);
        const interestRegions = this._normalizeRegionList(Array.from(tokenRegions.values()).flatMap((regions) => Array.from(regions)));
        const interestCenters = await this._resolveRegionCenters(interestRegions);
        const regionSettings = interestRegions.length
            ? await this.regionSettingRepository.find({
                where: {
                    token: (0, typeorm_2.In)(enabledTokens),
                },
            })
            : [];
        const settingMap = this._buildTokenRegionSettingMap(regionSettings);
        const finalTokens = [];
        for (const tokenEntity of enabledTokenEntities) {
            const token = tokenEntity.token;
            const regions = tokenRegions.get(token);
            if (!regions || regions.size === 0)
                continue;
            const tokenSetting = settingMap.get(token);
            const hasEnabledRegion = Array.from(regions).some((region) => {
                const enabled = tokenSetting?.get(region);
                return enabled !== false;
            });
            if (!hasEnabledRegion)
                continue;
            if (isNationwide) {
                finalTokens.push(token);
                continue;
            }
            const hasLiveLocation = this._hasCoordinate(tokenEntity.lastLatitude) &&
                this._hasCoordinate(tokenEntity.lastLongitude);
            if (hasLiveLocation) {
                const liveDistance = this._distanceKm(centerLatitude, centerLongitude, tokenEntity.lastLatitude, tokenEntity.lastLongitude);
                if (liveDistance <= distanceKm) {
                    finalTokens.push(token);
                    continue;
                }
            }
            let matchedByInterestRegion = false;
            for (const region of regions) {
                const enabled = tokenSetting?.get(region);
                if (enabled === false)
                    continue;
                const interestCenter = interestCenters.get(region);
                if (!interestCenter)
                    continue;
                const currentDistance = this._distanceKm(centerLatitude, centerLongitude, interestCenter.latitude, interestCenter.longitude);
                if (currentDistance <= distanceKm) {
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
    async _buildDongRegionAdTargets(dto, discount) {
        const selectedRegions = this._normalizeRegionList(dto.regions ?? []);
        if (selectedRegions.length === 0) {
            return { discount, regions: [], tokens: [], targetCount: 0 };
        }
        const selectedRegionSet = new Set(selectedRegions.map((region) => this._canonicalRegionToken(region)));
        const interestRows = await this._queryCategoryMatchedInterestRows(discount);
        const tokenRegions = new Map();
        for (const row of interestRows) {
            const token = row.interest_token;
            if (!token)
                continue;
            const matchedRegions = this._normalizeRegionList((row.interest_region ?? '').split(',')).filter((region) => {
                if (selectedRegionSet.has(this._canonicalRegionToken(region))) {
                    return true;
                }
                return selectedRegions.some((selected) => this._regionMatchesSelected(selected, region));
            });
            if (matchedRegions.length === 0)
                continue;
            tokenRegions.set(token, new Set(matchedRegions));
        }
        return this._finalizeFixedRegionAdTargets({
            discount,
            tokenRegions,
            selectedRegions,
        });
    }
    async _finalizeFixedRegionAdTargets(params) {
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
            where: { token: (0, typeorm_2.In)(candidateTokens) },
        });
        const enabledTokens = tokenEntities
            .filter((tokenEntity) => {
            return ((tokenEntity.allEnabled ?? true) &&
                (tokenEntity.serviceEnabled ?? true));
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
        const matchedRegions = Array.from(new Set(Array.from(tokenRegions.values()).flatMap((regions) => Array.from(regions))));
        const regionSettings = matchedRegions.length
            ? await this.regionSettingRepository.find({
                where: {
                    token: (0, typeorm_2.In)(enabledTokens),
                },
            })
            : [];
        const settingMap = this._buildTokenRegionSettingMap(regionSettings);
        const finalTokens = [];
        for (const token of enabledTokens) {
            const regions = tokenRegions.get(token);
            if (!regions || regions.size === 0)
                continue;
            const tokenSetting = settingMap.get(token);
            let ok = false;
            for (const region of regions) {
                const enabled = tokenSetting?.get(region);
                if (enabled === false)
                    continue;
                ok = true;
                break;
            }
            if (ok)
                finalTokens.push(token);
        }
        return {
            discount,
            regions: selectedRegions,
            tokens: finalTokens,
            targetCount: finalTokens.length,
        };
    }
    async _buildRegionAdTargets(dto) {
        const discount = await this._resolveDiscount(dto.discountId);
        const mode = this._resolveRequestMode(dto);
        if (mode === 'dong') {
            return this._buildDongRegionAdTargets(dto, discount);
        }
        if (!this._hasCoordinate(dto.centerLatitude) &&
            !this._hasCoordinate(dto.centerLongitude) &&
            dto.targets?.length) {
            dto.centerRegion = dto.targets[0]?.region;
            dto.distanceKm = dto.targets[0]?.distanceKm;
        }
        if (!this._hasCoordinate(dto.centerLatitude) ||
            !this._hasCoordinate(dto.centerLongitude)) {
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
    async _validateCouponIfRequested(dto, discount) {
        if (!dto.couponId)
            return null;
        const coupon = await this.couponRepository.findOne({
            where: { id: dto.couponId },
        });
        if (!coupon) {
            throw new common_1.NotFoundException(`쿠폰을 찾을 수 없습니다. couponId=${dto.couponId}`);
        }
        if (coupon.companyId !== discount.companyId) {
            throw new common_1.BadRequestException('해당 할인 업체의 쿠폰이 아닙니다.');
        }
        if (coupon.refundedAt) {
            throw new common_1.BadRequestException('환불된 쿠폰입니다.');
        }
        if (coupon.usedAt) {
            throw new common_1.BadRequestException('이미 사용된 쿠폰입니다.');
        }
        if (new Date(coupon.startAt).getTime() > Date.now()) {
            throw new common_1.BadRequestException('아직 사용할 수 없는 쿠폰입니다.');
        }
        if (new Date(coupon.endAt).getTime() < Date.now()) {
            throw new common_1.BadRequestException('기간이 만료된 쿠폰입니다.');
        }
        const requestIsNationwide = dto.isNationwide === true;
        if (coupon.isNationwide !== requestIsNationwide) {
            throw new common_1.BadRequestException('쿠폰 종류와 광고 반경이 일치하지 않습니다.');
        }
        if (!coupon.isNationwide && coupon.distanceKm !== dto.distanceKm) {
            throw new common_1.BadRequestException('쿠폰 종류와 광고 반경이 일치하지 않습니다.');
        }
        return coupon;
    }
    async previewRegionAd(dto) {
        const res = await this._buildRegionAdTargets(dto);
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(region_ad_preview_response_dto_1.RegionAdPreviewResponseDto, { targetCount: res.targetCount ?? 0 }, { excludeExtraneousValues: true }));
    }
    async _resolveAdSender(userId) {
        const user = await this.userRepository.findOneBy({ id: userId });
        if (!user) {
            throw new common_1.NotFoundException(`유저를 찾을 수 없습니다. userId=${userId}`);
        }
        if (user.organizationId) {
            return { organizationId: user.organizationId };
        }
        if (await this.subscriptionService.hasActiveSubscription(userId)) {
            return { organizationId: undefined };
        }
        throw new common_1.ForbiddenException('구독 또는 단체 코드 등록 후 손님 불러오기를 이용할 수 있습니다.');
    }
    _regionAdTargetLabel(dto, regions) {
        if (dto.adType === 'dong') {
            return regions.length > 0 ? regions.join(', ') : '-';
        }
        if (dto.isNationwide)
            return '전국';
        return dto.distanceKm ? `반경 ${dto.distanceKm}km` : '반경';
    }
    async sendRegionAd(dto, userId) {
        if (dto.adType !== 'radius') {
            throw new common_1.BadRequestException('동 지정 광고는 더 이상 지원하지 않습니다. 반경 쿠폰으로 발송해주세요.');
        }
        if (!dto.couponId && !dto.organizationCouponId) {
            throw new common_1.BadRequestException('사용할 쿠폰을 선택해주세요. 쿠폰은 결제하기에서 구매할 수 있습니다.');
        }
        const sender = await this._resolveAdSender(userId);
        const res = await this._buildRegionAdTargets(dto);
        const tokens = res.tokens;
        const discount = res.discount;
        if (dto.couponId && dto.organizationCouponId) {
            throw new common_1.BadRequestException('쿠폰은 하나만 사용할 수 있습니다.');
        }
        const coupon = await this._validateCouponIfRequested(dto, discount);
        const organizationCoupon = dto.organizationCouponId
            ? await this.organizationService.validateCouponForAd(userId, dto.organizationCouponId, {
                isNationwide: dto.isNationwide === true,
                distanceKm: dto.distanceKm,
            })
            : null;
        if (tokens.length === 0) {
            await this.notificationLogRepository.save({
                message: '[광고] 대상 없음',
                targetCount: 0,
                successCount: 0,
            });
            return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(send_push_response_dto_1.SendPushResponseDto, {
                targetCount: 0,
                successCount: 0,
                failureCount: 0,
            }));
        }
        await this.discountRepository.update(discount.id, {
            adStartedAt: new Date(),
        });
        const title = '직할시 할인이 도착했어요';
        const body = `${discount.name} ${discount.discountPrice}원`;
        const imageUrl = discount.images?.[0]?.url;
        const organizationCouponUse = organizationCoupon
            ? await this.organizationService.markCouponUsed(organizationCoupon.id, userId)
            : null;
        const pushData = {
            clickAction: 'discountDetail',
            storeId: String(discount.companyId),
            productId: String(discount.id),
            ...(imageUrl ? { imageUrl: String(imageUrl) } : {}),
        };
        let pushResult;
        try {
            pushResult = await this.firebaseAdminService.appPush(body, tokens, pushData, title);
        }
        catch (e) {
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
        await this.notificationInboxService.recordForTokens(tokens, {
            category: 'discount',
            title,
            body,
            data: pushData,
        });
        const paymentType = coupon
            ? ad_send_history_entity_1.AdPaymentTypeEnum.COUPON
            : ad_send_history_entity_1.AdPaymentTypeEnum.ORGANIZATION_COUPON;
        const history = await this.adSendHistoryRepository.save(this.adSendHistoryRepository.create({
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
        }));
        if (organizationCouponUse) {
            await this.organizationService.linkCouponUseHistory(organizationCouponUse.id, history.id);
        }
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(send_push_response_dto_1.SendPushResponseDto, {
            targetCount: res.targetCount ?? 0,
            successCount: pushResult.successCount,
            failureCount: pushResult.failureCount,
            errorCodes: pushResult.errorCodes,
        }));
    }
};
exports.NotificationTokenService = NotificationTokenService;
exports.NotificationTokenService = NotificationTokenService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(notification_token_entity_1.NotificationToken)),
    __param(1, (0, typeorm_1.InjectRepository)(notification_token_region_setting_entity_1.NotificationTokenRegionSetting)),
    __param(2, (0, typeorm_1.InjectRepository)(interest_entity_1.Interest)),
    __param(3, (0, typeorm_1.InjectRepository)(notification_log_entity_1.NotificationLog)),
    __param(4, (0, typeorm_1.InjectRepository)(discount_entity_1.Discount)),
    __param(5, (0, typeorm_1.InjectRepository)(area_entity_1.Area)),
    __param(6, (0, typeorm_1.InjectRepository)(coupon_entity_1.Coupon)),
    __param(7, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(8, (0, typeorm_1.InjectRepository)(ad_send_history_entity_1.AdSendHistory)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        firebase_admin_service_1.FirebaseAdminService,
        subscription_service_1.SubscriptionService,
        organization_service_1.OrganizationService,
        notification_inbox_service_1.NotificationInboxService])
], NotificationTokenService);
//# sourceMappingURL=notification-token.service.js.map