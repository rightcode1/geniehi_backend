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
exports.Notice = void 0;
const typeorm_1 = require("typeorm");
const custom_base_entity_1 = require("../../../../shared/entity/custom-base.entity");
let Notice = class Notice extends custom_base_entity_1.CustomBaseEntity {
    constructor(props) {
        super();
        if (props) {
            this.title = props.title;
            this.content = props.content;
        }
    }
    async update(requestDto) {
        this.title = requestDto.title ?? this.title;
        this.content = requestDto.content ?? this.content;
        await this.save();
    }
};
exports.Notice = Notice;
__decorate([
    (0, typeorm_1.Column)({
        nullable: false,
        comment: '제목',
    }),
    __metadata("design:type", String)
], Notice.prototype, "title", void 0);
__decorate([
    (0, typeorm_1.Column)({
        nullable: false,
        comment: '내용',
    }),
    __metadata("design:type", String)
], Notice.prototype, "content", void 0);
exports.Notice = Notice = __decorate([
    (0, typeorm_1.Entity)({
        comment: '공지사항',
    }),
    __metadata("design:paramtypes", [Object])
], Notice);
//# sourceMappingURL=notice.entity.js.map