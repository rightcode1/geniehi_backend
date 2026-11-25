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
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const typeorm_1 = require("typeorm");
const user_entity_1 = require("../user/entities/user.entity");
const cipher_utils_1 = require("../../../shared/utils/cipher.utils");
const solapi_utils_1 = require("../../../shared/utils/solapi.utils");
const auth_cert_code_entity_1 = require("./entities/auth-cert-code.entity");
const response_dto_1 = require("../../../shared/dto/response.dto");
const auth_cert_code_enum_1 = require("./enum/auth-cert-code.enum");
const dayjs_1 = __importDefault(require("dayjs"));
const class_transformer_1 = require("class-transformer");
const sign_up_auth_response_dto_1 = require("./dto/res/sign-up-auth-response.dto");
const bcrypt_utils_1 = require("../../../shared/utils/bcrypt.utils");
const sign_in_auth_response_dto_1 = require("./dto/res/sign-in-auth-response.dto");
const role_enum_1 = require("../../../shared/enum/role.enum");
const user_username_response_dto_1 = require("./dto/res/user-username-response.dto");
const typeorm_2 = require("@nestjs/typeorm");
const notification_token_entity_1 = require("../notification-token/entities/notification-token.entity");
const company_entity_1 = require("../company/entities/company.entity");
const company_image_entity_1 = require("../company/entities/company-image.entity");
const map_service_1 = require("../map/map.service");
const s3_utils_1 = require("../../../shared/utils/s3.utils");
const organization_service_1 = require("../organization/organization.service");
const subscription_service_1 = require("../subscription/subscription.service");
const subscription_platform_enum_1 = require("../subscription/enum/subscription-platform.enum");
const sns_verify_service_1 = require("./sns-verify.service");
const apple_auth_service_1 = require("./apple-auth.service");
const sns_type_enum_1 = require("../../../shared/enum/sns-type.enum");
let AuthService = class AuthService {
    constructor(dataSource, jwtService, notificationTokenRepository, mapService, organizationService, subscriptionService, snsVerifyService, appleAuthService) {
        this.dataSource = dataSource;
        this.jwtService = jwtService;
        this.notificationTokenRepository = notificationTokenRepository;
        this.mapService = mapService;
        this.organizationService = organizationService;
        this.subscriptionService = subscriptionService;
        this.snsVerifyService = snsVerifyService;
        this.appleAuthService = appleAuthService;
    }
    async certCodeSend(requestDto) {
        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();
        try {
            if (requestDto.tel === process.env.TEST_TEL) {
                return;
            }
            const encryptedTel = await cipher_utils_1.CipherUtils.encryptWithAES256CTR(requestDto.tel);
            const foundUserEntity = await queryRunner.manager.findOneBy(user_entity_1.User, {
                tel: encryptedTel,
            });
            if (foundUserEntity && requestDto.type == auth_cert_code_enum_1.AuthCertCodeEnum.JOIN) {
                throw new common_1.BadRequestException('이미 등록된 휴대번호입니다.');
            }
            const foundAuthCertCodeEntity = await queryRunner.manager.findOneBy(auth_cert_code_entity_1.AuthCertCode, {
                tel: await cipher_utils_1.CipherUtils.encryptWithAES256CTR(requestDto.tel),
                type: requestDto.type,
            });
            if (foundAuthCertCodeEntity) {
                await queryRunner.manager.softRemove(foundAuthCertCodeEntity);
            }
            const code = (Math.floor(Math.random() * (999999 - 100000)) + 100000).toString();
            const authCertCodeEntity = await requestDto.toEntity({
                code: await cipher_utils_1.CipherUtils.encryptWithAES256CTR(code),
            });
            await queryRunner.manager.save(authCertCodeEntity);
            await solapi_utils_1.SolapiUtils.sendSMS({
                to: requestDto.tel,
                text: `인증번호를 입력해주세요. 인증번호: ${code}`,
            });
            await queryRunner.commitTransaction();
            return new response_dto_1.ResponseDto();
        }
        catch (err) {
            await queryRunner.rollbackTransaction();
            throw err;
        }
        finally {
            await queryRunner.release();
        }
    }
    async certCodeConfirm(requestDto) {
        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        try {
            if (requestDto.tel === process.env.TEST_TEL) {
                return true;
            }
            const foundCertEntity = await queryRunner.manager.findOneBy(auth_cert_code_entity_1.AuthCertCode, {
                used: false,
                tel: await cipher_utils_1.CipherUtils.encryptWithAES256CTR(requestDto.tel),
            });
            if (!foundCertEntity) {
                throw new common_1.BadRequestException('조회된 인증정보가 없습니다.');
            }
            const expireAt = (0, dayjs_1.default)(foundCertEntity.expireAt);
            if ((0, dayjs_1.default)().isAfter(expireAt)) {
                await queryRunner.manager.softRemove(foundCertEntity);
                throw new common_1.BadRequestException('인증시간이 만료되었습니다.');
            }
            const decryptedCode = await cipher_utils_1.CipherUtils.decryptWithAES256CTR(foundCertEntity.code);
            if (decryptedCode !== requestDto.code) {
                throw new common_1.BadRequestException('인증번호가 일치하지 않습니다.');
            }
            await queryRunner.manager.save(foundCertEntity.certComplete());
            return new response_dto_1.ResponseDto();
        }
        finally {
            await queryRunner.release();
        }
    }
    async checkUsername(username) {
        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        try {
            const foundUserEntity = await queryRunner.manager.findOneBy(user_entity_1.User, {
                username: username,
            });
            if (foundUserEntity) {
                throw new common_1.ConflictException('이미 존재하는 계정입니다.');
            }
            return true;
        }
        finally {
            await queryRunner.release();
        }
    }
    async signUp(requestDto, user) {
        const isAdmin = user?.role === role_enum_1.RoleEnum.ADMIN;
        if (requestDto.role === role_enum_1.RoleEnum.ADMIN && !isAdmin) {
            throw new common_1.ForbiddenException('관리자 계정은 생성할 수 없습니다.');
        }
        if (!isAdmin) {
            await this.snsVerifyService.assertSnsIdentity(requestDto.provider, requestDto.username, requestDto.snsAccessToken);
        }
        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();
        try {
            const foundUserEntity = await queryRunner.manager.findOneBy(user_entity_1.User, {
                username: `${requestDto.provider}${requestDto.username}`,
            });
            if (foundUserEntity) {
                throw new common_1.BadRequestException('이미 존재하는 유저입니다.');
            }
            const userEntity = await requestDto.toEntity();
            await queryRunner.manager.save(userEntity);
            await queryRunner.commitTransaction();
            await this.saveAppleRefreshToken(userEntity.id, requestDto.provider, requestDto.appleAuthorizationCode);
            return await this.toSignUpResponse(userEntity);
        }
        catch (err) {
            await queryRunner.rollbackTransaction();
            throw err;
        }
        finally {
            await queryRunner.release();
        }
    }
    async signUpBusiness(requestDto, files = []) {
        try {
            await this.snsVerifyService.assertSnsIdentity(requestDto.provider, requestDto.username, requestDto.snsAccessToken);
        }
        catch (err) {
            if (files.length > 0) {
                await s3_utils_1.S3Utils.deleteFiles(files.map((file) => file.key)).catch((deleteErr) => console.log(deleteErr));
            }
            throw err;
        }
        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();
        try {
            const foundUserEntity = await queryRunner.manager.findOneBy(user_entity_1.User, {
                username: `${requestDto.provider}${requestDto.username}`,
            });
            if (foundUserEntity) {
                throw new common_1.BadRequestException('이미 존재하는 유저입니다.');
            }
            const subscriptionState = requestDto.organizationCode
                ? undefined
                : await this.verifySignUpSubscription(requestDto);
            const { latitude, longitude } = await this.resolveCompanyCoordinates(requestDto);
            const userEntity = await requestDto.toUserEntity();
            await queryRunner.manager.save(userEntity);
            if (requestDto.organizationCode) {
                await this.organizationService.assignOrganization(queryRunner.manager, userEntity, requestDto.organizationCode);
            }
            const companyEntity = await queryRunner.manager.save(Object.assign(new company_entity_1.Company(), {
                userId: userEntity.id,
                name: requestDto.companyName,
                category: requestDto.companyCategory,
                description: '',
                address: requestDto.companyAddress,
                addressDetail: requestDto.companyAddressDetail ?? '',
                ownerName: requestDto.companyOwnerName ?? requestDto.name ?? '',
                latitude,
                longitude,
                tel: requestDto.companyTel,
                active: false,
            }));
            if (subscriptionState) {
                await this.subscriptionService.linkForSignUp(queryRunner.manager, subscriptionState, userEntity.id);
            }
            if (files.length > 0) {
                await queryRunner.manager.save(files.map((file, index) => Object.assign(new company_image_entity_1.CompanyImage(), {
                    companyId: companyEntity.id,
                    url: file.location,
                    name: file.originalname,
                    size: file.size,
                    type: file.contentType,
                    displayOrder: index,
                })));
            }
            await queryRunner.commitTransaction();
            await this.saveAppleRefreshToken(userEntity.id, requestDto.provider, requestDto.appleAuthorizationCode);
            return await this.toSignUpResponse(userEntity);
        }
        catch (err) {
            await queryRunner.rollbackTransaction();
            if (files.length > 0) {
                await s3_utils_1.S3Utils.deleteFiles(files.map((file) => file.key)).catch((deleteErr) => console.log(deleteErr));
            }
            throw err;
        }
        finally {
            await queryRunner.release();
        }
    }
    async verifySignUpSubscription(requestDto) {
        const platform = requestDto.subscriptionPlatform;
        const transactionId = requestDto.subscriptionTransactionId;
        const purchaseToken = requestDto.subscriptionPurchaseToken;
        if (!platform ||
            (platform === subscription_platform_enum_1.SubscriptionPlatformEnum.IOS && !transactionId) ||
            (platform === subscription_platform_enum_1.SubscriptionPlatformEnum.ANDROID && !purchaseToken)) {
            throw new common_1.BadRequestException('단체 코드를 입력하거나 구독 결제를 완료해야 가입할 수 있습니다.');
        }
        return this.subscriptionService.verifyForSignUp({ platform, transactionId, purchaseToken }, `${requestDto.provider}${requestDto.username}`);
    }
    async resolveCompanyCoordinates(requestDto) {
        const { companyLatitude, companyLongitude } = requestDto;
        if (typeof companyLatitude === 'number' &&
            !Number.isNaN(companyLatitude) &&
            typeof companyLongitude === 'number' &&
            !Number.isNaN(companyLongitude)) {
            return { latitude: companyLatitude, longitude: companyLongitude };
        }
        try {
            const geocode = await this.mapService.resolveGeocode(requestDto.companyAddress);
            return { latitude: geocode.latitude, longitude: geocode.longitude };
        }
        catch (err) {
            console.log(err);
            throw new common_1.BadRequestException('업체 주소의 위치를 확인할 수 없습니다. 주소를 다시 선택해주세요.');
        }
    }
    async toSignUpResponse(userEntity) {
        return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(sign_up_auth_response_dto_1.SignUpAuthResponseDto, {
            ...userEntity,
            tel: await cipher_utils_1.CipherUtils.decryptWithAES256CTR(userEntity.tel),
        }, {
            excludeExtraneousValues: true,
        }));
    }
    async signIn(requestDto) {
        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        try {
            const userEntity = await queryRunner.manager.findOneBy(user_entity_1.User, {
                username: requestDto.username,
            });
            if (!userEntity) {
                throw new common_1.UnauthorizedException('아이디 혹은 비밀번호가 일치하지 않습니다.');
            }
            const isVerified = await bcrypt_utils_1.BcryptUtils.match(requestDto.password, userEntity.password);
            if (!isVerified) {
                throw new common_1.UnauthorizedException('아이디 혹은 비밀번호가 일치하지 않습니다.');
            }
            if (this.snsVerifyService.supportsVerification(userEntity.provider)) {
                const prefix = userEntity.provider;
                if (!userEntity.username.startsWith(prefix)) {
                    throw new common_1.UnauthorizedException('아이디 혹은 비밀번호가 일치하지 않습니다.');
                }
                await this.snsVerifyService.assertSnsIdentity(userEntity.provider, userEntity.username.slice(prefix.length), requestDto.snsAccessToken);
            }
            if (!userEntity.isActive) {
                throw new common_1.ForbiddenException('미인가 사용자입니다.');
            }
            const payload = {
                sub: userEntity.id,
                username: userEntity.username,
                role: userEntity.role,
                tel: await cipher_utils_1.CipherUtils.decryptWithAES256CTR(userEntity.tel),
            };
            await this.saveAppleRefreshToken(userEntity.id, userEntity.provider, requestDto.appleAuthorizationCode);
            const token = await this.jwtService.signAsync(payload);
            return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(sign_in_auth_response_dto_1.SignInAuthResponseDto, { accessToken: token }, {
                excludeExtraneousValues: true,
            }));
        }
        finally {
            await queryRunner.release();
        }
    }
    async signOut(user, queries) {
        if (queries.token) {
            const tokenEntity = await this.notificationTokenRepository.findOneBy({
                token: queries.token,
            });
            if (tokenEntity) {
                await tokenEntity.remove();
            }
        }
        return new response_dto_1.ResponseDto();
    }
    async withdrawal(user, queries) {
        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();
        try {
            const targetUserId = user.role === role_enum_1.RoleEnum.ADMIN ? queries.userId : user.sub;
            if (!targetUserId) {
                throw new common_1.BadRequestException('탈퇴할 유저의 userId 가 필요합니다.');
            }
            const userEntity = await queryRunner.manager.findOneBy(user_entity_1.User, {
                id: targetUserId,
            });
            if (!userEntity) {
                throw new common_1.NotFoundException(`유저를 찾을 수 없습니다. userId=${targetUserId}`);
            }
            await queryRunner.manager.delete(notification_token_entity_1.NotificationToken, {
                userId: userEntity.id,
            });
            await queryRunner.manager.softDelete(company_entity_1.Company, { userId: userEntity.id });
            const appleRefreshToken = userEntity.provider === sns_type_enum_1.SnsTypeEnum.APPLE
                ? (await queryRunner.manager.findOne(user_entity_1.User, {
                    where: { id: userEntity.id },
                    select: { id: true, appleRefreshToken: true },
                }))?.appleRefreshToken
                : null;
            await queryRunner.manager.softRemove(userEntity);
            await queryRunner.commitTransaction();
            if (appleRefreshToken) {
                const decrypted = await cipher_utils_1.CipherUtils.decryptWithAES256CTR(appleRefreshToken);
                await this.appleAuthService.revokeRefreshToken(decrypted);
            }
            return new response_dto_1.ResponseDto();
        }
        catch (err) {
            console.log(err);
            await queryRunner.rollbackTransaction();
            throw err;
        }
        finally {
            await queryRunner.release();
        }
    }
    async saveAppleRefreshToken(userId, provider, authorizationCode) {
        if (provider !== sns_type_enum_1.SnsTypeEnum.APPLE || !authorizationCode)
            return;
        try {
            const refreshToken = await this.appleAuthService.exchangeAuthorizationCode(authorizationCode);
            if (!refreshToken)
                return;
            await this.dataSource.getRepository(user_entity_1.User).update(userId, {
                appleRefreshToken: await cipher_utils_1.CipherUtils.encryptWithAES256CTR(refreshToken),
            });
        }
        catch (err) {
            console.log('[Apple] refresh token 저장 실패', err);
        }
    }
    async findUsername(queries) {
        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        try {
            if (queries.tel !== process.env.TEST_TEL) {
                const foundCertEntity = await queryRunner.manager.findOneBy(auth_cert_code_entity_1.AuthCertCode, {
                    tel: await cipher_utils_1.CipherUtils.encryptWithAES256CTR(queries.tel),
                    used: true,
                    type: auth_cert_code_enum_1.AuthCertCodeEnum.FIND,
                });
                if (!foundCertEntity) {
                    throw new common_1.BadRequestException('인증정보가 없습니다.');
                }
                const diff = (0, dayjs_1.default)().diff((0, dayjs_1.default)(foundCertEntity.createdAt), 'minute');
                if (diff > 10) {
                    throw new common_1.BadRequestException('인증시간이 만료되었습니다.');
                }
                await queryRunner.manager.softRemove(foundCertEntity);
            }
            const userEntity = await queryRunner.manager.findOneBy(user_entity_1.User, {
                tel: await cipher_utils_1.CipherUtils.encryptWithAES256CTR(queries.tel),
            });
            if (!userEntity) {
                throw new common_1.NotFoundException('가입된 계정을 찾을 수 없습니다.');
            }
            return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(user_username_response_dto_1.UserUsernameResponseDto, userEntity, {
                excludeExtraneousValues: true,
            }));
        }
        finally {
            await queryRunner.release();
        }
    }
    async updateLostPassword(requestDto) {
        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();
        try {
            if (requestDto.tel !== process.env.TEST_TEL) {
                const foundCertEntity = await queryRunner.manager.findOneBy(auth_cert_code_entity_1.AuthCertCode, {
                    tel: await cipher_utils_1.CipherUtils.encryptWithAES256CTR(requestDto.tel),
                    used: true,
                    type: auth_cert_code_enum_1.AuthCertCodeEnum.FIND,
                });
                if (!foundCertEntity) {
                    throw new common_1.BadRequestException('인증정보가 없습니다.');
                }
                const diff = (0, dayjs_1.default)().diff((0, dayjs_1.default)(foundCertEntity.createdAt), 'minute');
                if (diff > 10) {
                    throw new common_1.BadRequestException('인증시간이 만료되었습니다.');
                }
                await queryRunner.manager.softRemove(foundCertEntity);
            }
            const userEntity = await queryRunner.manager.findOneBy(user_entity_1.User, {
                username: requestDto.username,
                tel: await cipher_utils_1.CipherUtils.encryptWithAES256CTR(requestDto.tel),
            });
            if (!userEntity) {
                throw new common_1.NotFoundException('가입된 계정을 찾을 수 없습니다.');
            }
            await queryRunner.manager.update(user_entity_1.User, {
                id: userEntity.id,
            }, {
                password: await bcrypt_utils_1.BcryptUtils.encrypt(requestDto.updatedPassword),
            });
            await queryRunner.commitTransaction();
            return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(sign_up_auth_response_dto_1.SignUpAuthResponseDto, {
                ...userEntity,
                tel: await cipher_utils_1.CipherUtils.decryptWithAES256CTR(userEntity.tel),
            }, {
                excludeExtraneousValues: true,
            }));
        }
        catch (err) {
            await queryRunner.rollbackTransaction();
            throw err;
        }
        finally {
            await queryRunner.release();
        }
    }
    async updatePassword(user, queries, requestDto) {
        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();
        try {
            const isAdmin = user.role == role_enum_1.RoleEnum.ADMIN;
            if (isAdmin && !queries.userId) {
                throw new common_1.BadRequestException('유저 고유키가 필요합니다.');
            }
            if (!isAdmin && user.tel !== process.env.TEST_TEL) {
                const foundCertEntity = await queryRunner.manager.findOneBy(auth_cert_code_entity_1.AuthCertCode, {
                    tel: await cipher_utils_1.CipherUtils.encryptWithAES256CTR(user.tel),
                    used: true,
                    type: auth_cert_code_enum_1.AuthCertCodeEnum.UPDATE,
                });
                if (!foundCertEntity) {
                    throw new common_1.BadRequestException('인증정보가 없습니다.');
                }
                const diff = (0, dayjs_1.default)().diff((0, dayjs_1.default)(foundCertEntity.createdAt), 'minute');
                if (diff > 10) {
                    throw new common_1.BadRequestException('인증시간이 만료되었습니다.');
                }
                await queryRunner.manager.softRemove(foundCertEntity);
            }
            const userEntity = await queryRunner.manager.findOneBy(user_entity_1.User, {
                id: isAdmin ? queries.userId : user.sub,
            });
            if (!userEntity) {
                throw new common_1.NotFoundException('유저를 찾을 수 없습니다.');
            }
            await queryRunner.manager.update(user_entity_1.User, {
                id: userEntity.id,
            }, {
                password: await bcrypt_utils_1.BcryptUtils.encrypt(requestDto.password),
            });
            await queryRunner.commitTransaction();
            return new response_dto_1.ResponseDto((0, class_transformer_1.plainToInstance)(sign_up_auth_response_dto_1.SignUpAuthResponseDto, {
                ...userEntity,
                tel: await cipher_utils_1.CipherUtils.decryptWithAES256CTR(userEntity.tel),
            }, {
                excludeExtraneousValues: true,
            }));
        }
        catch (err) {
            await queryRunner.rollbackTransaction();
            throw err;
        }
        finally {
            await queryRunner.release();
        }
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __param(2, (0, typeorm_2.InjectRepository)(notification_token_entity_1.NotificationToken)),
    __metadata("design:paramtypes", [typeorm_1.DataSource,
        jwt_1.JwtService,
        typeorm_1.Repository,
        map_service_1.MapService,
        organization_service_1.OrganizationService,
        subscription_service_1.SubscriptionService,
        sns_verify_service_1.SnsVerifyService,
        apple_auth_service_1.AppleAuthService])
], AuthService);
//# sourceMappingURL=auth.service.js.map