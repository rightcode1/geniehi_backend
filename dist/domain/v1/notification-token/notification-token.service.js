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
let NotificationTokenService = class NotificationTokenService {
    constructor(notificationTokenRepository) {
        this.notificationTokenRepository = notificationTokenRepository;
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
};
exports.NotificationTokenService = NotificationTokenService;
exports.NotificationTokenService = NotificationTokenService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(notification_token_entity_1.NotificationToken)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], NotificationTokenService);
//# sourceMappingURL=notification-token.service.js.map