import { UserService } from './user.service';
import { InfoUserResponseDto } from './dto/res/info-user-response.dto';
import { CustomRequest } from '../../../shared/interface/custom-request.interface';
import { QueryUserRequestDto } from './dto/req/query-user-request.dto';
import { FirebaseAdminService } from '../../../shared/lib/firebase-admin/firebase-admin.service';
import { UserAdminUpdateRequestDto } from './dto/req/user-admin-update-request.dto';
import { QueryUserInfoRequestDto } from './dto/req/query-user-info-request.dto';
export declare class UserController {
    private readonly userService;
    private readonly firebaseAdminService;
    constructor(userService: UserService, firebaseAdminService: FirebaseAdminService);
    info(request: CustomRequest, queries: QueryUserInfoRequestDto): Promise<import("../../../shared/dto/response.dto").ResponseDto<InfoUserResponseDto>>;
    fetchAll(queries: QueryUserRequestDto): Promise<import("../../../shared/dto/response.dto").ResponseDto<InfoUserResponseDto[]>>;
    adminUpdate(id: number, requestDto: UserAdminUpdateRequestDto): Promise<import("../../../shared/dto/response.dto").ResponseDto<InfoUserResponseDto>>;
}
