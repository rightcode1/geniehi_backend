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
exports.VersionService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const version_entity_1 = require("./entities/version.entity");
const typeorm_2 = require("typeorm");
const response_dto_1 = require("../../../shared/dto/response.dto");
const class_transformer_1 = require("class-transformer");
const version_response_dto_1 = require("./dto/res/version-response.dto");
let VersionService = class VersionService {
    constructor(versionRepository) {
        this.versionRepository = versionRepository;
    }
    async findOne() {
        const entity = await this.versionRepository.find().then((res) => res[0]);
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(version_response_dto_1.VersionResponseDto, entity, {
            excludeExtraneousValues: true,
        }));
    }
};
exports.VersionService = VersionService;
exports.VersionService = VersionService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(version_entity_1.Version)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], VersionService);
//# sourceMappingURL=version.service.js.map