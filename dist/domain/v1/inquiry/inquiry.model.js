"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var Inquiry_1;
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
const sequelize_typescript_1 = require("sequelize-typescript");
const sequelize_1 = require("sequelize");
const user_model_1 = require("../user/user.model");
const swagger_1 = require("@nestjs/swagger");
const inquiryImage_model_1 = __importDefault(require("../inquiryImage/inquiryImage.model"));
const dayjs = __importStar(require("dayjs"));
let Inquiry = Inquiry_1 = class Inquiry extends sequelize_typescript_1.Model {
    static async findAllPage(values) {
        const { listDto, user } = values;
        const { page, limit = 15, userId, search, endDate, startDate, isSuccess, } = listDto;
        let offset = 0;
        const pageNumber = Number(page);
        const pageLimit = Number(limit);
        if (pageNumber > 1) {
            offset = pageLimit * (pageNumber - 1);
        }
        const option = {
            include: [
                {
                    model: inquiryImage_model_1.default,
                    required: false,
                },
                {
                    model: user_model_1.User,
                    paranoid: false,
                },
            ],
            order: [['id', 'desc']],
        };
        if (user.role !== '관리자' && user.role !== '서브') {
            option.where = {
                ...option.where,
                userId: user.id,
            };
        }
        if (userId) {
            option.where = {
                ...option.where,
                userId,
            };
        }
        if (search) {
            option.where = {
                ...option.where,
                [sequelize_1.Op.or]: [
                    {
                        title: {
                            [sequelize_1.Op.like]: `%${search}%`,
                        },
                    },
                    {
                        content: {
                            [sequelize_1.Op.like]: `%${search}%`,
                        },
                    },
                ],
            };
        }
        if (startDate && endDate) {
            const start = dayjs(startDate).format('YYYY-MM-DD');
            const end = dayjs(endDate).add(1, 'day').format('YYYY-MM-DD');
            option.where = {
                ...option.where,
                [sequelize_1.Op.and]: [{ createdAt: { [sequelize_1.Op.between]: [start, end] } }],
            };
        }
        if (isSuccess === 'true') {
            option.where = {
                ...option.where,
                replyDate: {
                    [sequelize_1.Op.ne]: null,
                },
            };
        }
        else if (isSuccess === 'false') {
            option.where = {
                ...option.where,
                replyDate: {
                    [sequelize_1.Op.eq]: null,
                },
            };
        }
        let list;
        if (page) {
            option.limit = pageLimit;
            option.offset = offset;
            list = await Inquiry_1.findAndCountAll(option);
        }
        else {
            list = await Inquiry_1.findAll(option);
        }
        return list;
    }
    static async findOneScope(values) {
        const { detailDto, user } = values;
        const { id } = detailDto;
        const option = {
            include: [
                {
                    model: inquiryImage_model_1.default,
                    required: false,
                },
                {
                    model: user_model_1.User,
                    paranoid: false,
                },
            ],
            where: {
                id,
            },
        };
        return Inquiry_1.findOne(option);
    }
};
__decorate([
    (0, swagger_1.ApiProperty)({ description: '고유키' }),
    (0, sequelize_typescript_1.Comment)('고유키'),
    sequelize_typescript_1.AutoIncrement,
    sequelize_typescript_1.PrimaryKey,
    sequelize_typescript_1.Column,
    __metadata("design:type", Number)
], Inquiry.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '제목' }),
    (0, sequelize_typescript_1.Comment)('제목'),
    (0, sequelize_typescript_1.AllowNull)(false),
    (0, sequelize_typescript_1.Column)(sequelize_typescript_1.DataType.STRING),
    __metadata("design:type", String)
], Inquiry.prototype, "title", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '내용' }),
    (0, sequelize_typescript_1.Comment)('내용'),
    (0, sequelize_typescript_1.AllowNull)(false),
    (0, sequelize_typescript_1.Column)(sequelize_typescript_1.DataType.TEXT),
    __metadata("design:type", String)
], Inquiry.prototype, "content", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '답변제목' }),
    (0, sequelize_typescript_1.Comment)('답변제목'),
    (0, sequelize_typescript_1.AllowNull)(true),
    (0, sequelize_typescript_1.Column)(sequelize_typescript_1.DataType.STRING),
    __metadata("design:type", String)
], Inquiry.prototype, "replyTitle", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '답변내용' }),
    (0, sequelize_typescript_1.Comment)('답변내용'),
    (0, sequelize_typescript_1.AllowNull)(true),
    (0, sequelize_typescript_1.Column)(sequelize_typescript_1.DataType.TEXT),
    __metadata("design:type", String)
], Inquiry.prototype, "replyContent", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '답변일자' }),
    (0, sequelize_typescript_1.Comment)('답변일자'),
    (0, sequelize_typescript_1.AllowNull)(true),
    (0, sequelize_typescript_1.Column)(sequelize_typescript_1.DataType.DATE),
    __metadata("design:type", String)
], Inquiry.prototype, "replyDate", void 0);
__decorate([
    (0, sequelize_typescript_1.HasMany)(() => inquiryImage_model_1.default, { onDelete: 'CASCADE' }),
    __metadata("design:type", Array)
], Inquiry.prototype, "images", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '유저고유키' }),
    (0, sequelize_typescript_1.Comment)('유저고유키'),
    (0, sequelize_typescript_1.ForeignKey)(() => user_model_1.User),
    (0, sequelize_typescript_1.AllowNull)(false),
    sequelize_typescript_1.Column,
    __metadata("design:type", Number)
], Inquiry.prototype, "userId", void 0);
__decorate([
    (0, sequelize_typescript_1.BelongsTo)(() => user_model_1.User, { onDelete: 'CASCADE' }),
    __metadata("design:type", typeof (_a = typeof user_model_1.User !== "undefined" && user_model_1.User) === "function" ? _a : Object)
], Inquiry.prototype, "user", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '메모' }),
    (0, sequelize_typescript_1.Comment)('메모'),
    (0, sequelize_typescript_1.AllowNull)(true),
    (0, sequelize_typescript_1.Column)(sequelize_typescript_1.DataType.TEXT),
    __metadata("design:type", String)
], Inquiry.prototype, "memo", void 0);
Inquiry = Inquiry_1 = __decorate([
    (0, sequelize_typescript_1.Table)({
        tableName: 'inquiry',
        timestamps: true,
        paranoid: true,
        comment: '문의',
    })
], Inquiry);
exports.default = Inquiry;
//# sourceMappingURL=inquiry.model.js.map