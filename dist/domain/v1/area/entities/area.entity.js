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
Object.defineProperty(exports, "__esModule", { value: true });
exports.Area = void 0;
const typeorm_1 = require("typeorm");
const custom_base_entity_1 = require("../../../../shared/entity/custom-base.entity");
let Area = class Area extends custom_base_entity_1.CustomBaseEntity {
    constructor(props) {
        super();
        if (props) {
            this.si = props.si;
            this.gu = props.gu;
            this.dong = props.dong ?? null;
            this.address = props.address;
            this.latitude = props.latitude;
            this.longitude = props.longitude;
        }
    }
    async update(requestDto) {
        this.si = requestDto.si ?? this.si;
        this.gu = requestDto.gu ?? this.gu;
        this.dong = requestDto.dong ?? this.dong;
        this.address = requestDto.address ?? this.address;
        this.latitude = requestDto.latitude ?? this.latitude;
        this.longitude = requestDto.longitude ?? this.longitude;
        await this.save();
    }
};
exports.Area = Area;
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 50, nullable: false, comment: '시' }),
    __metadata("design:type", String)
], Area.prototype, "si", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 50, nullable: false, comment: '구' }),
    __metadata("design:type", String)
], Area.prototype, "gu", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 50, nullable: true, comment: '동' }),
    __metadata("design:type", Object)
], Area.prototype, "dong", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 255, nullable: false, comment: '주소' }),
    __metadata("design:type", String)
], Area.prototype, "address", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'float', nullable: false, comment: '위도' }),
    __metadata("design:type", Number)
], Area.prototype, "latitude", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'float', nullable: false, comment: '경도' }),
    __metadata("design:type", Number)
], Area.prototype, "longitude", void 0);
exports.Area = Area = __decorate([
    (0, typeorm_1.Entity)({
        name: 'area',
        comment: '지역',
    }),
    __metadata("design:paramtypes", [Object])
], Area);
//# sourceMappingURL=area.entity.js.map