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
exports.DiscountService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const dayjs_1 = __importDefault(require("dayjs"));
const class_transformer_1 = require("class-transformer");
const discount_entity_1 = require("./entities/discount.entity");
const discount_image_entity_1 = require("./entities/discount-image.entity");
const discount_stat_entity_1 = require("./entities/discount-stat.entity");
const company_entity_1 = require("../company/entities/company.entity");
const discount_response_dto_1 = require("./dto/res/discount-response.dto");
const response_dto_1 = require("../../../shared/dto/response.dto");
const role_enum_1 = require("../../../shared/enum/role.enum");
const discount_bookmark_entity_1 = require("./entities/discount-bookmark.entity");
let DiscountService = class DiscountService {
    constructor(discountRepository, discountImageRepository, companyRepository, bookmarkRepo, discountStatRepository) {
        this.discountRepository = discountRepository;
        this.discountImageRepository = discountImageRepository;
        this.companyRepository = companyRepository;
        this.bookmarkRepo = bookmarkRepo;
        this.discountStatRepository = discountStatRepository;
    }
    kstDateString(date = new Date()) {
        const kst = new Date(date.getTime() + 9 * 60 * 60 * 1000);
        return kst.toISOString().slice(0, 10);
    }
    buildRegionVariants(token) {
        const value = token.trim();
        if (!value)
            return [];
        const variants = new Set([value, value.replace(/\s+/g, '')]);
        const suffixes = [
            '특별자치시',
            '특별시',
            '광역시',
            '자치시',
            '자치도',
            '도',
            '시',
            '구',
            '군',
            '읍',
            '면',
            '동',
            '리',
            '로',
            '길',
        ];
        const queue = [value];
        while (queue.length > 0) {
            const current = queue.pop();
            for (const suffix of suffixes) {
                if (current.endsWith(suffix) && current.length > suffix.length) {
                    const stripped = current.slice(0, -suffix.length);
                    if (!variants.has(stripped)) {
                        variants.add(stripped);
                        queue.push(stripped);
                    }
                }
            }
        }
        for (const item of Array.from(variants)) {
            const noDigits = item.replace(/\d+/g, '');
            if (noDigits && noDigits !== item) {
                variants.add(noDigits);
            }
        }
        return Array.from(variants)
            .map((item) => item.trim())
            .filter(Boolean)
            .filter((item, index, self) => self.indexOf(item) === index);
    }
    applyRegionFilter(qb, region) {
        const value = (region ?? '').trim();
        if (!value)
            return;
        if (value === '제주도 전체') {
            qb.andWhere('company.address LIKE :jejuAll', {
                jejuAll: '%제주%',
            });
            return;
        }
        if (value.includes('제주') && value.includes('서귀포')) {
            qb.andWhere('company.address LIKE :jeju AND company.address LIKE :city', {
                jeju: '%제주%',
                city: '%서귀포시%',
            });
            return;
        }
        if (value.includes('제주') && value.includes('제주시')) {
            qb.andWhere('company.address LIKE :jeju AND company.address LIKE :city', {
                jeju: '%제주%',
                city: '%제주시%',
            });
            return;
        }
        const tokens = value.split(/\s+/).filter(Boolean).slice(0, 2);
        tokens.forEach((token, index) => {
            const variants = this.buildRegionVariants(token);
            qb.andWhere(new typeorm_2.Brackets((qb2) => {
                variants.forEach((variant, variantIndex) => {
                    qb2.orWhere(`company.address LIKE :regionToken${index}_${variantIndex}`, {
                        [`regionToken${index}_${variantIndex}`]: `%${variant}%`,
                    });
                    qb2.orWhere(`REPLACE(company.address, ' ', '') LIKE :regionTokenNoSpace${index}_${variantIndex}`, {
                        [`regionTokenNoSpace${index}_${variantIndex}`]: `%${variant.replace(/\s+/g, '')}%`,
                    });
                });
            }));
        });
    }
    async incrementImpressionBulk(discountIds) {
        const ids = Array.from(new Set(discountIds)).filter((v) => v > 0);
        if (ids.length === 0)
            return new response_dto_1.ResponseDto({ updated: 0 });
        const date = this.kstDateString();
        for (const id of ids) {
            const stat = await this.discountStatRepository.findOne({
                where: { discountId: id, date },
            });
            if (stat) {
                stat.impressionCount += 1;
                await this.discountStatRepository.save(stat);
            }
            else {
                await this.discountStatRepository.save(this.discountStatRepository.create({
                    discountId: id,
                    date,
                    impressionCount: 1,
                    clickCount: 0,
                }));
            }
        }
        return new response_dto_1.ResponseDto({ updated: ids.length });
    }
    async incrementClick(discountId) {
        const date = this.kstDateString();
        const stat = await this.discountStatRepository.findOne({
            where: { discountId, date },
        });
        if (stat) {
            stat.clickCount += 1;
            await this.discountStatRepository.save(stat);
        }
        else {
            await this.discountStatRepository.save(this.discountStatRepository.create({
                discountId,
                date,
                impressionCount: 0,
                clickCount: 1,
            }));
        }
        return new response_dto_1.ResponseDto({ updated: 1 });
    }
    async create(requestDto) {
        const companyEntity = await this.companyRepository.findOneBy({
            id: requestDto.companyId,
        });
        if (!companyEntity) {
            throw new common_1.NotFoundException('해당하는 회사 정보가 없습니다. companyId=' + requestDto.companyId);
        }
        const savedEntity = await this.discountRepository.save(requestDto.toEntity());
        const exEntity = await this.discountRepository.findOne({
            where: { id: savedEntity.id },
            relations: { company: true },
        });
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(discount_response_dto_1.DiscountResponseDto, exEntity, {
            excludeExtraneousValues: true,
        }));
    }
    async findAll(queries, userId, userRole) {
        const qb = this.discountRepository
            .createQueryBuilder('discount')
            .innerJoinAndSelect('discount.company', 'company')
            .leftJoinAndSelect('discount.images', 'images')
            .skip(queries.getPagingProps().skip)
            .take(queries.getPagingProps().take)
            .orderBy('discount.id', 'DESC');
        if (userRole !== role_enum_1.RoleEnum.ADMIN) {
            qb.andWhere('(company.active = true OR company.userId = :viewerId)', {
                viewerId: userId ?? -1,
            });
        }
        if (queries.companyId) {
            qb.andWhere('company.id = :companyId', {
                companyId: queries.companyId,
            });
        }
        this.applyRegionFilter(qb, queries.region);
        if (queries.startDate && !queries.endDate) {
            qb.andWhere('discount.startDate >= :startDate', {
                startDate: queries.startDate,
            });
        }
        else if (!queries.startDate && queries.endDate) {
            qb.andWhere('discount.endDate <= :endDate', {
                endDate: (0, dayjs_1.default)(queries.endDate).endOf('day').toDate(),
            });
        }
        else if (queries.startDate && queries.endDate) {
            qb.andWhere('discount.startDate BETWEEN :startDate AND :endDate', {
                startDate: queries.startDate,
                endDate: (0, dayjs_1.default)(queries.endDate).endOf('day').toDate(),
            });
        }
        if (queries.category1) {
            qb.andWhere('discount.category1 LIKE :category1', {
                category1: `%${queries.category1}%`,
            });
        }
        if (queries.category2) {
            qb.andWhere('discount.category2 LIKE :category2', {
                category2: `%${queries.category2}%`,
            });
        }
        if (queries.search) {
            qb.andWhere(new typeorm_2.Brackets((qb2) => {
                qb2
                    .where('discount.name LIKE :search', {
                    search: `%${queries.search}%`,
                })
                    .orWhere('discount.description LIKE :search', {
                    search: `%${queries.search}%`,
                })
                    .orWhere('company.name LIKE :search', {
                    search: `%${queries.search}%`,
                });
            }));
        }
        const [entities, totalCount] = await qb.getManyAndCount();
        const discountIds = entities.map((e) => e.id);
        const countMap = await this.getBookmarkCountMap(discountIds);
        let mySet = new Set();
        if (userId && discountIds.length > 0) {
            const mine = await this.bookmarkRepo.find({
                where: { userId, discountId: (0, typeorm_2.In)(discountIds) },
            });
            mySet = new Set(mine.map((m) => m.discountId));
        }
        const dto = (0, class_transformer_1.plainToInstance)(discount_response_dto_1.DiscountResponseDto, entities, {
            excludeExtraneousValues: true,
        }).map((d) => ({
            ...d,
            bookmarkCount: countMap.get(d.id) ?? 0,
            isBookmarked: userId ? mySet.has(d.id) : undefined,
        }));
        return new response_dto_1.ResponseDto(dto, queries.getMeta(totalCount));
    }
    async findOne(id, userId, userRole) {
        const entity = await this.discountRepository.findOne({
            where: { id },
            relations: { company: true, images: true },
        });
        if (!entity) {
            throw new common_1.NotFoundException('해당하는 할인 정보를 찾을 수 없습니다. id=' + id);
        }
        const isOwner = userId !== undefined && entity.company?.userId === userId;
        if (userRole !== role_enum_1.RoleEnum.ADMIN &&
            (!entity.company || (!entity.company.active && !isOwner))) {
            throw new common_1.NotFoundException('해당하는 할인 정보를 찾을 수 없습니다. id=' + id);
        }
        const [count, mine] = await Promise.all([
            this.bookmarkRepo.count({ where: { discountId: id } }),
            userId
                ? this.bookmarkRepo.findOne({ where: { discountId: id, userId } })
                : Promise.resolve(null),
        ]);
        const dto = (0, class_transformer_1.plainToInstance)(discount_response_dto_1.DiscountResponseDto, entity, {
            excludeExtraneousValues: true,
        });
        dto.bookmarkCount = count;
        if (userId)
            dto.isBookmarked = !!mine;
        return new response_dto_1.ResponseDto(dto);
    }
    async update(id, requestDto) {
        const entity = await this.discountRepository.findOne({
            where: { id },
            relations: { company: true },
        });
        if (!entity) {
            throw new common_1.NotFoundException('해당하는 할인 정보를 찾을 수 없습니다. id=' + id);
        }
        await this.discountRepository.update(id, requestDto);
        const exEntity = await this.discountRepository.findOne({
            where: { id },
            relations: { company: true },
        });
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(discount_response_dto_1.DiscountResponseDto, exEntity, {
            excludeExtraneousValues: true,
        }));
    }
    async registerFiles(discountId, files) {
        const discountEntity = await this.discountRepository.findOneBy({
            id: discountId,
        });
        if (!discountEntity) {
            throw new common_1.NotFoundException(`해당하는 할인 정보를 찾을 수 없습니다. discountId=${discountId}`);
        }
        if (!files || files.length === 0) {
            throw new common_1.BadRequestException('파일을 등록해주세요.');
        }
        const fileEntities = files.map((file) => {
            const imageEntity = new discount_image_entity_1.DiscountImage();
            imageEntity.discountId = discountId;
            imageEntity.url = file.location;
            imageEntity.name = file.originalname;
            imageEntity.size = file.size;
            imageEntity.type = file.contentType ?? file.mimetype;
            return imageEntity;
        });
        await this.discountImageRepository
            .createQueryBuilder()
            .insert()
            .into(discount_image_entity_1.DiscountImage)
            .values(fileEntities)
            .execute();
        return new response_dto_1.ResponseDto();
    }
    async removeFile(id) {
        const entity = await this.discountImageRepository.findOne({
            where: { id },
        });
        if (!entity) {
            throw new common_1.NotFoundException(`해당하는 게시글 이미지를 찾을 수 없습니다. Id=${id}`);
        }
        await this.discountImageRepository.softRemove(entity);
        return new response_dto_1.ResponseDto();
    }
    async remove(id) {
        const entity = await this.discountRepository.findOne({
            where: { id },
            relations: { company: true },
        });
        if (!entity) {
            throw new common_1.NotFoundException('해당하는 할인 정보를 찾을 수 없습니다. id=' + id);
        }
        await this.discountRepository.softRemove(entity);
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(discount_response_dto_1.DiscountResponseDto, entity, {
            excludeExtraneousValues: true,
        }));
    }
    async toggleBookmark(userId, discountId) {
        console.log('[BMK] toggle userId=', userId, 'discountId=', discountId);
        const existed = await this.bookmarkRepo.findOne({
            where: { userId, discountId },
            withDeleted: true,
        });
        console.log('[BMK] existed=', !!existed, 'deletedAt=', existed?.deletedAt);
        if (existed && !existed.deletedAt) {
            await this.bookmarkRepo.softRemove(existed);
            console.log('[BMK] removed');
            return new response_dto_1.ResponseDto({ removed: true });
        }
        if (existed && existed.deletedAt) {
            await this.bookmarkRepo.recover(existed);
            console.log('[BMK] recovered');
            return new response_dto_1.ResponseDto({ recovered: true, id: existed.id });
        }
        const created = this.bookmarkRepo.create({ userId, discountId });
        const saved = await this.bookmarkRepo.save(created);
        console.log('[BMK] created id=', saved.id);
        return new response_dto_1.ResponseDto({ created: true, id: saved.id });
    }
    async findMyBookmarks(userId, queries) {
        const qb = this.discountRepository
            .createQueryBuilder('discount')
            .innerJoin('discount_bookmark', 'db', 'db.discountId = discount.id AND db.userId = :userId AND db.deletedAt IS NULL', { userId })
            .innerJoinAndSelect('discount.company', 'company')
            .leftJoinAndSelect('discount.images', 'images')
            .skip(queries.getPagingProps().skip)
            .take(queries.getPagingProps().take)
            .orderBy('db.createdAt', 'DESC');
        if (queries.companyId) {
            qb.andWhere('company.id = :companyId', { companyId: queries.companyId });
        }
        if (queries.category1) {
            qb.andWhere('discount.category1 LIKE :category1', {
                category1: `%${queries.category1}%`,
            });
        }
        if (queries.category2) {
            qb.andWhere('discount.category2 LIKE :category2', {
                category2: `%${queries.category2}%`,
            });
        }
        if (queries.search) {
            qb.andWhere(new typeorm_2.Brackets((qb2) => {
                qb2
                    .where('discount.name LIKE :search', {
                    search: `%${queries.search}%`,
                })
                    .orWhere('discount.description LIKE :search', {
                    search: `%${queries.search}%`,
                })
                    .orWhere('company.name LIKE :search', {
                    search: `%${queries.search}%`,
                });
            }));
        }
        const [entities, totalCount] = await qb.getManyAndCount();
        const discountIds = entities.map((e) => e.id);
        const countMap = await this.getBookmarkCountMap(discountIds);
        const dto = (0, class_transformer_1.plainToInstance)(discount_response_dto_1.DiscountResponseDto, entities, {
            excludeExtraneousValues: true,
        }).map((d) => ({
            ...d,
            isBookmarked: true,
            bookmarkCount: countMap.get(d.id) ?? 0,
        }));
        return new response_dto_1.ResponseDto(dto, queries.getMeta(totalCount));
    }
    async getBookmarkCountMap(ids) {
        if (!ids.length)
            return new Map();
        const rows = await this.bookmarkRepo
            .createQueryBuilder('db')
            .select('db.discountId', 'discountId')
            .addSelect('COUNT(1)', 'cnt')
            .where('db.discountId IN (:...ids)', { ids })
            .andWhere('db.deletedAt IS NULL')
            .groupBy('db.discountId')
            .getRawMany();
        return new Map(rows.map((r) => [Number(r.discountId), Number(r.cnt)]));
    }
};
exports.DiscountService = DiscountService;
exports.DiscountService = DiscountService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(discount_entity_1.Discount)),
    __param(1, (0, typeorm_1.InjectRepository)(discount_image_entity_1.DiscountImage)),
    __param(2, (0, typeorm_1.InjectRepository)(company_entity_1.Company)),
    __param(3, (0, typeorm_1.InjectRepository)(discount_bookmark_entity_1.DiscountBookmark)),
    __param(4, (0, typeorm_1.InjectRepository)(discount_stat_entity_1.DiscountStat)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], DiscountService);
//# sourceMappingURL=discount.service.js.map