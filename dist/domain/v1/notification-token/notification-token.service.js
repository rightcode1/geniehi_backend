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
let NotificationTokenService = class NotificationTokenService {
    constructor(notificationTokenRepository, regionSettingRepository, interestRepository, notificationLogRepository, firebaseAdminService) {
        this.notificationTokenRepository = notificationTokenRepository;
        this.regionSettingRepository = regionSettingRepository;
        this.interestRepository = interestRepository;
        this.notificationLogRepository = notificationLogRepository;
        this.firebaseAdminService = firebaseAdminService;
    }
    async create(requestDto, user) {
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
            return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(notification_token_response_dto_1.NotificationTokenResponseDto, tokenEntity, {
                excludeExtraneousValues: true,
            }));
        }
        console.log('===> 토큰이 존재하지 않습니다. 등록합니다.');
        const entity = await this.notificationTokenRepository.save(requestDto.toEntity(user?.sub));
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
        if (tokenEntity.allEnabled === false || tokenEntity.serviceEnabled === false) {
            return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(send_push_response_dto_1.SendPushResponseDto, {
                targetCount: 0,
                successCount: 0,
                failureCount: 0,
            }));
        }
        const pushResult = await this.firebaseAdminService.appPush(requestDto.message, [tokenEntity.token], requestDto.data);
        await this.notificationLogRepository.save({
            message: requestDto.message,
            targetCount: 1,
            successCount: pushResult.successCount,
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
        const pushResult = await this.firebaseAdminService.appPush(requestDto.message, tokens, requestDto.data);
        await this.notificationLogRepository.save({
            message: requestDto.message,
            targetCount: tokens.length,
            successCount: pushResult.successCount,
        });
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(send_push_response_dto_1.SendPushResponseDto, {
            targetCount: tokens.length,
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
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        firebase_admin_service_1.FirebaseAdminService])
], NotificationTokenService);
//# sourceMappingURL=notification-token.service.js.map