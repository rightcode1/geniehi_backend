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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var NotificationInboxService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationInboxService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const schedule_1 = require("@nestjs/schedule");
const typeorm_2 = require("typeorm");
const class_transformer_1 = require("class-transformer");
const dayjs_1 = __importDefault(require("dayjs"));
const notification_inbox_entity_1 = require("./entities/notification-inbox.entity");
const notification_token_entity_1 = require("../notification-token/entities/notification-token.entity");
const response_dto_1 = require("../../../shared/dto/response.dto");
const notification_inbox_response_dto_1 = require("./dto/res/notification-inbox-response.dto");
const RETENTION_DAYS = 90;
const LIST_LIMIT = 100;
const INSERT_CHUNK = 1000;
let NotificationInboxService = NotificationInboxService_1 = class NotificationInboxService {
    constructor(inboxRepository, tokenRepository) {
        this.inboxRepository = inboxRepository;
        this.tokenRepository = tokenRepository;
        this.logger = new common_1.Logger(NotificationInboxService_1.name);
    }
    async recordForTokens(tokens, params) {
        const uniqueTokens = [...new Set(tokens.filter(Boolean))];
        if (uniqueTokens.length === 0)
            return;
        try {
            for (let i = 0; i < uniqueTokens.length; i += INSERT_CHUNK) {
                const chunk = uniqueTokens.slice(i, i + INSERT_CHUNK);
                const owners = await this.tokenRepository.find({
                    select: { token: true, userId: true },
                    where: { token: (0, typeorm_2.In)(chunk) },
                });
                const userIdByToken = new Map(owners.map((o) => [o.token, o.userId]));
                await this.inboxRepository.insert(chunk.map((token) => ({
                    token,
                    userId: userIdByToken.get(token) ?? null,
                    category: params.category,
                    title: (params.title ?? '').slice(0, 200),
                    body: (params.body ?? '').slice(0, 1000),
                    data: params.data ?? null,
                    readAt: null,
                })));
            }
        }
        catch (e) {
            this.logger.error(`알림함 저장 실패: ${e.message}`);
        }
    }
    async migrateToken(previousToken, token) {
        if (!previousToken || previousToken === token)
            return;
        await this.inboxRepository.update({ token: previousToken }, { token });
    }
    async findAll(token) {
        const entities = await this.inboxRepository.find({
            where: { token },
            order: { id: 'DESC' },
            take: LIST_LIMIT,
        });
        const mapped = entities.map((e) => (0, class_transformer_1.plainToInstance)(notification_inbox_response_dto_1.NotificationInboxResponseDto, { ...e, read: e.readAt != null }, { excludeExtraneousValues: true }));
        return new response_dto_1.ResponseDto(mapped);
    }
    async unreadCount(token) {
        const count = await this.inboxRepository.count({
            where: { token, readAt: (0, typeorm_2.IsNull)() },
        });
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(notification_inbox_response_dto_1.NotificationInboxUnreadCountResponseDto, { count }, { excludeExtraneousValues: true }));
    }
    async readAll(token) {
        await this.inboxRepository.update({ token, readAt: (0, typeorm_2.IsNull)() }, { readAt: new Date() });
        return new response_dto_1.ResponseDto();
    }
    async remove(token, id) {
        const result = await this.inboxRepository.softDelete({ id, token });
        if (!result.affected) {
            throw new common_1.NotFoundException('알림을 찾을 수 없습니다.');
        }
        return new response_dto_1.ResponseDto();
    }
    async clear(token) {
        await this.inboxRepository.softDelete({ token });
        return new response_dto_1.ResponseDto();
    }
    async purgeExpired() {
        const result = await this.inboxRepository.delete({
            createdAt: (0, typeorm_2.LessThan)((0, dayjs_1.default)().subtract(RETENTION_DAYS, 'day').toDate()),
        });
        if (result.affected) {
            this.logger.log(`보관 기간이 지난 알림 ${result.affected}건 삭제`);
        }
    }
};
exports.NotificationInboxService = NotificationInboxService;
__decorate([
    (0, schedule_1.Cron)(schedule_1.CronExpression.EVERY_DAY_AT_4AM, { timeZone: 'Asia/Seoul' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], NotificationInboxService.prototype, "purgeExpired", null);
exports.NotificationInboxService = NotificationInboxService = NotificationInboxService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(notification_inbox_entity_1.NotificationInbox)),
    __param(1, (0, typeorm_1.InjectRepository)(notification_token_entity_1.NotificationToken)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], NotificationInboxService);
//# sourceMappingURL=notification-inbox.service.js.map