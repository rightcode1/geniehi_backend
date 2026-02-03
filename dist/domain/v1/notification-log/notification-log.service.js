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
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationLogService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const dayjs_1 = __importDefault(require("dayjs"));
const response_dto_1 = require("../../../shared/dto/response.dto");
const class_transformer_1 = require("class-transformer");
const notification_log_entity_1 = require("./entities/notification-log.entity");
const notification_log_response_dto_1 = require("./dto/res/notification-log-response.dto");
let NotificationLogService = class NotificationLogService {
    constructor(notificationLogRepository) {
        this.notificationLogRepository = notificationLogRepository;
    }
    async findAll(queries) {
        const qb = this.notificationLogRepository
            .createQueryBuilder('log')
            .where(new typeorm_2.Brackets((and) => {
            if (queries.startDate && !queries.endDate) {
                and.where('log.createdAt >= :startDate', {
                    startDate: (0, dayjs_1.default)(queries.startDate).startOf('day').toDate(),
                });
            }
            else if (!queries.startDate && queries.endDate) {
                and.where('log.createdAt <= :endDate', {
                    endDate: (0, dayjs_1.default)(queries.endDate).endOf('day').toDate(),
                });
            }
            else if (queries.startDate && queries.endDate) {
                and.where('log.createdAt BETWEEN :startDate AND :endDate', {
                    startDate: (0, dayjs_1.default)(queries.startDate).startOf('day').toDate(),
                    endDate: (0, dayjs_1.default)(queries.endDate).endOf('day').toDate(),
                });
            }
        }));
        if (queries.search) {
            qb.andWhere(new typeorm_2.Brackets((or) => {
                or.where('log.message LIKE :search', {
                    search: `%${queries.search}%`,
                });
            }));
        }
        qb.orderBy('log.id', 'DESC')
            .skip(queries.getPagingProps().skip)
            .take(queries.getPagingProps().take);
        const [entities, totalCount] = await qb.getManyAndCount();
        const mapped = entities.map((e) => (0, class_transformer_1.plainToInstance)(notification_log_response_dto_1.NotificationLogResponseDto, {
            ...e,
            count: e.successCount,
        }, { excludeExtraneousValues: true }));
        return new response_dto_1.ResponseDto(mapped, queries.getMeta(totalCount));
    }
};
exports.NotificationLogService = NotificationLogService;
exports.NotificationLogService = NotificationLogService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(notification_log_entity_1.NotificationLog)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], NotificationLogService);
//# sourceMappingURL=notification-log.service.js.map