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
exports.AuthController = void 0;
const common_1 = require("@nestjs/common");
const auth_service_1 = require("./auth.service");
const auth_decorator_1 = require("../../../shared/decorator/auth.decorator");
const sign_in_auth_request_dto_1 = require("./dto/req/sign-in-auth-request.dto");
const swagger_1 = require("@nestjs/swagger");
const sign_up_auth_request_dto_1 = require("./dto/req/sign-up-auth-request.dto");
const sign_up_business_auth_request_dto_1 = require("./dto/req/sign-up-business-auth-request.dto");
const platform_express_1 = require("@nestjs/platform-express");
const s3_utils_1 = require("../../../shared/utils/s3.utils");
const throttler_1 = require("@nestjs/throttler");
const cert_code_send_auth_request_dto_1 = require("./dto/req/cert-code-send-auth-request.dto");
const cert_code_confirm_auth_request_dto_1 = require("./dto/req/cert-code-confirm-auth-request.dto");
const custom_api_created_response_decorator_1 = require("../../../shared/decorator/custom-api-created-response.decorator");
const sign_up_auth_response_dto_1 = require("./dto/res/sign-up-auth-response.dto");
const custom_api_ok_response_decorator_1 = require("../../../shared/decorator/custom-api-ok-response.decorator");
const sign_in_auth_response_dto_1 = require("./dto/res/sign-in-auth-response.dto");
const response_dto_1 = require("../../../shared/dto/response.dto");
const query_user_password_request_dto_1 = require("./dto/req/query-user-password-request.dto");
const user_password_update_request_dto_1 = require("./dto/req/user-password-update-request.dto");
const user_username_response_dto_1 = require("./dto/res/user-username-response.dto");
const user_lost_password_update_request_dto_1 = require("./dto/req/user-lost-password-update-request.dto");
const query_user_find_username_request_dto_1 = require("./dto/req/query-user-find-username-request.dto");
const role_enum_1 = require("../../../shared/enum/role.enum");
const query_user_sign_out_request_dto_1 = require("../user/dto/req/query-user-sign-out-request.dto");
const query_user_withdrawal_request_dto_1 = require("./dto/req/query-user-withdrawal-request.dto");
let AuthController = class AuthController {
    constructor(authService) {
        this.authService = authService;
    }
    async certCodeSend(requestDto) {
        return this.authService.certCodeSend(requestDto);
    }
    async certCodeConfirm(requestDto) {
        return this.authService.certCodeConfirm(requestDto);
    }
    async checkUsername(username) {
        return await this.authService.checkUsername(username);
    }
    async signUp(requestDto, request) {
        return this.authService.signUp(requestDto, request.user);
    }
    async signUpBusiness(requestDto, files) {
        return this.authService.signUpBusiness(requestDto, files ?? []);
    }
    async signIn(res, requestDto) {
        const result = await this.authService.signIn(requestDto);
        const expiryDate = new Date(Date.now() + 60 * 60 * 1000 * 24 * 7);
        res.cookie('access-token', result.data.accessToken, {
            expires: expiryDate,
            httpOnly: true,
            signed: true,
        });
        return result;
    }
    async signOut(request, res, queries) {
        res.clearCookie('access-token');
        return this.authService.signOut(request.user, queries);
    }
    async withdrawal(request, res, queries) {
        if (request.user?.role !== role_enum_1.RoleEnum.ADMIN) {
            res.clearCookie('access-token');
        }
        return this.authService.withdrawal(request.user, queries);
    }
    async findUsername(queries) {
        return this.authService.findUsername(queries);
    }
    async updateLostPassword(requestDto) {
        return this.authService.updateLostPassword(requestDto);
    }
    async updatePassword(request, queries, requestDto) {
        return this.authService.updatePassword(request.user, queries, requestDto);
    }
};
exports.AuthController = AuthController;
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[ALL] 인증코드 전송',
        description: '인증번호를 전송한다.\n\n[JOIN]: 회원가입 시 인증번호\n\n[FIND]: 아이디 찾기 또는 패스워드 변경 시 사용\n\n[UPDATE] 회원정보 변경 시 사용',
    }),
    (0, custom_api_created_response_decorator_1.CustomApiCreatedResponse)(),
    (0, swagger_1.ApiBadRequestResponse)({ description: '존재하는 휴대번호' }),
    (0, throttler_1.Throttle)({ default: { limit: 1, ttl: 5000 } }),
    (0, auth_decorator_1.AuthPublic)(),
    (0, common_1.Post)('cert-code/send'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [cert_code_send_auth_request_dto_1.CertCodeSendAuthRequestDto]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "certCodeSend", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[ALL] 인증코드 확인',
        description: '인증번호를 확인한다.\n\n3분 간 유효하며, 3분이 지나면 인증번호를 재전송해야한다.',
    }),
    (0, custom_api_created_response_decorator_1.CustomApiCreatedResponse)(),
    (0, swagger_1.ApiBadRequestResponse)({
        description: '조회된 인증정보 X / 인증 시간 만료 / 인증 번호 불일치',
    }),
    (0, auth_decorator_1.AuthPublic)(),
    (0, common_1.Post)('cert-code/confirm'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [cert_code_confirm_auth_request_dto_1.CertCodeConfirmAuthRequestDto]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "certCodeConfirm", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[ALL] 사용가능한 아이디 체크',
        description: 'username 을 전달받아 해당 유저가 데이터베이스에 존재하는지 확인한다.\n\n만일 존재할 경우, 409 코드를 반환한다. 사용 가능할 경우, 200 코드를 반환한다.',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(),
    (0, swagger_1.ApiConflictResponse)({ description: '존재하는 계정' }),
    (0, auth_decorator_1.AuthPublic)(),
    (0, common_1.Get)('check-username/:username'),
    __param(0, (0, common_1.Param)('username')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "checkUsername", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[ALL] SNS 회원가입',
        description: 'SNS 회원가입을 수행한다.',
    }),
    (0, custom_api_created_response_decorator_1.CustomApiCreatedResponse)(sign_up_auth_response_dto_1.SignUpAuthResponseDto),
    (0, swagger_1.ApiBadRequestResponse)({ description: '인증실패 / 기존재 유저' }),
    (0, auth_decorator_1.AuthPublic)(),
    (0, common_1.Post)('sign-up/sns'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [sign_up_auth_request_dto_1.SignUpAuthRequestDto, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "signUp", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[ALL] 업체 SNS 회원가입',
        description: '업체(BUSINESS) 회원가입과 업체 등록을 함께 수행한다. (multipart/form-data)\n\n등록된 업체는 관리자 확인 전까지 비활성(active=false) 상태이며, 업체 사진은 image 필드로 최대 5장까지 전달할 수 있다.',
    }),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, swagger_1.ApiBody)({ type: sign_up_business_auth_request_dto_1.SignUpBusinessAuthRequestDto }),
    (0, custom_api_created_response_decorator_1.CustomApiCreatedResponse)(sign_up_auth_response_dto_1.SignUpAuthResponseDto),
    (0, swagger_1.ApiBadRequestResponse)({ description: '기존재 유저 / 업체 주소 확인 불가' }),
    (0, auth_decorator_1.AuthPublic)(),
    (0, common_1.Post)('sign-up/business'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FilesInterceptor)('image', 5, s3_utils_1.S3Utils.multerConfig('company/'))),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.UploadedFiles)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [sign_up_business_auth_request_dto_1.SignUpBusinessAuthRequestDto, Array]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "signUpBusiness", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[ALL] 로그인',
        description: '로그인을 수행한다. 성공 시 토큰을 반환하며, 실패 시 401 예외를 반환한다. 로그인된 사용자의 isActive 가 false 일 경우, 403 예외를 반환한다.',
    }),
    (0, auth_decorator_1.AuthPublic)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(sign_in_auth_response_dto_1.SignInAuthResponseDto),
    (0, swagger_1.ApiUnauthorizedResponse)({
        description: '계정 정보 불일치',
    }),
    (0, swagger_1.ApiForbiddenResponse)({
        description: '미인가 사용자',
    }),
    (0, common_1.Post)('sign-in'),
    __param(0, (0, common_1.Res)({ passthrough: true })),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, sign_in_auth_request_dto_1.SignInAuthRequestDto]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "signIn", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[ADMIN, USER] 로그아웃',
        description: '로그아웃한다.\n\n로그아웃 시, 현재 데이터베이스에 등록된 Notification Token 도 함께 제거하여 푸시가 전송되지 않도록 한다.',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(response_dto_1.ResponseDto),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, common_1.Post)('sign-out'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Res)({ passthrough: true })),
    __param(2, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, query_user_sign_out_request_dto_1.QueryUserSignOutRequestDto]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "signOut", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[ADMIN, USER] 회원탈퇴',
        description: '회원탈퇴한다. 관리자는 탈퇴할 수 없다.\n\n관리자 권한으로 userId 를 전달받을 경우, 해당하는 유저를 제거한다.',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(response_dto_1.ResponseDto),
    (0, common_1.Delete)('withdrawal'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Res)({ passthrough: true })),
    __param(2, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, query_user_withdrawal_request_dto_1.QueryUserWithdrawalRequestDto]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "withdrawal", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[NONE] 아이디 찾기',
        description: '아이디를 찾는다. 권한은 필요 없다.\n\n휴대폰 인증 후 사용해야한다.',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(user_username_response_dto_1.UserUsernameResponseDto),
    (0, common_1.Get)('find/username'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [query_user_find_username_request_dto_1.QueryUserFindUsernameRequestDto]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "findUsername", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[NONE] 비밀번호 분실 및 변경',
        description: '비밀번호 분실 시 변경한다. 권한은 필요 없다.\n\nBody 로 인증을 수행한 연락처, 변경하려는 계정, 변경할 비밀번호를 전달받는다.\n\n만일, 전달받은 연락처에 대하여 인증을 수행한 이력이 없을 경우 400 예외를 반환한다.<br/>인증 확인 즉시, 전달받은 username 이 해당 인증된 연락처와 일치하는지 확인한다. 그렇지 않을 경우 400 예외를 반환한다.<br/>최종적으로 모든 검증이 확인되었을 경우 비밀번호를 변경한다.',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(response_dto_1.ResponseDto),
    (0, auth_decorator_1.AuthPublic)(),
    (0, common_1.Patch)('find/password'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [user_lost_password_update_request_dto_1.UserLostPasswordUpdateRequestDto]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "updateLostPassword", null);
__decorate([
    (0, swagger_1.ApiOperation)({
        summary: '[ADMIN, USER] 비밀번호 변경',
        description: '비밀번호를 변경한다.\n\n관리자에 의한 변경 시 쿼리파라미터로 유저 고유키를 전달받는다.\n\n일반 유저에 의한 변경 시 쿼리파라미터는 필요없다\n\n유저에 의한 변경 시, 휴대폰 인증번호 발송 여부에 따라 변경 가능 여부를 결정한다.',
    }),
    (0, custom_api_ok_response_decorator_1.CustomApiOkResponse)(response_dto_1.ResponseDto),
    (0, auth_decorator_1.AuthPublic)(),
    (0, common_1.Patch)('password'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, query_user_password_request_dto_1.QueryUserPasswordRequestDto,
        user_password_update_request_dto_1.UserPasswordUpdateRequestDto]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "updatePassword", null);
exports.AuthController = AuthController = __decorate([
    (0, swagger_1.ApiTags)('Auth - 인증'),
    (0, common_1.Controller)('auth'),
    __metadata("design:paramtypes", [auth_service_1.AuthService])
], AuthController);
//# sourceMappingURL=auth.controller.js.map